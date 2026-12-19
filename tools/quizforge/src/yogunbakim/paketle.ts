import fs from 'node:fs'
import path from 'node:path'
import type { Zippable } from 'fflate'
import { parse } from 'yaml'
import { z } from 'zod'
import { ModuleMeta, type BookPart } from '../../../../src/shared/schema/module.ts'
import { Block, type Question } from '../../../../src/shared/schema/question.ts'
import type { Belge } from '../antimikrobiyal/belge.ts'
import { kitapYukle, type Kitap } from '../anestezi/kitap.ts'
import {
  alintiSayfasi,
  gosterim,
  kullanilanBolumler,
  satirKir,
  type Duzeltme
} from '../anestezi/paketle.ts'
import { canonical, sha256 } from '../hash.ts'
import { izsizZip } from '../iz.ts'
import { kitapBolumle } from '../paket.ts'
import { basamak, defterYukle, type YbKavram } from './defter.ts'
import { KITAP, YbSoru, zincirler } from './soru.ts'
import {
  KATMAN_ADI,
  bolumBasligi,
  katmanOf,
  yol,
  type Bolum,
  type Katman,
  type Modul,
  type Yapi
} from './yapi.ts'

export const STANDART = '1.3.0'
const BLOK = 200
type Ham = Omit<Question, 'contentHash'>
type AnlatimBlogu = NonNullable<Question['anlatim']>[number]

export function duzeltmeYukle(y: Pick<Yapi, 'kok'>): Duzeltme {
  const dosya = yol(y, 'ocr-duzeltme.yaml')
  if (!fs.existsSync(dosya)) return []
  const m = z
    .record(z.string().min(1), z.string())
    .parse(parse(fs.readFileSync(dosya, 'utf8')) ?? {})
  return Object.entries(m).sort((a, b) => b[0].length - a[0].length)
}

export function kisaAd(b: Pick<Belge, 'ad' | 'yil'>): string {
  const ad = b.ad.replace(/\s*\(.*\)\s*$/, '').trim()
  return ad.includes(String(b.yil)) ? ad : `${ad} ${b.yil}`
}

export function anlatimKur(
  k: YbKavram,
  belgeler: Map<string, Belge>,
  duzeltme: Duzeltme = []
): AnlatimBlogu[] {
  const notlar: AnlatimBlogu[] = k.kilavuz
    .filter((g) => g.not)
    .map((g) => {
      const b = belgeler.get(g.belge)
      const ad = b ? kisaAd(b) : g.belge
      return {
        type: 'hint',
        md: `**Güncel kılavuz (${ad}):** ${g.not}\n\n> ${gosterim(g.alinti, duzeltme)}`
      }
    })
  const bloklar = k.anlatim as AnlatimBlogu[]
  const s = basamak(bloklar)
  const i = s.findIndex((x) => x > 5)
  const yer = i < 0 ? bloklar.length : i
  return [...bloklar.slice(0, yer), ...notlar, ...bloklar.slice(yer)]
}

export function kavramKatmani(k: YbKavram, y: Pick<Yapi, 'yeterlikler'>): Katman {
  const yt = new Map(y.yeterlikler.map((x) => [x.id, x]))
  return Math.min(...k.yeterlik.map((id) => (yt.get(id) ? katmanOf(yt.get(id)!) : 4))) as Katman
}

export interface DonusturBaglami {
  bolumler: Bolum[]
  kitap: Kitap
  kaynak: Yapi['kaynak']
  belgeler: Map<string, Belge>
  katman: Katman
  duzeltme?: Duzeltme
  dal?: string
}

export function donustur(q: YbSoru, kavram: YbKavram, c: DonusturBaglami): Question {
  const b = c.bolumler.find((x) => x.id === q.bolum)!
  const ofset = c.kaynak.kitap.sayfaOfseti
  const alinti = q.kaynak.alintilar[0]!
  const acik = q.tur === 'acik-uclu'
  const kitapli = q.kaynak.belge === KITAP
  const belge = c.belgeler.get(q.kaynak.belge)
  const distractors: Question['distractors'] = {}
  for (const s of q.siklar) {
    const d = q.celdirici[s.anahtar]
    if (s.anahtar !== q.dogru && d) distractors[s.anahtar] = d.neden
  }
  const iz: Question['solution'] = kitapli
    ? [{ type: 'sayfa', pdfSayfa: alintiSayfasi(c.kitap, q.kaynak.yer, alinti), alinti }]
    : []
  const ham: Ham = {
    id: q.id,
    conceptId: q.kavram,
    stem: { md: satirKir(q.kok), ...(q.tablo ? { table: q.tablo } : {}) },
    kind: acik ? 'acik-uclu' : 'coktan-secmeli',
    choices: acik ? [] : q.siklar.map((s) => ({ key: s.anahtar, md: s.metin })),
    ...(acik ? { beklenenCevap: q.beklenen! } : { correct: q.dogru! }),
    distractors,
    solution: [...q.cozum, ...iz],
    anlatim: anlatimKur(kavram, c.belgeler, c.duzeltme),
    source: {
      file: kitapli ? c.kaynak.kitap.dosya : belge ? kisaAd(belge) : q.kaynak.belge,
      pages: kitapli ? [q.kaynak.yer[0] - ofset, q.kaynak.yer[1] - ofset] : q.kaynak.yer,
      quote: gosterim(alinti, c.duzeltme),
      chapter: bolumBasligi(c.bolumler, b, c.dal)
    },
    difficulty: q.zorluk,
    tags: [
      ...new Set([
        `kavram:${q.kavram}`,
        `basamak:${q.basamak}`,
        `tur:${q.tur}`,
        `katman:${KATMAN_ADI[c.katman]}`,
        `kaynak:${kitapli ? KITAP : q.kaynak.belge}`,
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

export function sirala(
  sorular: YbSoru[],
  tur: Modul['tur'],
  bolumSirasi: Map<string, number>,
  kavramSirasi: Map<string, number>,
  katman: (q: YbSoru) => Katman
): YbSoru[] {
  const anahtar = (q: YbSoru): number[] => [
    tur === 'vaka' ? katman(q) : 0,
    bolumSirasi.get(q.bolum) ?? 0,
    kavramSirasi.get(q.kavram) ?? 0,
    q.basamak
  ]
  const kiyas = (p: YbSoru, r: YbSoru): number => {
    const a = anahtar(p)
    const b = anahtar(r)
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i]! - b[i]!
    return p.id.localeCompare(r.id)
  }
  if (tur === 'temel') return [...sorular].sort(kiyas)
  return zincirler(sorular)
    .sort((p, r) => kiyas(p[0]!, r[0]!))
    .flat()
}

export interface PaketSonucu {
  soru: number
  bolumler: { id: string; soru: number }[]
  kitapBolumu: number
  bayt: number
  paket: string
}

export function paketle(
  y: Yapi,
  modul: Modul,
  belgeler: Map<string, Belge>,
  surum?: string,
  kitapsiz = false
): PaketSonucu {
  const versiyon = surum ?? modul.surum
  const kitap = kitapYukle(y.kok, y.kaynak.kitap.kulliyat)
  const kavramlar = defterYukle(y)
  const kavramMap = new Map(kavramlar.map((k) => [k.id, k]))
  const kavramSirasi = new Map(kavramlar.map((k, i) => [k.id, i]))
  const bolumSirasi = new Map(y.bolumler.map((b, i) => [b.id, i]))
  const duzeltme = duzeltmeYukle(y)
  const katman = (q: YbSoru): Katman => {
    const k = kavramMap.get(q.kavram)
    return k ? kavramKatmani(k, y) : 4
  }
  const ham: YbSoru[] = []
  const bolumler: PaketSonucu['bolumler'] = []
  for (const b of y.bolumler) {
    const dosya = yol(y, 'build', 'denetim', modul.tur, b.id, 'temiz.json')
    const temiz = fs.existsSync(dosya)
      ? z.array(YbSoru).parse(JSON.parse(fs.readFileSync(dosya, 'utf8')))
      : []
    ham.push(...temiz)
    bolumler.push({ id: b.id, soru: temiz.length })
  }
  if (!ham.length) throw new Error(`${modul.id}: temiz soru yok (önce denetle ve ajan çıktıları)`)
  const sorular: Question[] = sirala(ham, modul.tur, bolumSirasi, kavramSirasi, katman).map((q) => {
    const k = kavramMap.get(q.kavram)
    if (!k) throw new Error(`${q.id}: kavram defterde yok: ${q.kavram}`)
    return donustur(q, k, {
      bolumler: y.bolumler,
      kitap,
      kaynak: y.kaynak,
      belgeler,
      katman: katman(q),
      duzeltme
    })
  })
  const dolu = bolumler.filter((b) => b.soru > 0).length
  const kilavuzlu = new Set(ham.filter((q) => q.kaynak.belge !== KITAP).map((q) => q.kaynak.belge))
    .size
  const tanim =
    modul.tur === 'temel'
      ? `${sorular.length} soru, ${dolu} bölüm. Kavram anlatımı ve kısa bilgi soruları; bölümler ${y.kaynak.mufredat.ad} sistemlerinden kurulur.`
      : `${zincirler(ham).length} vaka, ${sorular.length} halka, ${dolu} bölüm. Vizit sesinde zincirli vaka soruları; sıra TT, ETT, T düzeyli yetkinlikler.`
  const p = paketYaz(y, modul, sorular, `${tanim} Her soru kitabın sayfasına${kilavuzlu ? ' ya da güncel kılavuzun yerine' : ''} birebir alıntıyla bağlıdır.`, versiyon, kitapsiz)
  return { soru: sorular.length, bolumler, ...p }
}

export interface YazimSonucu {
  kitapBolumu: number
  bayt: number
  paket: string
}

export function paketYaz(
  y: Yapi,
  modul: Pick<Modul, 'id' | 'ad' | 'oturum' | 'etiketler'>,
  sorular: Question[],
  aciklama: string,
  versiyon: string,
  kitapsiz = false
): YazimSonucu {
  const outDir = path.join(y.kok, 'modules', modul.id)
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
    [...q.solution, ...(q.anlatim ?? [])].flatMap((x) => (x.type === 'sayfa' ? [x.pdfSayfa] : []))
  )
  const haritaDosya = path.join(y.kok, y.kaynak.kitap.bolumHaritasi)
  const harita = JSON.parse(fs.readFileSync(haritaDosya, 'utf8')) as Parameters<
    typeof kullanilanBolumler
  >[1]
  const { kullanilan, atlanacak } = kullanilanBolumler(sayfalar, harita)
  const pdf = path.join(y.kok, y.kaynak.kitap.pdf)
  let parcalar: BookPart[] | undefined
  if (!kitapsiz && kullanilan.length) {
    if (!fs.existsSync(pdf)) throw new Error(`kitap PDF'i yok: ${y.kaynak.kitap.pdf}`)
    const b = kitapBolumle(pdf, haritaDosya, yol(y, 'build', 'bolum'), atlanacak)
    for (const [dosya, yer] of b.dosyalar) zip[dosya] = [fs.readFileSync(yer), { level: 0 }]
    parcalar = b.parcalar
  }
  const meta = ModuleMeta.parse({
    schemaVersion: 1,
    id: modul.id,
    name: modul.ad,
    version: versiyon,
    standart: STANDART,
    language: 'tr',
    description: aciklama,
    tags: modul.etiketler.map((t) => t.toLocaleLowerCase('tr')),
    source: {
      title: y.kaynak.kitap.baslik,
      file: y.kaynak.kitap.dosya,
      sayfaOfseti: y.kaynak.kitap.sayfaOfseti,
      ...(parcalar ? { bolumler: parcalar } : {})
    },
    blocks,
    questionCount: sorular.length,
    sessionSize: modul.oturum,
    createdAt: new Date().toISOString()
  })
  const metaJson = JSON.stringify(meta, null, 1)
  fs.writeFileSync(path.join(outDir, 'module.json'), metaJson)
  zip['module.json'] = [Buffer.from(metaJson), { level: 6 }]
  const paketDir = path.join(y.kok, 'dist', 'modules')
  fs.mkdirSync(paketDir, { recursive: true })
  const paket = path.join(paketDir, `quizloop-${modul.id}-${versiyon}.qlmod`)
  const veri = izsizZip(zip)
  fs.writeFileSync(paket, veri)
  return { kitapBolumu: parcalar ? kullanilan.length : 0, bayt: veri.length, paket }
}
