import fs from 'node:fs'
import { parse } from 'yaml'
import { z } from 'zod'
import { aralikMetni, type Parca } from '../antimikrobiyal/kulliyat.ts'
import { Kavram, sayfaIcinde } from '../anestezi/defter.ts'
import { alintiGecer, type Kitap } from '../anestezi/kitap.ts'
import { haritaVarMi, yol, type Bolum, type Harita, type KitapBolumu, type Yapi } from './yapi.ts'

const Yer = z.tuple([z.number().int().positive(), z.number().int().positive()])

export const KilavuzYeri = z.object({
  belge: z.string().min(1),
  yer: Yer,
  alinti: z.string().min(12),
  not: z.string().min(1).optional()
})
export type KilavuzYeri = z.infer<typeof KilavuzYeri>

export const YbKavram = Kavram.extend({
  sayfalar: z.array(Yer).default([]),
  kilavuz: z.array(KilavuzYeri).default([])
}).refine((k) => k.sayfalar.length > 0 || k.kilavuz.length > 0, {
  message: 'kavramın ne kitap sayfası ne kılavuz yeri var'
})
export type YbKavram = z.infer<typeof YbKavram>

export const ANLATIM_TAVANI = 9
export const ANLATIM_KARAKTER = 1800
export const SORU_HEDEFI = { cekirdek: 5, cevre: 3 } as const

export function defterCoz(metin: string): YbKavram[] {
  return z.array(YbKavram).parse(parse(metin) ?? [])
}

export function defterYukle(y: Pick<Yapi, 'kok'>): YbKavram[] {
  const dir = yol(y, 'kavram')
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((d) => d.endsWith('.yaml'))
    .sort()
    .flatMap((d) => defterCoz(fs.readFileSync(`${dir}/${d}`, 'utf8')))
}

export interface DefterBaglami {
  bolumler: Bolum[]
  govde: [number, number]
  kitap: Kitap
  harita: Harita
  kitapBolumleri: KitapBolumu[]
  kilavuz: (id: string) => Parca[] | null
}

type Blok = YbKavram['anlatim'][number]

const BASAMAK: Record<string, number> = { table: 4, formula: 4, hint: 5, image: 7, sayfa: 8 }

export function basamak(bloklar: readonly { type: string }[]): number[] {
  let ileri = false
  return bloklar.map((b) => {
    if (b.type === 'text') return ileri ? 6 : 1
    ileri = true
    return BASAMAK[b.type] ?? 8
  })
}

export function siraDenetle(bloklar: readonly { type: string }[]): string[] {
  const hata: string[] = []
  const s = basamak(bloklar)
  if (bloklar[0]?.type !== 'text') hata.push('anlatımın ilk bloğu text (öz) değil')
  if (s.filter((x) => x === 1).length > 3) hata.push('öz, nasıl işler, ne yapılır en çok üç text')
  if (s.filter((x) => x === 6).length > 1) hata.push('kısa örnek tek text')
  for (let i = 1; i < s.length; i++)
    if (s[i]! < s[i - 1]!) {
      hata.push(`blok sırası standarda uymuyor: ${bloklar.map((b) => b.type).join(', ')}`)
      break
    }
  return hata
}

export function anlatimUzunlugu(bloklar: readonly Blok[]): number {
  return bloklar.reduce(
    (t, b) =>
      t +
      (b.type === 'text' || b.type === 'hint'
        ? b.md.length
        : b.type === 'table'
          ? [...b.header, ...b.rows.flat()].join(' ').length
          : 0),
    0
  )
}

export function anlatimSayisi(k: YbKavram): number {
  return k.anlatim.length + k.kilavuz.filter((x) => x.not).length
}

export function defterDenetle(kavramlar: YbKavram[], c: DefterBaglami): string[] {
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
    else
      for (const y of k.yeterlik)
        if (!b.yeterlik.includes(y)) h(`${y} ${b.id} bölümünün yeterliği değil`)
    const izinliBolum = new Set<number>()
    const izinliBelge = new Set<string>()
    for (const y of k.yeterlik) {
      const s = c.harita[y]
      if (!haritaVarMi(s)) {
        h(`${y} haritada karşılıksız; bu yeterliğe kavram yazılmaz`)
        continue
      }
      for (const n of s.kitap) izinliBolum.add(n)
      for (const x of s.kilavuz) izinliBelge.add(x)
    }
    const izinliSayfa = c.kitapBolumleri
      .filter((x) => izinliBolum.has(x.chapter))
      .map((x) => x.pdfPages)
    for (const [a, z_] of k.sayfalar) {
      if (a > z_ || a < c.govde[0] || z_ > c.govde[1]) h(`sayfa aralığı geçersiz: ${a}-${z_}`)
      else if (!izinliSayfa.some(([p, r]) => a >= p && z_ <= r))
        h(`${a}-${z_} haritadaki kitap bölümlerinin dışında`)
    }
    for (const x of siraDenetle(k.anlatim)) h(x)
    if (anlatimUzunlugu(k.anlatim) > ANLATIM_KARAKTER)
      h(`anlatım ${anlatimUzunlugu(k.anlatim)} karakter; bir ekran en çok ${ANLATIM_KARAKTER}`)
    if (anlatimSayisi(k) > ANLATIM_TAVANI)
      h(`anlatım ${anlatimSayisi(k)} blok; kılavuz notlarıyla en çok ${ANLATIM_TAVANI}`)
    const sayfa = k.anlatim.filter((x) => x.type === 'sayfa')
    if (k.sayfalar.length && !sayfa.length) h('anlatımda sayfa bloğu yok')
    if (!k.sayfalar.length && sayfa.length) h('kitap sayfası olmayan kavramda sayfa bloğu var')
    for (const s of sayfa) {
      if (!sayfaIcinde(s.pdfSayfa, k.sayfalar))
        h(`sayfa bloğu ${s.pdfSayfa} kavramın sayfalarında değil`)
      const metin = `${c.kitap.get(s.pdfSayfa) ?? ''}\n${c.kitap.get(s.pdfSayfa + 1) ?? ''}`
      if (!alintiGecer(s.alinti, metin)) h(`sayfa ${s.pdfSayfa} alıntısı o sayfada yok`)
    }
    for (const x of k.anlatim) if (x.type === 'image') h('görsel bloğu bu hatta desteklenmiyor')
    for (const g of k.kilavuz) {
      if (!izinliBelge.has(g.belge)) h(`${g.belge} haritada bu kavramın yeterliklerine bağlı değil`)
      const p = c.kilavuz(g.belge)
      if (!p) {
        h(`${g.belge}: külliyat yok`)
        continue
      }
      const [a, z_] = g.yer
      if (a > z_ || z_ - a > 3) h(`${g.belge} yeri geçersiz ya da 4 parçadan uzun: ${a}-${z_}`)
      else if (!alintiGecer(g.alinti, aralikMetni(p, g.yer)))
        h(`${g.belge} ${a}-${z_} alıntısı orada yok`)
    }
  }
  for (const b of c.bolumler) {
    const bk = kavramlar.filter((k) => k.bolum === b.id)
    if (!bk.length) continue
    const kapsanan = new Set(bk.flatMap((k) => k.yeterlik))
    for (const y of b.yeterlik)
      if (haritaVarMi(c.harita[y]) && !kapsanan.has(y))
        hata.push(`${b.id}: ${y} yeterliğine kavram yok`)
  }
  return hata
}
