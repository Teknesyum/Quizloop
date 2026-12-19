import fs from 'node:fs'
import path from 'node:path'
import { parse } from 'yaml'
import { z } from 'zod'

export const KLASOR = 'sources/anestezi-bitirme'

export const Kaynak = z.object({
  modul: z.object({
    id: z.string().regex(/^[a-z0-9][a-z0-9-]{1,63}$/),
    ad: z.string().min(1),
    surum: z.string().regex(/^\d+\.\d+\.\d+$/),
    etiketler: z.array(z.string()).default([]),
    oturum: z.number().int().min(5).max(200).optional()
  }),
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

export const Katman = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)])
export type Katman = z.infer<typeof Katman>

export const KATMAN_ADI: Record<Katman, string> = {
  1: 'TT',
  2: 'Girişim 4',
  3: 'T',
  4: 'Girişim 3'
}

export const Bolum = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  ad: z.string().min(1),
  katman: Katman,
  yeterlik: z.array(z.string().regex(/^[kg]\d+$/)).min(1)
})
export type Bolum = z.infer<typeof Bolum>

export const MufredatSatiri = z.object({
  ad: z.string(),
  duzey: z.union([z.array(z.string()), z.number(), z.string()]),
  alan: z.string().optional(),
  kidem: z.number().nullable().optional()
})
export type MufredatSatiri = z.infer<typeof MufredatSatiri>

export interface Yeterlik {
  id: string
  ad: string
  duzey: string[]
  kidem: number | null
}

export function yeterlikler(klinik: MufredatSatiri[], girisim: MufredatSatiri[]): Yeterlik[] {
  const donustur = (on: string, x: MufredatSatiri, i: number): Yeterlik => ({
    id: `${on}${i}`,
    ad: x.ad,
    duzey: Array.isArray(x.duzey) ? x.duzey : [String(x.duzey)],
    kidem: x.kidem ?? null
  })
  return [
    ...klinik.map((x, i) => donustur('k', x, i)),
    ...girisim.map((x, i) => donustur('g', x, i))
  ]
}

export function katmanOf(y: Yeterlik): Katman | null {
  if (y.id.startsWith('k')) {
    if (y.duzey.includes('TT')) return 1
    if (y.duzey.includes('T')) return 3
    return null
  }
  if (y.duzey.includes('4')) return 2
  if (y.duzey.includes('3')) return 4
  return null
}

export function haritaDenetle(bolumler: Bolum[], ytler: Yeterlik[]): string[] {
  const hatalar: string[] = []
  const harita = new Map(ytler.map((y) => [y.id, y]))
  const gorulen = new Map<string, string>()
  const kimlik = new Set<string>()
  let onceki = 0
  for (const b of bolumler) {
    if (kimlik.has(b.id)) hatalar.push(`${b.id}: bölüm kimliği iki kez`)
    kimlik.add(b.id)
    if (b.katman < onceki) hatalar.push(`${b.id}: katman sırası bozuk (${b.katman} < ${onceki})`)
    onceki = b.katman
    for (const id of b.yeterlik) {
      const y = harita.get(id)
      if (!y) {
        hatalar.push(`${b.id}: ${id} müfredatta yok`)
        continue
      }
      const k = katmanOf(y)
      if (k !== b.katman) hatalar.push(`${b.id}: ${id} (${y.ad}) katman ${k ?? '-'}, bölüm ${b.katman}`)
      const eski = gorulen.get(id)
      if (eski) hatalar.push(`${id}: hem ${eski} hem ${b.id} bölümünde`)
      gorulen.set(id, b.id)
    }
  }
  for (const y of ytler)
    if (katmanOf(y) !== null && !gorulen.has(y.id))
      hatalar.push(`${y.id} (${y.ad}) hiçbir bölümde yok`)
  return hatalar
}

export function bolumBasligi(bolumler: Bolum[], b: Bolum): string {
  const sira = String(bolumler.indexOf(b) + 1).padStart(2, '0')
  return `${sira} ${b.ad}`
}

export interface Yapi {
  kok: string
  kaynak: Kaynak
  bolumler: Bolum[]
  yeterlikler: Yeterlik[]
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
  return { kok, kaynak, bolumler, yeterlikler: yeterlikler(klinik, girisim) }
}

export function yol(y: Yapi, ...parca: string[]): string {
  return path.join(y.kok, KLASOR, ...parca)
}
