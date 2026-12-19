import { z } from 'zod'
import { fold } from '../../../../src/shared/text.ts'
import { eskiMi, type Belge } from './belge.ts'
import type { Kavram } from './defter.ts'
import { alintiGecer, aralikMetni, type Parca } from './kulliyat.ts'

const Anahtar = z.enum(['A', 'B', 'C', 'D', 'E'])
const Yer = z.tuple([z.number().int().positive(), z.number().int().positive()])

const Blok = z.discriminatedUnion('type', [
  z.object({ type: z.literal('text'), md: z.string().min(1) }),
  z.object({ type: z.literal('hint'), md: z.string().min(1) }),
  z.object({
    type: z.literal('table'),
    header: z.array(z.string()).min(1),
    rows: z.array(z.array(z.string())).min(1),
    caption: z.string().optional()
  })
])

const Kaynak = z.object({
  belge: z.string().min(1),
  yer: Yer,
  alintilar: z.array(z.string().min(12)).min(1).max(3)
})

export const HamSoru = z.object({
  id: z.string().min(1),
  kavram: z.string().min(1),
  bolum: z.string().min(1),
  basamak: z.number().int().min(1).max(5),
  tur: z.string().min(1),
  kok: z.string().min(1),
  tablo: z
    .object({
      header: z.array(z.string()).min(1),
      rows: z.array(z.array(z.string())).min(1),
      caption: z.string().optional()
    })
    .optional(),
  siklar: z.array(z.object({ anahtar: Anahtar, metin: z.string().min(1) })).length(5),
  dogru: Anahtar,
  celdirici: z.partialRecord(
    Anahtar,
    z.object({ neden: z.string().min(1), alinti: z.string().min(1) })
  ),
  cozum: z.array(Blok).min(1),
  kaynak: Kaynak,
  ikinciKaynak: Kaynak.optional(),
  zorluk: z.enum(['kolay', 'orta', 'zor']),
  etiketler: z.array(z.string()).default([])
})
export type HamSoru = z.infer<typeof HamSoru>

export interface Bulgu {
  id: string
  kod: string
  agir: boolean
  ileti: string
}

export const DOZ_TAVANI = 0.05
export const AYNI = 'aynı'
const CAPRAZ = ['doz', 'sure', 'gebelik', 'cocuk']
const OLUMSUZ =
  /(?<!\p{L})(değildir|yanlıştır|beklenmez|hariç|dışındadır|olamaz|kullanılmaz|içermez|yer almaz)\s*[?:.]?\s*$/iu
const TOPLU = /^(hepsi|hiçbiri|yukarıdakilerin (hepsi|hiçbiri)|tümü|hiç biri)\b/i
const SAYI = /(?<![\p{L}\d.,]|(?<!\d\s?)-)\d+(?:[.,]\d+)*(?![\p{L}\d]|[.,]\d)/gu
const BIRIMLI =
  /(?<![\p{L}\d.,])\d+(?:[.,]\d+)*(?=\s?(?:%|(?:mg|g|mcg|µg|μg|ml|l|kg|saat|gün|hafta|ay|dk|iu|ü)\b))/giu

export function sayilar(metin: string): string[] {
  const duz = metin.replace(/[‐-―−]/g, '-')
  const bulunan = [...duz.matchAll(SAYI), ...duz.matchAll(BIRIMLI)].map((m) =>
    m[0].replace(/(?<=[1-9]\d{0,2})\.(?=\d{3}\b)/g, '').replace(',', '.')
  )
  return [...new Set(bulunan)]
}

export function sayiGecer(sayi: string, kaynak: Set<string>): boolean {
  return kaynak.has(sayi) || kaynak.has(String(Number(sayi)))
}

function kelimeler(s: string): Set<string> {
  return new Set(
    fold(s)
      .replace(/[^\p{L}\p{N} ]/gu, ' ')
      .split(' ')
      .filter((k) => k.length >= 6)
  )
}

export function yazimKurallari(q: Pick<HamSoru, 'id' | 'kok' | 'siklar' | 'dogru'>): Bulgu[] {
  const b: Bulgu[] = []
  const ekle = (kod: string, agir: boolean, ileti: string): void => {
    b.push({ id: q.id, kod, agir, ileti })
  }
  if (OLUMSUZ.test(q.kok.trim())) ekle('olumsuz-kok', true, 'kök olumsuz soruyor')
  for (const s of q.siklar)
    if (TOPLU.test(s.metin.trim())) ekle('toplu-sik', true, `${s.anahtar}: "hepsi/hiçbiri" şıkkı`)
  const anahtarlar = q.siklar.map((s) => s.anahtar)
  if (new Set(anahtarlar).size !== anahtarlar.length) ekle('sik-anahtar', true, 'anahtar tekrarı')
  const dogru = q.siklar.find((s) => s.anahtar === q.dogru)
  if (!dogru) {
    ekle('dogru-yok', true, `doğru şık ${q.dogru} şıklarda yok`)
    return b
  }
  const digerleri = q.siklar.filter((s) => s.anahtar !== q.dogru)
  if (digerleri.some((s) => fold(s.metin) === fold(dogru.metin)))
    ekle('sik-tekrar', true, 'doğru şık metni başka şıkta tekrar ediyor')
  const enUzun = Math.max(...digerleri.map((s) => s.metin.length))
  if (dogru.metin.length > enUzun * 1.3 && dogru.metin.length - enUzun > 12)
    ekle('uzun-dogru', false, 'doğru şık belirgin biçimde en uzun')
  const kokKelime = kelimeler(q.kok)
  const yanlisKelime = new Set(digerleri.flatMap((s) => [...kelimeler(s.metin)]))
  const ipucu = [...kelimeler(dogru.metin)].filter((k) => kokKelime.has(k) && !yanlisKelime.has(k))
  if (ipucu.length)
    ekle('kelime-ipucu', false, `kökle yalnız doğru şıkta ortak: ${ipucu.join(', ')}`)
  return b
}

export interface Baglam {
  belgeler: Map<string, Belge>
  kavramlar: Map<string, Kavram>
  kulliyat: (belge: string) => Parca[]
  buYil: number
}

function kaynakDenetle(q: HamSoru, k: HamSoru['kaynak'], c: Baglam, on: string): Bulgu[] {
  const b: Bulgu[] = []
  const belge = c.belgeler.get(k.belge)
  if (!belge || belge.durum !== 'acik') {
    b.push({ id: q.id, kod: `${on}belge`, agir: true, ileti: `belge listede yok: ${k.belge}` })
    return b
  }
  const metin = aralikMetni(c.kulliyat(k.belge), k.yer)
  k.alintilar.forEach((a, i) => {
    if (!alintiGecer(a, metin))
      b.push({
        id: q.id,
        kod: `${on}alinti`,
        agir: true,
        ileti: `alıntı ${i + 1} ${k.belge} ${k.yer.join('-')} içinde yok`
      })
  })
  return b
}

export function soruDenetle(q: HamSoru, c: Baglam): Bulgu[] {
  const b: Bulgu[] = [...yazimKurallari(q), ...kaynakDenetle(q, q.kaynak, c, '')]
  const ekle = (kod: string, agir: boolean, ileti: string): void => {
    b.push({ id: q.id, kod, agir, ileti })
  }
  const kavram = c.kavramlar.get(q.kavram)
  if (!kavram) ekle('kavram-yok', true, `kavram defterde yok: ${q.kavram}`)
  else {
    if (kavram.bolum !== q.bolum && q.basamak !== 5)
      ekle(
        'ev-bolum',
        true,
        `${q.kavram} kavramının evi ${kavram.bolum}, soru ${q.bolum} bölümünde`
      )
    const izinli = kavram.belgeler.find((x) => x.id === q.kaynak.belge)
    if (!izinli) ekle('belge-defter', true, `${q.kaynak.belge} bu kavramın belgesi değil`)
    else if (!izinli.basamaklar.includes(q.basamak))
      ekle('basamak-belge', false, `${q.kaynak.belge} basamak ${q.basamak} için yazılmamış`)
  }
  const belge = c.belgeler.get(q.kaynak.belge)
  if (belge && eskiMi(belge, c.buYil) && !q.kok.includes(String(belge.yil)))
    ekle('eski-rehber', true, `${belge.id} ${belge.yil} tarihli; kökte yıl yok`)
  const celiski = q.tur === 'celiski'
  if (celiski && !q.ikinciKaynak) ekle('celiski-tek', true, 'çelişki sorusu iki belge ister')
  if (!celiski && q.ikinciKaynak && !q.etiketler.some((e) => CAPRAZ.includes(e)))
    ekle('iki-belge', true, 'iki belge yalnız çelişki türünde ya da çapraz doğrulamada')
  if (q.ikinciKaynak) {
    if (q.ikinciKaynak.belge === q.kaynak.belge)
      ekle('ikinci-ayni', true, 'ikinci kaynak aynı belge')
    b.push(...kaynakDenetle(q, q.ikinciKaynak, c, 'ikinci-'))
  }
  if (q.etiketler.some((e) => CAPRAZ.includes(e)) && !q.ikinciKaynak)
    ekle('capraz-yok', true, 'doz, süre, gebelik ya da çocuk etiketli soru ikinci belge ister')

  const alintiMetni = [...q.kaynak.alintilar, ...(q.ikinciKaynak?.alintilar ?? [])].join(' ')
  const alintiSayi = new Set(sayilar(alintiMetni))
  const dogru = q.siklar.find((s) => s.anahtar === q.dogru)
  for (const n of sayilar(dogru?.metin ?? ''))
    if (!sayiGecer(n, alintiSayi)) ekle('sayi-sik', true, `doğru şıktaki ${n} alıntıda yok`)
  if (belge?.durum === 'acik') {
    const aralik = new Set(
      sayilar(
        aralikMetni(c.kulliyat(q.kaynak.belge), q.kaynak.yer) +
          ' ' +
          (q.ikinciKaynak && c.belgeler.get(q.ikinciKaynak.belge)?.durum === 'acik'
            ? aralikMetni(c.kulliyat(q.ikinciKaynak.belge), q.ikinciKaynak.yer)
            : '')
      )
    )
    const cozumMetni = q.cozum
      .map((x) => (x.type === 'table' ? [...x.header, ...x.rows.flat()].join(' ; ') : x.md))
      .join(' ; ')
    const kokSayi = new Set(sayilar(q.kok + ' ' + (q.tablo ? q.tablo.rows.flat().join(' ; ') : '')))
    for (const n of sayilar(cozumMetni))
      if (!sayiGecer(n, aralik) && !sayiGecer(n, kokSayi))
        ekle('sayi-cozum', true, `çözümdeki ${n} kaynak aralığında yok`)
  }

  for (const s of q.siklar) {
    if (s.anahtar === q.dogru) continue
    const d = q.celdirici[s.anahtar]
    if (!d) {
      ekle('celdirici-yok', true, `${s.anahtar} şıkkının açıklaması yok`)
      continue
    }
    if (fold(d.alinti) === AYNI) continue
    const yerler = [q.kaynak, ...(q.ikinciKaynak ? [q.ikinciKaynak] : [])]
    const bulundu = yerler.some(
      (k) =>
        c.belgeler.get(k.belge)?.durum === 'acik' &&
        alintiGecer(d.alinti, aralikMetni(c.kulliyat(k.belge), k.yer))
    )
    if (!bulundu) ekle('celdirici-alinti', true, `${s.anahtar} şıkkının alıntısı kaynakta yok`)
  }
  if (q.celdirici[q.dogru])
    ekle('celdirici-dogru', true, 'doğru şıkka çeldirici açıklaması yazılmış')
  return b
}

export function dozBulgusu(sorular: HamSoru[]): Bulgu[] {
  const doz = sorular.filter((q) => q.etiketler.includes('doz')).length
  return sorular.length >= 40 && doz / sorular.length > DOZ_TAVANI
    ? [
        {
          id: '*',
          kod: 'doz-tavani',
          agir: true,
          ileti: `doz etiketli ${doz}/${sorular.length}; tavan %${DOZ_TAVANI * 100}`
        }
      ]
    : []
}

export function dozTanimi(q: Pick<HamSoru, 'siklar'>): boolean {
  const yalnizSayi = (s: string): string => fold(s).replace(/\d+(?:[.,]\d+)*/g, '#')
  const kalip = new Set(q.siklar.map((s) => yalnizSayi(s.metin)))
  return kalip.size === 1 && q.siklar.every((s) => /\d/.test(s.metin))
}

export function dozEtiketBulgusu(q: HamSoru): Bulgu[] {
  return dozTanimi(q) && !q.etiketler.includes('doz') && !q.etiketler.includes('sure')
    ? [{ id: q.id, kod: 'doz-etiketsiz', agir: true, ileti: 'şıklar yalnız sayıyla ayrılıyor' }]
    : []
}

export interface CeliskiGrubu {
  kavram: string
  etiket: string
  sorular: { id: string; kok: string; dogru: string; belge: string }[]
}

export function celiskiGruplari(sorular: HamSoru[]): CeliskiGrubu[] {
  const gruplar = new Map<string, CeliskiGrubu>()
  for (const q of sorular)
    for (const etiket of ['sure', 'etkilesim'])
      if (q.etiketler.includes(etiket)) {
        const anahtar = `${q.kavram}|${etiket}`
        const g = gruplar.get(anahtar) ?? { kavram: q.kavram, etiket, sorular: [] }
        g.sorular.push({
          id: q.id,
          kok: q.kok,
          dogru: q.siklar.find((s) => s.anahtar === q.dogru)?.metin ?? '',
          belge: q.kaynak.belge
        })
        gruplar.set(anahtar, g)
      }
  return [...gruplar.values()].filter((g) => g.sorular.length >= 2)
}

export interface CikarimGirdisi {
  id: string
  alintilar: string[]
  kok: string
  tablo?: HamSoru['tablo']
  siklar: HamSoru['siklar']
}

export function cikarimGirdisi(q: HamSoru): CikarimGirdisi {
  const etiketli = (k: HamSoru['kaynak']): string[] =>
    q.tur === 'celiski' ? k.alintilar.map((a) => `[${k.belge}] ${a}`) : k.alintilar
  return {
    id: q.id,
    alintilar: [...etiketli(q.kaynak), ...(q.ikinciKaynak ? etiketli(q.ikinciKaynak) : [])],
    kok: q.kok,
    ...(q.tablo ? { tablo: q.tablo } : {}),
    siklar: q.siklar
  }
}

export function korGirdisi(q: HamSoru): Omit<CikarimGirdisi, 'alintilar'> {
  return { id: q.id, kok: q.kok, ...(q.tablo ? { tablo: q.tablo } : {}), siklar: q.siklar }
}

export const CikarimCiktisi = z.object({
  id: z.string(),
  dogru: Anahtar.nullable(),
  karar: z.enum(['cikiyor', 'cikmiyor', 'yetersiz']),
  dislanamayan: z.array(Anahtar).default([])
})
export const KorCiktisi = z.object({ id: z.string(), cevap: Anahtar.nullable() })
export const HakemKarari = z.object({
  id: z.string(),
  karar: z.enum(['saglam', 'duzeltildi', 'silindi']),
  anahtarYanlisti: z.boolean().default(false),
  neden: z.string().default('')
})

export function ajanBulgulari(
  sorular: Pick<HamSoru, 'id' | 'dogru'>[],
  kor: z.infer<typeof KorCiktisi>[],
  cikarim: z.infer<typeof CikarimCiktisi>[]
): Bulgu[] {
  const b: Bulgu[] = []
  const korMap = new Map(kor.map((k) => [k.id, k]))
  const cikMap = new Map(cikarim.map((k) => [k.id, k]))
  for (const q of sorular) {
    const k = korMap.get(q.id)
    if (!k) b.push({ id: q.id, kod: 'kor-yok', agir: true, ileti: 'kör çözüm çıktısı yok' })
    else if (k.cevap !== q.dogru)
      b.push({
        id: q.id,
        kod: 'kor',
        agir: true,
        ileti: `kör çözücü ${k.cevap ?? 'kararsız'}, anahtar ${q.dogru}`
      })
    const c = cikMap.get(q.id)
    if (!c) b.push({ id: q.id, kod: 'cikarim-yok', agir: true, ileti: 'çıkarım çıktısı yok' })
    else {
      if (c.karar !== 'cikiyor' || c.dogru !== q.dogru)
        b.push({
          id: q.id,
          kod: 'cikarim',
          agir: true,
          ileti: `alıntıdan ${c.karar}, bulunan ${c.dogru ?? '-'}, anahtar ${q.dogru}`
        })
      const kalan = c.dislanamayan.filter((a) => a !== q.dogru)
      if (kalan.length)
        b.push({
          id: q.id,
          kod: 'celdirici-dislanamadi',
          agir: false,
          ileti: `alıntı şu şıkları dışlamıyor: ${kalan.join(', ')}`
        })
    }
  }
  return b
}
