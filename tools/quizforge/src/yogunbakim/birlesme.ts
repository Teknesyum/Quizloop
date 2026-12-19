import fs from 'node:fs'
import path from 'node:path'
import { parse } from 'yaml'
import { z } from 'zod'
import type { Question } from '../../../../src/shared/schema/question.ts'
import type { Belge } from '../antimikrobiyal/belge.ts'
import { alintiGecer, kitapYukle, type Kitap } from '../anestezi/kitap.ts'
import { alintiSayfasi } from '../anestezi/paketle.ts'
import { canonical, sha256 } from '../hash.ts'
import {
  ANLATIM_KARAKTER,
  anlatimUzunlugu,
  defterCoz,
  defterYukle,
  siraDenetle,
  type YbKavram
} from './defter.ts'
import {
  anlatimKur,
  donustur,
  duzeltmeYukle,
  kavramKatmani,
  paketYaz,
  sirala,
  type YazimSonucu
} from './paketle.ts'
import { kisaltmaSoru } from './kisaltma.ts'
import { YbSoru, zincirler } from './soru.ts'
import { DALLAR, KATMAN_ADI, bolumBasligi, yol, type Bolum, type Katman, type Yapi } from './yapi.ts'

export const PILOT = ['enfeksiyon-sepsis']
export const COZUM_CUMLE = 2

export const EslemeSatiri = z.union([
  z
    .object({
      kavram: z.string().min(1),
      cozum: z.string().min(1).optional(),
      aciklama: z.record(z.string(), z.string().min(1)).optional()
    })
    .strict(),
  z.object({ at: z.string().min(1) }).strict()
])
export type EslemeSatiri = z.infer<typeof EslemeSatiri>
export type Esleme = Record<string, EslemeSatiri>

export function birlesmeYolu(y: Pick<Yapi, 'kok'>, ...parca: string[]): string {
  return yol(y, 'birlesme', ...parca)
}

export const okunamayan: string[] = []

function yamlKlasoru<T>(dir: string, coz: (metin: string) => T[], hosgor = false): T[] {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((d) => d.endsWith('.yaml'))
    .sort()
    .flatMap((d) => {
      try {
        return coz(fs.readFileSync(path.join(dir, d), 'utf8'))
      } catch (e) {
        if (!hosgor) throw new Error(`${d}: ${(e as Error).message}`)
        okunamayan.push(`${path.basename(dir)}/${d}`)
        return []
      }
    })
}

export function eskiYukle(y: Pick<Yapi, 'kok'>): Question[] {
  const dir = birlesmeYolu(y, 'eski', 'blocks')
  return fs
    .readdirSync(dir)
    .filter((d) => d.endsWith('.json'))
    .sort()
    .flatMap((d) => JSON.parse(fs.readFileSync(path.join(dir, d), 'utf8')).questions as Question[])
}

export function kitapBolumHaritasi(y: Pick<Yapi, 'kok'>): Map<number, string> {
  const m = z
    .record(z.string(), z.string())
    .parse(parse(fs.readFileSync(birlesmeYolu(y, 'kitap-bolum.yaml'), 'utf8')))
  return new Map(Object.entries(m).map(([k, v]) => [Number(k), v]))
}

export function eskiKitapBolumu(q: Pick<Question, 'source'>): number {
  return Number.parseInt(q.source.chapter ?? '', 10)
}

export function yeniKavramlar(y: Pick<Yapi, 'kok'>, hosgor = false): YbKavram[] {
  return yamlKlasoru(birlesmeYolu(y, 'kavram'), defterCoz, hosgor)
}

export function tumKavramlar(y: Pick<Yapi, 'kok'>): YbKavram[] {
  return [...defterYukle(y), ...yeniKavramlar(y)]
}

export function eslemeYukle(y: Pick<Yapi, 'kok'>, hosgor = false): Esleme {
  const out: Esleme = {}
  for (const parca of yamlKlasoru(
    birlesmeYolu(y, 'esleme'),
    (m) => [z.record(z.string(), EslemeSatiri).parse(parse(m) ?? {})],
    hosgor
  ))
    for (const [id, s] of Object.entries(parca)) {
      if (out[id]) throw new Error(`${id}: eşlemede iki kez`)
      out[id] = s
    }
  return out
}

export function cumleSayisi(md: string): number {
  return md
    .replace(/\d[.,]\d/g, '0')
    .split(/[.!?](?:\s|$)/)
    .filter((x) => x.trim()).length
}

function ilkMetin(q: Pick<Question, 'solution'>): string {
  const b = q.solution.find((x) => x.type === 'text')
  return b && 'md' in b ? b.md : ''
}

export interface BirlesmeBaglami {
  bolumler: Bolum[]
  kitap: Kitap
  defter: YbKavram[]
  yeni: YbKavram[]
  eski: Question[]
  esleme: Esleme
  kitapBolumu: Map<number, string>
}

export function kavramDenetle(k: YbKavram, kitap: Kitap, bolumler: Bolum[]): string[] {
  const hata: string[] = []
  const h = (s: string): void => {
    hata.push(`${k.id}: ${s}`)
  }
  const b = bolumler.find((x) => x.id === k.bolum)
  if (!b) h(`bölüm yok: ${k.bolum}`)
  else for (const x of k.yeterlik) if (!b.yeterlik.includes(x)) h(`${x} ${b.id} yeterliği değil`)
  for (const x of siraDenetle(k.anlatim)) h(x)
  const uzunluk = anlatimUzunlugu(k.anlatim)
  if (uzunluk > ANLATIM_KARAKTER) h(`anlatım ${uzunluk} karakter; en çok ${ANLATIM_KARAKTER}`)
  const sayfa = k.anlatim.filter((x) => x.type === 'sayfa')
  if (!sayfa.length) h('anlatımda kaynak (sayfa) bloğu yok')
  for (const s of sayfa) {
    if (!k.sayfalar.some(([a, z_]) => s.pdfSayfa >= a && s.pdfSayfa <= z_))
      h(`sayfa bloğu ${s.pdfSayfa} kavramın sayfalarında değil`)
    const metin = `${kitap.get(s.pdfSayfa) ?? ''}\n${kitap.get(s.pdfSayfa + 1) ?? ''}`
    if (!alintiGecer(s.alinti, metin)) h(`sayfa ${s.pdfSayfa} alıntısı o sayfada yok`)
  }
  if (k.kilavuz.length) h('birleşme kavramı kılavuz yeri taşımaz; kılavuzlu kavram defterde yazılır')
  return hata
}

export function birlesmeDenetle(c: BirlesmeBaglami, bolum?: string): string[] {
  const hata: string[] = []
  const defterId = new Set(c.defter.map((k) => k.id))
  const kavramMap = new Map([...c.defter, ...c.yeni].map((k) => [k.id, k]))
  const gorulen = new Set<string>()
  for (const k of c.yeni) {
    if (bolum && k.bolum !== bolum) continue
    if (defterId.has(k.id) || gorulen.has(k.id)) hata.push(`${k.id}: kavram kimliği iki kez`)
    gorulen.add(k.id)
    hata.push(...kavramDenetle(k, c.kitap, c.bolumler))
  }
  for (const q of c.eski) {
    const hedef = c.kitapBolumu.get(eskiKitapBolumu(q))
    if (!hedef) {
      hata.push(`${q.id}: kitap bölümü ${q.source.chapter} kitap-bolum.yaml'da yok`)
      continue
    }
    if (bolum && hedef !== bolum) continue
    const s = c.esleme[q.id]
    if (!s) {
      hata.push(`${q.id}: eşleme yok`)
      continue
    }
    if ('at' in s) continue
    const k = kavramMap.get(s.kavram)
    if (!k) {
      hata.push(`${q.id}: kavram yok: ${s.kavram}`)
      continue
    }
    const cozum = s.cozum ?? ilkMetin(q)
    if (cumleSayisi(cozum) > COZUM_CUMLE)
      hata.push(`${q.id}: çözümün ilk metni ${cumleSayisi(cozum)} cümle; cozum ile en çok ${COZUM_CUMLE}`)
    for (const anahtar of Object.keys(s.aciklama ?? {}))
      if (anahtar === q.correct || !q.choices.some((x) => x.key === anahtar))
        hata.push(`${q.id}: aciklama ${anahtar} yanlış şık değil`)
  }
  for (const id of Object.keys(c.esleme))
    if (!c.eski.some((q) => q.id === id)) hata.push(`${id}: eşlemede fazla satır`)
  return hata
}

export function eskiDonustur(
  q: Question,
  s: Extract<EslemeSatiri, { kavram: string }>,
  k: YbKavram,
  c: { bolumler: Bolum[]; kitap: Kitap; ofset: number; katman: Katman; belgeler: Map<string, Belge> }
): Question {
  const b = c.bolumler.find((x) => x.id === k.bolum)!
  const pdf = q.source.pages[0] + c.ofset
  const metinler = q.solution.filter((x) => x.type !== 'sayfa')
  const cozum: Question['solution'] = s.cozum
    ? [{ type: 'text', md: s.cozum }, ...metinler.slice(1)]
    : metinler
  const ham: Omit<Question, 'contentHash'> = {
    ...q,
    conceptId: k.id,
    distractors: { ...q.distractors, ...(s.aciklama ?? {}) },
    solution: [
      ...cozum,
      {
        type: 'sayfa',
        pdfSayfa: alintiSayfasi(c.kitap, [pdf, q.source.pages[1] + c.ofset], q.source.quote),
        alinti: q.source.quote
      }
    ],
    anlatim: anlatimKur(k, c.belgeler),
    source: { ...q.source, chapter: bolumBasligi(c.bolumler, b, DALLAR.temel) },
    tags: [
      ...new Set([
        `kavram:${k.id}`,
        'basamak:1',
        `tur:${q.kind}`,
        `katman:${KATMAN_ADI[c.katman]}`,
        'kaynak:kitap',
        'koken:eski-kitap-modulu',
        ...k.yeterlik.map((x) => `yeterlik:${x}`),
        ...q.tags
      ])
    ],
    deleted: false
  }
  delete (ham as Partial<Question>).contentHash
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

function temizYukle(y: Yapi, tur: 'temel' | 'vaka', bolumler: string[]): YbSoru[] {
  return bolumler.flatMap((b) => {
    const dosya = yol(y, 'build', 'denetim', tur, b, 'temiz.json')
    return fs.existsSync(dosya)
      ? z.array(YbSoru).parse(JSON.parse(fs.readFileSync(dosya, 'utf8')))
      : []
  })
}

export interface DalSayimi {
  dal: string
  bolumler: { ad: string; soru: number }[]
  soru: number
}

export interface BirlesmeSonucu extends YazimSonucu {
  soru: number
  dallar: DalSayimi[]
  atilan: { id: string; neden: string }[]
  kaynak: { pilotTemel: number; pilotVaka: number; zincir: number; eski: number }
}

export function birlestir(
  y: Yapi,
  belgeler: Map<string, Belge>,
  secenek: { surum?: string; dalga?: boolean; kitapsiz?: boolean } = {}
): BirlesmeSonucu {
  const m = y.kaynak.birlesik
  if (!m) throw new Error('kaynak.yaml birlesik alanı yok')
  const versiyon = secenek.surum ?? m.surum
  const kitap = kitapYukle(y.kok, y.kaynak.kitap.kulliyat)
  const defter = defterYukle(y)
  const yeni = yeniKavramlar(y)
  const eski = eskiYukle(y)
  const esleme = eslemeYukle(y)
  const kitapBolumu = kitapBolumHaritasi(y)
  const hatalar = birlesmeDenetle({ bolumler: y.bolumler, kitap, defter, yeni, eski, esleme, kitapBolumu })
  if (hatalar.length) throw new Error(`birleşme denetimi geçmedi:\n${hatalar.join('\n')}`)
  const kavramlar = [...defter, ...yeni]
  const kavramMap = new Map(kavramlar.map((k) => [k.id, k]))
  const kavramSirasi = new Map(kavramlar.map((k, i) => [k.id, i]))
  const bolumSirasi = new Map(y.bolumler.map((b, i) => [b.id, i]))
  const duzeltme = duzeltmeYukle(y)
  const katman = (id: string): Katman => {
    const k = kavramMap.get(id)
    return k ? kavramKatmani(k, y) : 4
  }
  const kapsam = secenek.dalga ? y.bolumler.map((b) => b.id) : PILOT
  const ybCevir = (q: YbSoru, dal: string): Question => {
    const k = kavramMap.get(q.kavram)
    if (!k) throw new Error(`${q.id}: kavram defterde yok: ${q.kavram}`)
    return donustur(q, k, {
      bolumler: y.bolumler,
      kitap,
      kaynak: y.kaynak,
      belgeler,
      katman: katman(q.kavram),
      duzeltme,
      dal
    })
  }
  const temel = temizYukle(y, 'temel', kapsam)
  const vaka = temizYukle(y, 'vaka', kapsam)
  const atilan: BirlesmeSonucu['atilan'] = []
  const eskiSorular: { q: Question; k: YbKavram; sayfa: number }[] = []
  for (const q of eski) {
    const s = esleme[q.id]!
    if ('at' in s) {
      atilan.push({ id: q.id, neden: s.at })
      continue
    }
    const k = kavramMap.get(s.kavram)!
    eskiSorular.push({
      q: eskiDonustur(q, s, k, {
        bolumler: y.bolumler,
        kitap,
        ofset: y.kaynak.kitap.sayfaOfseti,
        katman: katman(k.id),
        belgeler
      }),
      k,
      sayfa: q.source.pages[0]
    })
  }
  const teorikSira = [
    ...sirala(temel, 'temel', bolumSirasi, kavramSirasi, (q) => katman(q.kavram)).map((q, i) => ({
      q: ybCevir(q, DALLAR.temel),
      anahtar: [bolumSirasi.get(q.bolum) ?? 0, kavramSirasi.get(q.kavram) ?? 0, 0, i]
    })),
    ...eskiSorular.map((x) => ({
      q: x.q,
      anahtar: [bolumSirasi.get(x.k.bolum) ?? 0, kavramSirasi.get(x.k.id) ?? 0, 1, x.sayfa]
    }))
  ].sort((p, r) => {
    for (let i = 0; i < p.anahtar.length; i++)
      if (p.anahtar[i] !== r.anahtar[i]) return p.anahtar[i]! - r.anahtar[i]!
    return p.q.id.localeCompare(r.q.id)
  })
  const teorik = teorikSira.map((x) => x.q)
  const klinik = sirala(vaka, 'vaka', bolumSirasi, kavramSirasi, (q) => katman(q.kavram)).map((q) =>
    ybCevir(q, DALLAR.vaka)
  )
  const sorular = [...teorik, ...klinik].map(kisaltmaSoru)
  const kimlik = new Set<string>()
  for (const q of sorular) {
    if (kimlik.has(q.id)) throw new Error(`${q.id}: soru kimliği iki kez`)
    kimlik.add(q.id)
  }
  const sayim = (dal: string, liste: Question[]): DalSayimi => {
    const say = new Map<string, number>()
    for (const q of liste) say.set(q.source.chapter!, (say.get(q.source.chapter!) ?? 0) + 1)
    return { dal, bolumler: [...say].map(([ad, soru]) => ({ ad, soru })), soru: liste.length }
  }
  const dallar = [sayim(DALLAR.temel, teorik), sayim(DALLAR.vaka, klinik)]
  const zincir = zincirler(vaka).length
  const aciklama =
    `${teorik.length} teorik soru (${dallar[0]!.bolumler.length} bölüm) ve ${zincir} klinik vaka ` +
    `(${klinik.length} halka). Teorik dal kavramı anlatır ve kısa bilgi sorusu sorar; Klinik Vaka ` +
    `dalı vizit sesinde zincirli vaka sorar. Bölümler ${y.kaynak.mufredat.ad} sistemlerinden ` +
    `kurulur; her soru kitabın sayfasına ya da güncel kılavuzun yerine birebir alıntıyla bağlıdır.`
  const p = paketYaz(y, m, sorular, aciklama, versiyon, secenek.kitapsiz ?? false)
  return {
    ...p,
    soru: sorular.length,
    dallar,
    atilan,
    kaynak: { pilotTemel: temel.length, pilotVaka: vaka.length, zincir, eski: eskiSorular.length }
  }
}

export function gorevYaz(y: Yapi, bolumId: string): string {
  const b = y.bolumler.find((x) => x.id === bolumId)
  if (!b) throw new Error(`bölüm yok: ${bolumId}`)
  const harita = kitapBolumHaritasi(y)
  const kb = [...harita].filter(([, v]) => v === bolumId).map(([k]) => k)
  const ofset = y.kaynak.kitap.sayfaOfseti
  const yt = new Map(y.yeterlikler.map((x) => [x.id, x]))
  const sorular = eskiYukle(y)
    .filter((q) => kb.includes(eskiKitapBolumu(q)))
    .map((q) => ({
      id: q.id,
      kitapBolumu: q.source.chapter,
      pdfSayfa: q.source.pages[0] + ofset,
      kok: q.stem.md,
      siklar: Object.fromEntries(q.choices.map((c) => [c.key, c.md])),
      dogru: q.correct,
      aciklamalar: q.distractors,
      cozum: q.solution.flatMap((x) => (x.type === 'text' ? [x.md] : [])),
      alinti: q.source.quote,
      cozumCumle: cumleSayisi(ilkMetin(q))
    }))
  const gorev = {
    bolum: { id: b.id, ad: b.ad, baslik: bolumBasligi(y.bolumler, b, DALLAR.temel) },
    yeterlikler: b.yeterlik.map((id) => ({ id, ad: yt.get(id)?.ad ?? '' })),
    kitapBolumleri: y.kitapBolumleri
      .filter((c) => kb.includes(c.chapter))
      .map((c) => ({ chapter: c.chapter, title: c.title, pdfPages: c.pdfPages })),
    defterKavramlari: defterYukle(y)
      .filter((k) => k.bolum === bolumId)
      .map((k) => ({ id: k.id, ad: k.ad, yeterlik: k.yeterlik, sayfalar: k.sayfalar })),
    sorular
  }
  const dosya = birlesmeYolu(y, 'gorev', `${bolumId}.json`)
  fs.mkdirSync(path.dirname(dosya), { recursive: true })
  fs.writeFileSync(dosya, JSON.stringify(gorev, null, 1))
  return dosya
}
