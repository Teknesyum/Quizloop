import fs from 'node:fs'
import path from 'node:path'
import type { Zippable } from 'fflate'
import { parse } from 'yaml'
import { z } from 'zod'
import { ModuleMeta, type BookPart } from '../../../../src/shared/schema/module.ts'
import { Block, type Question } from '../../../../src/shared/schema/question.ts'
import { canonical, sha256 } from '../hash.ts'
import { izsizZip } from '../iz.ts'
import { kitapBolumle } from '../paket.ts'
import { defterYukle, type Kavram } from './defter.ts'
import { alintiGecer, kitapYukle, type Kitap } from './kitap.ts'
import { HamSoru } from './soru.ts'
import { KATMAN_ADI, bolumBasligi, yol, type Bolum, type Yapi } from './yapi.ts'

export const STANDART = '1.3.0'
const BLOK = 200
type Ham = Omit<Question, 'contentHash'>

export function satirKir(kok: string): string {
  const i = kok.indexOf('\n\n')
  if (i < 0 || !/^\*\*\d{1,3}[KE]-/.test(kok)) return kok
  return kok.slice(0, i).split('\n').join('  \n') + kok.slice(i)
}

export function alintiSayfasi(k: Kitap, yer: [number, number], alinti: string): number {
  for (let p = yer[0]; p <= yer[1]; p++) if (alintiGecer(alinti, k.get(p) ?? '')) return p
  for (let p = yer[0]; p <= yer[1]; p++)
    if (alintiGecer(alinti, `${k.get(p) ?? ''}\n${k.get(p + 1) ?? ''}`)) return p
  return yer[0]
}

export type Duzeltme = [string, string][]

export function gosterim(alinti: string, duzeltme: Duzeltme = []): string {
  let s = alinti.replace(/(\p{L})- +(\p{Ll})/gu, '$1$2')
  for (const [yanlis, dogru] of duzeltme) s = s.split(yanlis).join(dogru)
  return s.replace(/\s+/g, ' ').trim()
}

export function duzeltmeYukle(y: Yapi): Duzeltme {
  const dosya = yol(y, 'ocr-duzeltme.yaml')
  if (!fs.existsSync(dosya)) return []
  const m = z.record(z.string().min(1), z.string()).parse(parse(fs.readFileSync(dosya, 'utf8')) ?? {})
  return Object.entries(m).sort((a, b) => b[0].length - a[0].length)
}

export function donustur(
  q: HamSoru,
  bolumler: Bolum[],
  kavram: Kavram,
  kitap: Kitap,
  y: Pick<Yapi, 'kaynak'>,
  duzeltme: Duzeltme = []
): Question {
  const b = bolumler.find((x) => x.id === q.bolum)!
  const ofset = y.kaynak.kitap.sayfaOfseti
  const alinti = q.kaynak.alintilar[0]!
  const acik = q.tur === 'acik-uclu'
  const distractors: Question['distractors'] = {}
  for (const s of q.siklar) {
    const d = q.celdirici[s.anahtar]
    if (s.anahtar !== q.dogru && d) distractors[s.anahtar] = d.neden
  }
  const solution: Question['solution'] = [
    ...q.cozum,
    { type: 'sayfa', pdfSayfa: alintiSayfasi(kitap, q.kaynak.yer, alinti), alinti }
  ]
  const ham: Ham = {
    id: q.id,
    conceptId: q.kavram,
    stem: {
      md: satirKir(q.kok),
      ...(q.tablo ? { table: q.tablo } : {}),
      ...(q.gorsel ? { bolge: { pdfSayfa: q.gorsel.pdfSayfa, bbox: q.gorsel.bbox }, alt: q.gorsel.alt } : {})
    },
    kind: acik ? 'acik-uclu' : 'coktan-secmeli',
    choices: acik ? [] : q.siklar.map((s) => ({ key: s.anahtar, md: s.metin })),
    ...(acik ? { beklenenCevap: q.beklenen! } : { correct: q.dogru! }),
    distractors,
    solution,
    anlatim: kavram.anlatim,
    source: {
      file: y.kaynak.kitap.dosya,
      pages: [q.kaynak.yer[0] - ofset, q.kaynak.yer[1] - ofset],
      quote: gosterim(alinti, duzeltme),
      chapter: bolumBasligi(bolumler, b)
    },
    difficulty: q.zorluk,
    tags: [
      ...new Set([
        `kavram:${q.kavram}`,
        `basamak:${q.basamak}`,
        `tur:${q.tur}`,
        `katman:${KATMAN_ADI[b.katman]}`,
        ...kavram.yeterlik.map((x) => `yeterlik:${x}`),
        ...q.etiketler
      ])
    ],
    vurgu: q.vurgu,
    ...(q.devam ? { devam: q.devam } : {}),
    deleted: false
  }
  return {
    ...ham,
    contentHash: sha256(
      canonical({
        stem: ham.stem,
        choices: ham.choices,
        correct: ham.correct,
        beklenenCevap: ham.beklenenCevap,
        solution: ham.solution
      })
    )
  }
}

export function kullanilanBolumler(
  sayfalar: number[],
  harita: { chapters: { chapter: number; pdfPages: [number, number] }[] }
): { kullanilan: number[]; atlanacak: number[] } {
  const kullanilan = harita.chapters
    .filter((c) => sayfalar.some((p) => p >= c.pdfPages[0] && p <= c.pdfPages[1]))
    .map((c) => c.chapter)
  const atlanacak = harita.chapters.map((c) => c.chapter).filter((c) => !kullanilan.includes(c))
  return { kullanilan, atlanacak }
}

export interface PaketSonucu {
  soru: number
  bolumler: { id: string; soru: number }[]
  kitapBolumu: number
  bayt: number
  paket: string
}

export function paketle(y: Yapi, surum?: string, kitapsiz = false): PaketSonucu {
  const versiyon = surum ?? y.kaynak.modul.surum
  const kitap = kitapYukle(y.kok, y.kaynak.kitap.kulliyat)
  const kavramlar = defterYukle(y)
  const kavramMap = new Map(kavramlar.map((k) => [k.id, k]))
  const kavramSirasi = new Map(kavramlar.map((k, i) => [k.id, i]))
  const duzeltme = duzeltmeYukle(y)
  const sorular: Question[] = []
  const bolumler: PaketSonucu['bolumler'] = []
  for (const b of y.bolumler) {
    const dosya = yol(y, 'build', 'denetim', b.id, 'temiz.json')
    const temiz = fs.existsSync(dosya)
      ? z.array(HamSoru).parse(JSON.parse(fs.readFileSync(dosya, 'utf8')))
      : []
    temiz.sort(
      (p, r) =>
        (kavramSirasi.get(p.kavram) ?? 0) - (kavramSirasi.get(r.kavram) ?? 0) ||
        p.basamak - r.basamak ||
        p.id.localeCompare(r.id)
    )
    const ad = new Map(temiz.map((q) => [q.id, q.eski ?? q.id]))
    for (const h of temiz) {
      const q = { ...h, id: ad.get(h.id) ?? h.id, devam: h.devam ? (ad.get(h.devam) ?? h.devam) : undefined }
      const k = kavramMap.get(q.kavram)
      if (!k) throw new Error(`${q.id}: kavram defterde yok: ${q.kavram}`)
      sorular.push(donustur(q, y.bolumler, k, kitap, y, duzeltme))
    }
    bolumler.push({ id: b.id, soru: temiz.length })
  }
  if (!sorular.length) throw new Error('temiz soru yok (önce denetle ve ajan çıktıları)')
  const outDir = path.join(y.kok, 'modules', y.kaynak.modul.id)
  fs.rmSync(outDir, { recursive: true, force: true })
  fs.mkdirSync(path.join(outDir, 'blocks'), { recursive: true })
  const blocks: { file: string; count: number; sha256: string }[] = []
  const zip: Zippable = {}
  for (let i = 0; i < sorular.length; i += BLOK) {
    const blockId = String(blocks.length + 1).padStart(4, '0')
    const block = Block.parse({ blockId, questions: sorular.slice(i, i + BLOK) })
    const veri = JSON.stringify(block)
    const file = `blocks/${blockId}.json`
    fs.writeFileSync(path.join(outDir, file), veri)
    zip[file] = [Buffer.from(veri), { level: 6 }]
    blocks.push({ file, count: block.questions.length, sha256: sha256(veri) })
  }
  const sayfalar = sorular.flatMap((q) =>
    [...q.solution, ...(q.anlatim ?? [])].flatMap((x) =>
      x.type === 'sayfa' ? [x.pdfSayfa] : x.type === 'image' && x.bolge ? [x.bolge.pdfSayfa] : []
    ).concat(q.stem.bolge ? [q.stem.bolge.pdfSayfa] : [])
  )
  const haritaDosya = path.join(y.kok, y.kaynak.kitap.bolumHaritasi)
  const harita = JSON.parse(fs.readFileSync(haritaDosya, 'utf8')) as Parameters<typeof kullanilanBolumler>[1]
  const { kullanilan, atlanacak } = kullanilanBolumler(sayfalar, harita)
  const pdf = path.join(y.kok, y.kaynak.kitap.pdf)
  let parcalar: BookPart[] | undefined
  if (!kitapsiz) {
    if (!fs.existsSync(pdf)) throw new Error(`kitap PDF'i yok: ${y.kaynak.kitap.pdf}`)
    const b = kitapBolumle(pdf, haritaDosya, yol(y, 'build', 'bolum'), atlanacak)
    for (const [dosya, yer] of b.dosyalar) zip[dosya] = [fs.readFileSync(yer), { level: 0 }]
    parcalar = b.parcalar
  }
  const dolu = bolumler.filter((b) => b.soru > 0).length
  const meta = ModuleMeta.parse({
    schemaVersion: 1,
    id: y.kaynak.modul.id,
    name: y.kaynak.modul.ad,
    version: versiyon,
    standart: STANDART,
    language: 'tr',
    description: `${sorular.length} soru, ${dolu} bölüm. Bölümler ${y.kaynak.mufredat.ad} yeterliklerinden kurulur; sıra klinik TT, girişim 4, klinik T, girişim 3. Her soru ve her anlatım kitabın sayfasına birebir alıntıyla bağlıdır.`,
    tags: y.kaynak.modul.etiketler.map((t) => t.toLocaleLowerCase('tr')),
    source: {
      title: y.kaynak.kitap.baslik,
      file: y.kaynak.kitap.dosya,
      sayfaOfseti: y.kaynak.kitap.sayfaOfseti,
      ...(parcalar ? { bolumler: parcalar } : {})
    },
    blocks,
    questionCount: sorular.length,
    ...(y.kaynak.modul.oturum ? { sessionSize: y.kaynak.modul.oturum } : {}),
    createdAt: new Date().toISOString()
  })
  const metaJson = JSON.stringify(meta, null, 1)
  fs.writeFileSync(path.join(outDir, 'module.json'), metaJson)
  zip['module.json'] = [Buffer.from(metaJson), { level: 6 }]
  const paketDir = path.join(y.kok, 'dist', 'modules')
  fs.mkdirSync(paketDir, { recursive: true })
  const paket = path.join(paketDir, `quizloop-${y.kaynak.modul.id}-${versiyon}.qlmod`)
  const veri = izsizZip(zip)
  fs.writeFileSync(paket, veri)
  return { soru: sorular.length, bolumler, kitapBolumu: kitapsiz ? 0 : kullanilan.length, bayt: veri.length, paket }
}
