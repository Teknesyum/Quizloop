import fs from 'node:fs'
import { parse } from 'yaml'
import { z } from 'zod'
import { alintiGecer, type Kitap } from './kitap.ts'
import { yol, type Bolum, type Katman, type Yapi } from './yapi.ts'

export const YETERLIK_HEDEFI: Record<Katman, number> = { 1: 40, 2: 20, 3: 20, 4: 12 }

const Yer = z.tuple([z.number().int().positive(), z.number().int().positive()])
const Bbox = z.tuple([z.number(), z.number(), z.number(), z.number()])
export const Bolge = z.object({ pdfSayfa: z.number().int().positive(), bbox: Bbox })
export type Bolge = z.infer<typeof Bolge>

export const AnlatimBlogu = z.discriminatedUnion('type', [
  z.object({ type: z.literal('text'), md: z.string().min(1) }),
  z.object({ type: z.literal('hint'), md: z.string().min(1) }),
  z.object({
    type: z.literal('table'),
    header: z.array(z.string()).min(1),
    rows: z.array(z.array(z.string())).min(1),
    caption: z.string().optional()
  }),
  z.object({
    type: z.literal('sayfa'),
    pdfSayfa: z.number().int().positive(),
    alinti: z.string().min(12),
    isaretler: z.array(z.object({ bbox: Bbox })).optional()
  }),
  z.object({
    type: z.literal('image'),
    bolge: Bolge,
    caption: z.string().optional(),
    alt: z.string().min(1).max(400)
  })
])
export type AnlatimBlogu = z.infer<typeof AnlatimBlogu>

export const Kavram = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9-]{2,63}$/),
  ad: z.string().min(1),
  bolum: z.string().min(1),
  yeterlik: z.array(z.string().regex(/^[kg]\d+$/)).min(1),
  agirlik: z.enum(['cekirdek', 'cevre']),
  sayfalar: z.array(Yer).min(1),
  envanter: z.array(z.string().min(1)).min(1),
  anlatim: z.array(AnlatimBlogu).min(2)
})
export type Kavram = z.infer<typeof Kavram>

export function defterCoz(metin: string): Kavram[] {
  return z.array(Kavram).parse(parse(metin) ?? [])
}

export function defterYukle(y: Yapi): Kavram[] {
  const dir = yol(y, 'kavram')
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((d) => d.endsWith('.yaml'))
    .sort()
    .flatMap((d) => defterCoz(fs.readFileSync(`${dir}/${d}`, 'utf8')))
}

export function sayfaIcinde(p: number, sayfalar: [number, number][]): boolean {
  return sayfalar.some(([a, b]) => p >= a - 1 && p <= b + 1)
}

export function bolgeAnahtari(b: Bolge): string {
  return `${b.pdfSayfa}:${b.bbox.map((v) => Math.round(v)).join(',')}`
}

export interface DefterBaglami {
  bolumler: Bolum[]
  govde: [number, number]
  kitap: Kitap
  sekiller: Set<string> | null
}

export function defterDenetle(kavramlar: Kavram[], c: DefterBaglami): string[] {
  const hata: string[] = []
  const bolumMap = new Map(c.bolumler.map((b) => [b.id, b]))
  const kimlik = new Set<string>()
  for (const k of kavramlar) {
    const h = (s: string): void => {
      hata.push(`${k.id}: ${s}`)
    }
    if (kimlik.has(k.id)) h('kavram iki kez yazılmış')
    kimlik.add(k.id)
    const b = bolumMap.get(k.bolum)
    if (!b) h(`bölüm yok: ${k.bolum}`)
    else for (const y of k.yeterlik) if (!b.yeterlik.includes(y)) h(`${y} ${b.id} bölümünün yeterliği değil`)
    for (const [a, z_] of k.sayfalar)
      if (a > z_ || a < c.govde[0] || z_ > c.govde[1]) h(`sayfa aralığı geçersiz: ${a}-${z_}`)
    if (k.anlatim[0]?.type !== 'text') h('anlatımın ilk bloğu text değil')
    else if (k.anlatim[0].md.length > 420 || k.anlatim[0].md.includes('\n')) h('anlatımın ilk bloğu (öz) bir iki cümle olmalı, en çok 420 karakter')
    const metinSayisi = k.anlatim.filter((x) => x.type === 'text').length
    if (metinSayisi < 2) h('anlatımda öz dışında nasıl işler / ne yapılır text bloğu yok')
    const uzunluk = k.anlatim.reduce((t, x) => t + (x.type === 'text' || x.type === 'hint' ? x.md.length : x.type === 'table' ? x.rows.flat().join('').length : 0), 0)
    if (uzunluk > 2600) h(`anlatım bir ekranı geçiyor (${uzunluk} karakter)`)
    const sayfa = k.anlatim.filter((x) => x.type === 'sayfa')
    if (!sayfa.length) h('anlatımda sayfa bloğu yok')
    for (const s of sayfa) {
      if (!sayfaIcinde(s.pdfSayfa, k.sayfalar)) h(`sayfa bloğu ${s.pdfSayfa} kavramın sayfalarında değil`)
      const metin = `${c.kitap.get(s.pdfSayfa) ?? ''}\n${c.kitap.get(s.pdfSayfa + 1) ?? ''}`
      if (!alintiGecer(s.alinti, metin)) h(`sayfa ${s.pdfSayfa} alıntısı o sayfada yok`)
    }
    for (const x of k.anlatim)
      if (x.type === 'image' && c.sekiller && !c.sekiller.has(bolgeAnahtari(x.bolge)))
        h(`görsel bölgesi şekil listesinde yok: ${bolgeAnahtari(x.bolge)}`)
  }
  for (const b of c.bolumler) {
    const bk = kavramlar.filter((k) => k.bolum === b.id)
    if (!bk.length) continue
    const kapsanan = new Set(bk.flatMap((k) => k.yeterlik))
    for (const y of b.yeterlik) if (!kapsanan.has(y)) hata.push(`${b.id}: ${y} yeterliğine kavram yok`)
  }
  return hata
}

export function bolumHedefi(b: Bolum): number {
  return b.yeterlik.length * YETERLIK_HEDEFI[b.katman]
}

export function kavramHedefleri(b: Bolum, kavramlar: Kavram[]): Map<string, number> {
  const bk = kavramlar.filter((k) => k.bolum === b.id)
  const pay = (k: Kavram): number => (k.agirlik === 'cekirdek' ? 2 : 1)
  const toplam = bk.reduce((s, k) => s + pay(k), 0)
  const hedef = bolumHedefi(b)
  return new Map(bk.map((k) => [k.id, Math.max(3, Math.round((hedef * pay(k)) / (toplam || 1)))]))
}
