import fs from 'node:fs'
import path from 'node:path'
import type { Zippable } from 'fflate'
import { izsizZip } from '../iz.ts'
import { z } from 'zod'
import { ModuleMeta } from '../../../../src/shared/schema/module.ts'
import { Block, SolutionBlock, type Question } from '../../../../src/shared/schema/question.ts'
import { canonical, sha256 } from '../hash.ts'
import { belgeleriYukle, klasor, surumleriYukle, type Belge, type Surumler } from './belge.ts'
import { BOLUMLER, PAKETLER, type Bolum } from './bolum.ts'
import { defterYukle } from './defter.ts'
import { HamSoru } from './denetim.ts'

const BLOK = 200
export const STANDART = '1.3.0'
export const UYARI = 'Eğitim aracıdır, reçete kaynağı değildir.'

export const PAKET_ADI: Record<Bolum['paket'], string> = {
  1: 'Antimikrobiyal Tedavi 1 — Temel',
  2: 'Antimikrobiyal Tedavi 2 — İlaçlar',
  3: 'Antimikrobiyal Tedavi 3 — Sendromlar',
  4: 'Antimikrobiyal Tedavi 4 — Uzman',
  5: 'Antimikrobiyal Tedavi 5 — Özel Etkenler',
  6: 'Antimikrobiyal Tedavi 6 — Vaka Sınavı'
}

export const TUM = 'antimikrobiyal'
export const TUM_ADI = 'Antimikrobiyal Tedavi'

export const GRUP_ADI: Record<Bolum['paket'], string> = {
  1: 'Temel',
  2: 'İlaçlar',
  3: 'Sendromlar',
  4: 'Uzman',
  5: 'Özel Etkenler',
  6: 'Vaka Sınavı'
}

type Ham = Omit<Question, 'contentHash'>

export function bolumBasligi(b: Bolum): string {
  const sira = BOLUMLER.filter((x) => x.paket === b.paket).indexOf(b) + 1
  return `${sira} ${b.ad}`
}

export function grupBasligi(b: Bolum): string {
  const sira = BOLUMLER.filter((x) => x.paket === b.paket).indexOf(b) + 1
  return `${b.paket}.${String(sira).padStart(2, '0')} ${GRUP_ADI[b.paket]} — ${b.ad}`
}

function kunye(b: Belge, s: Surumler): string {
  const surum = s[b.id]
  const ek = b.surum ? ` ${b.surum}` : ''
  return `${b.id}${ek} (${b.yil})${surum ? ` sha256:${surum.sha256.slice(0, 12)}` : ''}`
}

function alintiBlogu(b: Belge, k: NonNullable<HamSoru['ikinciKaynak']>, atla: number): string {
  const yer = k.yer[0] === k.yer[1] ? String(k.yer[0]) : `${k.yer[0]}–${k.yer[1]}`
  const alinti = k.alintilar
    .slice(atla)
    .map((a) => `> ${a.replace(/\s+/g, ' ').trim()}`)
    .join('\n>\n')
  return `**Kaynak:** ${b.ad} (${b.yil}), yer ${yer}${alinti ? `\n\n${alinti}` : ''}`
}

export function donustur(
  q: HamSoru,
  bolum: Bolum,
  belgeler: Map<string, Belge>,
  surumler: Surumler,
  baslik: (b: Bolum) => string = bolumBasligi
): Question {
  const belge = belgeler.get(q.kaynak.belge)
  if (!belge) throw new Error(`${q.id}: belge yok: ${q.kaynak.belge}`)
  const ikinci = q.ikinciKaynak ? belgeler.get(q.ikinciKaynak.belge) : undefined
  const distractors: Question['distractors'] = {}
  for (const s of q.siklar) {
    const d = q.celdirici[s.anahtar]
    if (s.anahtar !== q.dogru && d) distractors[s.anahtar] = d.neden
  }
  const solution: Question['solution'] = [
    ...q.cozum,
    { type: 'text', md: alintiBlogu(belge, q.kaynak, 1) },
    ...(q.ikinciKaynak && ikinci
      ? [{ type: 'text' as const, md: alintiBlogu(ikinci, q.ikinciKaynak, 0) }]
      : [])
  ]
  const ham: Ham = {
    id: q.id,
    conceptId: q.kavram,
    stem: { md: q.kok, ...(q.tablo ? { table: q.tablo } : {}) },
    kind: 'coktan-secmeli',
    choices: q.siklar.map((s) => ({ key: s.anahtar, md: s.metin })),
    correct: q.dogru,
    distractors,
    solution,
    source: {
      file: kunye(belge, surumler),
      pages: q.kaynak.yer,
      quote: q.kaynak.alintilar[0]!,
      chapter: baslik(bolum)
    },
    difficulty: q.zorluk,
    tags: [
      ...new Set([
        `kavram:${q.kavram}`,
        `basamak:${q.basamak}`,
        `tur:${q.tur}`,
        `kaynak:${q.kaynak.belge}`,
        ...q.etiketler
      ])
    ],
    vurgu: [],
    deleted: false
  }
  return {
    ...ham,
    contentHash: sha256(
      canonical({
        stem: ham.stem,
        choices: ham.choices,
        correct: ham.correct,
        solution: ham.solution
      })
    )
  }
}

export function sirala(sorular: HamSoru[], kavramSirasi: Map<string, number>): HamSoru[] {
  const bolumSirasi = new Map(BOLUMLER.map((b, i) => [b.id, i]))
  return [...sorular].sort(
    (a, b) =>
      (bolumSirasi.get(a.bolum) ?? 0) - (bolumSirasi.get(b.bolum) ?? 0) ||
      (kavramSirasi.get(a.kavram) ?? 0) - (kavramSirasi.get(b.kavram) ?? 0) ||
      a.basamak - b.basamak ||
      a.id.localeCompare(b.id)
  )
}

export interface PaketSonucu {
  modul: string
  soru: number
  bolumler: { id: string; soru: number; hedef: number }[]
  paket: string
}

export function anlatimlariYukle(kok: string): Map<string, SolutionBlock[]> {
  const dir = klasor(kok, 'build', 'anlatim', 'out')
  const harita = new Map<string, SolutionBlock[]>()
  if (!fs.existsSync(dir)) return harita
  const sema = z.record(z.string(), z.array(SolutionBlock).min(1))
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort())
    for (const [id, bloklar] of Object.entries(sema.parse(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))))
      harita.set(id, bloklar)
  return harita
}

export function paketle(kok: string, no: Bolum['paket'] | 'tum', surum: string): PaketSonucu {
  const tum = no === 'tum'
  const modul = tum ? TUM : PAKETLER[no]
  const belgeler = new Map(belgeleriYukle(kok).map((b) => [b.id, b]))
  const surumler = surumleriYukle(kok)
  const kavramSirasi = new Map(defterYukle(kok).map((k, i) => [k.id, i]))
  const ham: HamSoru[] = []
  const bolumler: PaketSonucu['bolumler'] = []
  for (const b of BOLUMLER.filter((x) => tum || x.paket === no)) {
    const dosya = klasor(kok, 'build', 'denetim', b.id, 'temiz.json')
    const temiz = fs.existsSync(dosya)
      ? z.array(HamSoru).parse(JSON.parse(fs.readFileSync(dosya, 'utf8')))
      : []
    ham.push(...temiz)
    bolumler.push({ id: b.id, soru: temiz.length, hedef: b.hedef })
  }
  if (!ham.length) throw new Error(`${modul}: temiz soru yok (önce denetle ve ajan çıktıları)`)
  const bolumMap = new Map(BOLUMLER.map((b) => [b.id, b]))
  const anlatimlar = anlatimlariYukle(kok)
  const eksik = [...new Set(ham.map((q) => q.kavram))].filter((k) => !anlatimlar.has(k))
  if (eksik.length) throw new Error(`${eksik.length} kavramın anlatımı yok: ${eksik.slice(0, 5).join(', ')}`)
  const sorular = sirala(ham, kavramSirasi).map((q) => ({
    ...donustur(q, bolumMap.get(q.bolum)!, belgeler, surumler, tum ? grupBasligi : bolumBasligi),
    anlatim: anlatimlar.get(q.kavram)
  }))
  const outDir = path.join(kok, 'modules', modul)
  fs.rmSync(path.join(outDir, 'blocks'), { recursive: true, force: true })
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
  const dolu = bolumler.filter((b) => b.soru > 0).length
  const meta = ModuleMeta.parse({
    schemaVersion: 1,
    id: modul,
    name: tum ? TUM_ADI : PAKET_ADI[no],
    version: surum,
    standart: STANDART,
    language: 'tr',
    description: `${sorular.length} soru, ${dolu} bölüm. Her soru bir rehberin ya da ürün bilgisinin metnine alıntıyla bağlıdır; kaynak ve sürümü çözümde görünür. ${UYARI}`,
    tags: ['antimikrobiyal', 'enfeksiyon'],
    source: { title: 'Açık rehberler, EUCAST belgeleri ve ürün bilgileri (belgeler.yaml)' },
    blocks,
    questionCount: sorular.length,
    createdAt: new Date().toISOString()
  })
  const metaJson = JSON.stringify(meta, null, 1)
  fs.writeFileSync(path.join(outDir, 'module.json'), metaJson)
  zip['module.json'] = [Buffer.from(metaJson), { level: 6 }]
  const paketDir = path.join(kok, 'dist', 'modules')
  fs.mkdirSync(paketDir, { recursive: true })
  const paket = path.join(paketDir, `quizloop-${modul}-${surum}.qlmod`)
  fs.writeFileSync(paket, izsizZip(zip))
  return { modul, soru: sorular.length, bolumler, paket }
}
