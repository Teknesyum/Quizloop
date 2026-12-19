import fs from 'node:fs'
import path from 'node:path'
import { parse } from 'yaml'
import { z } from 'zod'
import { MufredatSatiri, yeterlikler, type Yeterlik } from '../anestezi/yapi.ts'

export const KLASOR = 'sources/yogun-bakim'
export const TURLER = ['temel', 'vaka'] as const
export type Tur = (typeof TURLER)[number]

const Modul = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9-]{1,63}$/),
  tur: z.enum(TURLER),
  ad: z.string().min(1),
  surum: z.string().regex(/^\d+\.\d+\.\d+$/),
  oturum: z.number().int().min(5).max(200),
  etiketler: z.array(z.string()).default([])
})
export type Modul = z.infer<typeof Modul>

export const Birlesik = Modul.omit({ tur: true })
export type Birlesik = z.infer<typeof Birlesik>

export const DALLAR = { temel: 'Teorik', vaka: 'Klinik Vaka' } as const
export const DAL_AYRACI = ' › '

export const Kaynak = z.object({
  moduller: z.array(Modul).min(1),
  birlesik: Birlesik.optional(),
  kitap: z.object({
    baslik: z.string().min(1),
    dosya: z.string().min(1),
    pdf: z.string().min(1),
    kulliyat: z.string().min(1),
    bolumHaritasi: z.string().min(1),
    sayfaOfseti: z.number().int().nonnegative(),
    govde: z.tuple([z.number().int().positive(), z.number().int().positive()])
  }),
  mufredat: z.object({ klinik: z.string(), girisim: z.string(), ad: z.string() })
})
export type Kaynak = z.infer<typeof Kaynak>

export const Bolum = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  ad: z.string().min(1),
  yeterlik: z.array(z.string().regex(/^[kg]\d+$/)).min(1)
})
export type Bolum = z.infer<typeof Bolum>

export const HaritaSatiri = z.union([
  z.object({ kitap: z.array(z.number().int().positive()), kilavuz: z.array(z.string()) }).strict(),
  z.object({ yok: z.string().min(1) }).strict()
])
export type HaritaSatiri = z.infer<typeof HaritaSatiri>
export type Harita = Record<string, HaritaSatiri>

export type Katman = 1 | 2 | 3 | 4
export const KATMAN_ADI: Record<Katman, string> = { 1: 'TT', 2: 'ETT', 3: 'T', 4: 'Diğer' }

export function katmanOf(y: Yeterlik): Katman {
  if (y.id.startsWith('k')) {
    if (y.duzey.includes('TT')) return 1
    if (y.duzey.includes('ETT')) return 2
    if (y.duzey.includes('T')) return 3
    return 4
  }
  if (y.duzey.includes('4')) return 2
  if (y.duzey.includes('3')) return 3
  return 4
}

export function haritaVarMi(
  s: HaritaSatiri | undefined
): s is { kitap: number[]; kilavuz: string[] } {
  return !!s && 'kitap' in s
}

export function haritaDenetle(
  bolumler: Bolum[],
  ytler: Yeterlik[],
  harita: Harita,
  kitapBolumleri: number[],
  belgeler: string[]
): string[] {
  const hatalar: string[] = []
  const ids = new Set(ytler.map((y) => y.id))
  const gorulen = new Map<string, string>()
  const kimlik = new Set<string>()
  for (const b of bolumler) {
    if (kimlik.has(b.id)) hatalar.push(`${b.id}: bölüm kimliği iki kez`)
    kimlik.add(b.id)
    for (const id of b.yeterlik) {
      if (!ids.has(id)) hatalar.push(`${b.id}: ${id} müfredatta yok`)
      const eski = gorulen.get(id)
      if (eski) hatalar.push(`${id}: hem ${eski} hem ${b.id} bölümünde`)
      gorulen.set(id, b.id)
    }
  }
  for (const y of ytler) {
    if (!gorulen.has(y.id)) hatalar.push(`${y.id} (${y.ad}) hiçbir bölümde yok`)
    const s = harita[y.id]
    if (!s) {
      hatalar.push(`${y.id} (${y.ad}) haritada yok`)
      continue
    }
    if (!haritaVarMi(s)) continue
    if (!s.kitap.length && !s.kilavuz.length)
      hatalar.push(`${y.id}: ne kitap ne kılavuz; yok yazılmalı`)
    for (const n of s.kitap)
      if (!kitapBolumleri.includes(n)) hatalar.push(`${y.id}: kitap bölümü ${n} yok`)
    for (const k of s.kilavuz)
      if (!belgeler.includes(k)) hatalar.push(`${y.id}: kılavuz ${k} belgelerde yok`)
  }
  for (const id of Object.keys(harita))
    if (!ids.has(id)) hatalar.push(`haritada fazla satır: ${id}`)
  return hatalar
}

export function bolumBasligi(bolumler: Bolum[], b: Bolum, dal?: string): string {
  const sira = String(bolumler.indexOf(b) + 1).padStart(2, '0')
  return `${dal ? `${dal}${DAL_AYRACI}` : ''}${sira} ${b.ad}`
}

export interface KitapBolumu {
  chapter: number
  title?: string
  pdfPages: [number, number]
}

export interface Yapi {
  kok: string
  kaynak: Kaynak
  bolumler: Bolum[]
  yeterlikler: Yeterlik[]
  harita: Harita
  kitapBolumleri: KitapBolumu[]
}

function oku(dosya: string): unknown {
  const metin = fs.readFileSync(dosya, 'utf8')
  return dosya.endsWith('.json') ? JSON.parse(metin) : parse(metin)
}

export function yapiYukle(kok: string, klasor = KLASOR): Yapi {
  const dir = path.join(kok, klasor)
  const kaynak = Kaynak.parse(oku(path.join(dir, 'kaynak.yaml')))
  const bolumler = z.array(Bolum).parse(oku(path.join(dir, 'yeterlik.yaml')))
  const klinik = z.array(MufredatSatiri).parse(oku(path.join(kok, kaynak.mufredat.klinik)))
  const girisim = z.array(MufredatSatiri).parse(oku(path.join(kok, kaynak.mufredat.girisim)))
  const haritaYolu = path.join(dir, 'harita.yaml')
  const harita = fs.existsSync(haritaYolu)
    ? z.record(z.string(), HaritaSatiri).parse(oku(haritaYolu) ?? {})
    : {}
  const kb = oku(path.join(kok, kaynak.kitap.bolumHaritasi)) as { chapters: KitapBolumu[] }
  return {
    kok,
    kaynak,
    bolumler,
    yeterlikler: yeterlikler(klinik, girisim),
    harita,
    kitapBolumleri: kb.chapters
  }
}

export function yol(y: Pick<Yapi, 'kok'>, ...parca: string[]): string {
  return path.join(y.kok, KLASOR, ...parca)
}

export function modulAl(y: Yapi, tur: string | undefined): Modul {
  const m = y.kaynak.moduller.find((x) => x.tur === tur)
  if (!m) throw new Error(`--tur ${TURLER.join('|')} olmalı`)
  return m
}
