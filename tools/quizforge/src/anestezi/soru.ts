import { z } from 'zod'
import { fold } from '../../../../src/shared/text.ts'
import {
  AYNI,
  CikarimCiktisi,
  KorCiktisi,
  ajanBulgulari,
  dozTanimi,
  sayiGecer,
  sayilar,
  yazimKurallari,
  type Bulgu
} from '../antimikrobiyal/denetim.ts'
import { Bolge, bolgeAnahtari, sayfaIcinde, type Kavram } from './defter.ts'
import { alintiGecer, aralik, type Kitap } from './kitap.ts'

const Anahtar = z.enum(['A', 'B', 'C', 'D', 'E'])
const Yer = z.tuple([z.number().int().positive(), z.number().int().positive()])
const Tablo = z.object({
  header: z.array(z.string()).min(1),
  rows: z.array(z.array(z.string())).min(1),
  caption: z.string().optional()
})
const CozumBlogu = z.discriminatedUnion('type', [
  z.object({ type: z.literal('text'), md: z.string().min(1) }),
  z.object({ type: z.literal('hint'), md: z.string().min(1) }),
  Tablo.extend({ type: z.literal('table') })
])

export const TURLER = ['coktan-secmeli', 'acik-uclu', 'sekil'] as const
export const BASAMAK_ADI: Record<number, string> = {
  1: 'tanı',
  2: 'karar',
  3: 'komplikasyon',
  4: 'gerekçe',
  5: 'zor olgu'
}

export const HamSoru = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9-]{2,80}$/),
  kavram: z.string().min(1),
  bolum: z.string().min(1),
  basamak: z.number().int().min(1).max(5),
  tur: z.enum(TURLER),
  kok: z.string().min(1),
  tablo: Tablo.optional(),
  gorsel: Bolge.extend({ alt: z.string().min(1).max(400) }).optional(),
  siklar: z.array(z.object({ anahtar: Anahtar, metin: z.string().min(1) })).default([]),
  dogru: Anahtar.optional(),
  celdirici: z
    .partialRecord(Anahtar, z.object({ neden: z.string().min(1), alinti: z.string().min(1) }))
    .default({}),
  beklenen: z.string().min(1).optional(),
  cozum: z.array(CozumBlogu).min(1),
  kaynak: z.object({ yer: Yer, alintilar: z.array(z.string().min(12)).min(1).max(3) }),
  zorluk: z.enum(['kolay', 'orta', 'zor']),
  etiketler: z.array(z.string()).default([]),
  hoca: z.string().min(1).optional(),
  ogrenim: z.string().min(8).optional(),
  vurgu: z.array(z.string().min(1)).max(3).default([]),
  devam: z.string().min(1).optional(),
  eski: z.string().min(1).optional()
})
export type HamSoru = z.infer<typeof HamSoru>

export const ACIK_ESIGI = 0.2
export const SEKIL_ESIGI = 0.1

export interface SoruBaglami {
  kavramlar: Map<string, Kavram>
  kitap: Kitap
  govde: [number, number]
  sekiller: Set<string> | null
  hocalar?: string[]
}

const BASLIK = /^\*\*\d{1,3}[KE]-[^*\n]+\*\*\n/
const ELE_VERIR = /doğru (cevap|şık|yanıt)|doğrusu/i

export function cevapMetni(q: HamSoru): string {
  return q.tur === 'acik-uclu' ? (q.beklenen ?? '') : (q.siklar.find((s) => s.anahtar === q.dogru)?.metin ?? '')
}

export function ogrenimBulgulari(sorular: HamSoru[]): Bulgu[] {
  const b: Bulgu[] = []
  const gorulen = new Map<string, string>()
  const eskiler = new Map<string, string>()
  for (const q of sorular) {
    if (q.eski) {
      const sahip = eskiler.get(q.eski)
      if (sahip) b.push({ id: q.id, kod: 'eski-cift', agir: true, ileti: `${q.eski} kimliği ${sahip} halkasında da var` })
      else eskiler.set(q.eski, q.id)
    }
    if (!q.ogrenim) continue
    const k = fold(q.ogrenim).replace(/[.,;:!?]/g, '')
    const once = gorulen.get(k)
    if (once) b.push({ id: q.id, kod: 'ogrenim-tekrar', agir: true, ileti: `aynı öğrenim ${once} halkasında da var` })
    else gorulen.set(k, q.id)
  }
  return b
}

export function zincirBulgulari(sorular: HamSoru[]): Bulgu[] {
  const b: Bulgu[] = []
  const map = new Map(sorular.map((q) => [q.id, q]))
  const giris = new Map<string, string>()
  for (const q of sorular) {
    if (!q.devam) continue
    const h = map.get(q.devam)
    if (!h) b.push({ id: q.id, kod: 'devam-yok', agir: true, ileti: `devam ${q.devam} yok` })
    else if (h.id === q.id) b.push({ id: q.id, kod: 'devam-kendi', agir: true, ileti: 'devam kendini gösteriyor' })
    else if (h.kavram !== q.kavram) b.push({ id: q.id, kod: 'devam-kavram', agir: true, ileti: `devam başka kavramda: ${h.kavram}` })
    const once = giris.get(q.devam)
    if (once) b.push({ id: q.devam, kod: 'devam-cift', agir: true, ileti: `iki halka buna bağlanıyor: ${once}, ${q.id}` })
    giris.set(q.devam, q.id)
  }
  for (const q of sorular) {
    const yol = new Set<string>()
    let x: HamSoru | undefined = q
    while (x?.devam && !yol.has(x.id)) {
      yol.add(x.id)
      x = map.get(x.devam)
    }
    if (x && yol.has(x.id)) b.push({ id: q.id, kod: 'devam-dongu', agir: true, ileti: 'zincir döngü kuruyor' })
    else if (!giris.has(q.id) && yol.size + 1 > 6)
      b.push({ id: q.id, kod: 'zincir-uzun', agir: false, ileti: `zincir ${yol.size + 1} halka; en çok 6` })
  }
  return b
}

export function oncekiHalkalar(sorular: HamSoru[]): Map<string, { kok: string; cevap: string }[]> {
  const geri = new Map<string, HamSoru>()
  for (const q of sorular) if (q.devam) geri.set(q.devam, q)
  const out = new Map<string, { kok: string; cevap: string }[]>()
  for (const q of sorular) {
    const zincir: { kok: string; cevap: string }[] = []
    const gorulen = new Set([q.id])
    let p = geri.get(q.id)
    while (p && !gorulen.has(p.id)) {
      gorulen.add(p.id)
      zincir.unshift({ kok: p.kok, cevap: cevapMetni(p) })
      p = geri.get(p.id)
    }
    if (zincir.length) out.set(q.id, zincir)
  }
  return out
}

function cozumMetni(q: HamSoru): string {
  return q.cozum
    .map((x) => (x.type === 'table' ? [...x.header, ...x.rows.flat()].join(' ; ') : x.md))
    .join(' ; ')
}

export function soruDenetle(q: HamSoru, c: SoruBaglami): Bulgu[] {
  const b: Bulgu[] = []
  const ekle = (kod: string, agir: boolean, ileti: string): void => {
    b.push({ id: q.id, kod, agir, ileti })
  }
  const secmeli = q.tur !== 'acik-uclu'
  if (c.hocalar) {
    if (!q.hoca) ekle('hoca-yok', true, 'soruyu soran hoca yok')
    else if (!c.hocalar.includes(q.hoca)) ekle('hoca-bilinmiyor', true, `hoca jüride yok: ${q.hoca}`)
    else if (!q.kok.includes(`**${q.hoca} Hoca:**`)) ekle('hoca-ses', true, `kökte "**${q.hoca} Hoca:**" yok`)
    if (!q.ogrenim) ekle('ogrenim-yok', true, 'halkanın öğrettiği bilgi (ogrenim) yazılmamış')
  }
  if (/yaşında/i.test(q.kok)) ekle('yas-yazili', true, 'yaş yazıyla; başlık "**55K-Tanı**" biçiminde olmalı')
  if (/^\*\*\d/.test(q.kok) && !BASLIK.test(q.kok))
    ekle('vaka-baslik', true, 'vaka başlığı "**55K-Tanı**" satırı ve ardından satır sonu olmalı')
  for (const v of q.vurgu) if (!q.kok.includes(v)) ekle('vurgu-yok', true, `vurgu kökte yok: ${v}`)
  const kavram = c.kavramlar.get(q.kavram)
  if (!kavram) ekle('kavram-yok', true, `kavram defterde yok: ${q.kavram}`)
  else if (kavram.bolum !== q.bolum) ekle('ev-bolum', true, `${q.kavram} ${kavram.bolum} bölümünün kavramı`)
  const [a, z_] = q.kaynak.yer
  if (a > z_ || z_ - a > 3 || a < c.govde[0] || z_ > c.govde[1])
    ekle('yer', true, `sayfa aralığı geçersiz ya da 4 sayfadan uzun: ${a}-${z_}`)
  else if (kavram && !kavram.sayfalar.some(([x, y]) => a <= y + 1 && z_ >= x - 1))
    ekle('yer-kavram', false, `${a}-${z_} kavramın sayfalarının dışında`)
  const metin = aralik(c.kitap, q.kaynak.yer)
  q.kaynak.alintilar.forEach((x, i) => {
    if (!alintiGecer(x, metin)) ekle('alinti', true, `alıntı ${i + 1} ${a}-${z_} içinde yok`)
  })
  const alintiSayi = new Set(sayilar(q.kaynak.alintilar.join(' ')))
  const aralikSayi = new Set(sayilar(metin))
  const kokSayi = new Set(sayilar(q.kok + ' ' + (q.tablo ? q.tablo.rows.flat().join(' ; ') : '')))
  for (const n of sayilar(cozumMetni(q)))
    if (!sayiGecer(n, aralikSayi) && !sayiGecer(n, kokSayi))
      ekle('sayi-cozum', true, `çözümdeki ${n} kaynak aralığında yok`)

  if (!secmeli) {
    if (q.siklar.length) ekle('acik-sik', true, 'açık uçlu soru şık taşıyor')
    if (!q.beklenen) ekle('beklenen-yok', true, 'açık uçlu soruda beklenen cevap yok')
    else
      for (const n of sayilar(q.beklenen))
        if (!sayiGecer(n, alintiSayi)) ekle('sayi-beklenen', true, `beklenen cevaptaki ${n} alıntıda yok`)
    if (q.dogru) ekle('acik-dogru', true, 'açık uçlu soruda doğru şık var')
    return b
  }
  if (q.siklar.length !== 5) ekle('sik-sayisi', true, `${q.siklar.length} şık; 5 olmalı`)
  if (!q.dogru) {
    ekle('dogru-yok', true, 'doğru şık yok')
    return b
  }
  b.push(...yazimKurallari({ id: q.id, kok: q.kok, siklar: q.siklar, dogru: q.dogru }))
  const dogru = q.siklar.find((s) => s.anahtar === q.dogru)
  for (const n of sayilar(dogru?.metin ?? ''))
    if (!sayiGecer(n, alintiSayi)) ekle('sayi-sik', true, `doğru şıktaki ${n} alıntıda yok`)
  if (dozTanimi(q)) ekle('doz-sik', false, 'şıklar yalnız sayıyla ayrılıyor; doz soru hedefi değil')
  for (const s of q.siklar) {
    if (s.anahtar === q.dogru) continue
    const d = q.celdirici[s.anahtar]
    if (!d) {
      ekle('celdirici-yok', true, `${s.anahtar} şıkkının açıklaması yok`)
      continue
    }
    const dm = fold(dogru?.metin ?? '')
    if (ELE_VERIR.test(d.neden) || (dm.length >= 6 && fold(d.neden).includes(dm)))
      ekle('ele-verir', true, `${s.anahtar} şıkkının açıklaması doğru cevabı söylüyor`)
    if (fold(d.alinti) !== AYNI && !alintiGecer(d.alinti, metin))
      ekle('celdirici-alinti', true, `${s.anahtar} şıkkının alıntısı kaynakta yok`)
  }
  if (q.celdirici[q.dogru]) ekle('celdirici-dogru', true, 'doğru şıkka çeldirici açıklaması yazılmış')
  if (q.tur === 'sekil') {
    if (!q.gorsel) ekle('gorsel-yok', true, 'şekil sorusunda görsel yok')
    else {
      if (!sayfaIcinde(q.gorsel.pdfSayfa, [q.kaynak.yer]))
        ekle('gorsel-yer', true, `görsel sayfası ${q.gorsel.pdfSayfa} kaynak aralığında değil`)
      if (c.sekiller && !c.sekiller.has(bolgeAnahtari(q.gorsel)))
        ekle('gorsel-bolge', true, `görsel bölgesi şekil listesinde yok: ${bolgeAnahtari(q.gorsel)}`)
    }
  } else if (q.gorsel) ekle('gorsel-tur', true, 'görsel yalnız şekil sorusunda')
  return b
}

export function oranBulgulari(sorular: HamSoru[]): Bulgu[] {
  if (sorular.length < 20) return []
  const b: Bulgu[] = []
  const acik = sorular.filter((q) => q.tur === 'acik-uclu').length / sorular.length
  if (acik > ACIK_ESIGI)
    b.push({ id: '*', kod: 'acik-orani', agir: false, ileti: `açık uçlu %${(acik * 100).toFixed(0)}; hedef %15` })
  const dogrular = sorular.filter((q) => q.dogru).map((q) => q.dogru!)
  for (const k of Anahtar.options) {
    const pay = dogrular.filter((d) => d === k).length / (dogrular.length || 1)
    if (dogrular.length >= 20 && pay > 0.35)
      b.push({ id: '*', kod: 'anahtar-yigilma', agir: false, ileti: `${k} doğru şıkların %${(pay * 100).toFixed(0)}` })
  }
  return b
}

export interface KorGirdisi {
  id: string
  onceki?: { kok: string; cevap: string }[]
  kok: string
  tablo?: HamSoru['tablo']
  gorsel?: string
  siklar: HamSoru['siklar']
}

export function korGirdisi(q: HamSoru, onceki?: { kok: string; cevap: string }[]): KorGirdisi {
  return {
    id: q.id,
    ...(onceki?.length ? { onceki } : {}),
    kok: q.kok,
    ...(q.tablo ? { tablo: q.tablo } : {}),
    ...(q.gorsel ? { gorsel: q.gorsel.alt } : {}),
    siklar: q.siklar
  }
}

export interface CikarimGirdisi extends KorGirdisi {
  alintilar: string[]
  beklenen?: string
}

export function cikarimGirdisi(q: HamSoru, onceki?: { kok: string; cevap: string }[]): CikarimGirdisi {
  return {
    ...korGirdisi(q, onceki),
    alintilar: q.kaynak.alintilar,
    ...(q.beklenen ? { beklenen: q.beklenen } : {})
  }
}

export function ajanDenetle(
  sorular: HamSoru[],
  kor: z.infer<typeof KorCiktisi>[],
  cikarim: z.infer<typeof CikarimCiktisi>[]
): Bulgu[] {
  const secmeli = sorular.filter((q) => q.tur !== 'acik-uclu' && q.dogru)
  const b = ajanBulgulari(
    secmeli.map((q) => ({ id: q.id, dogru: q.dogru! })),
    kor,
    cikarim
  )
  const cikMap = new Map(cikarim.map((c) => [c.id, c]))
  for (const q of sorular.filter((x) => x.tur === 'acik-uclu')) {
    const c = cikMap.get(q.id)
    if (!c) b.push({ id: q.id, kod: 'cikarim-yok', agir: true, ileti: 'çıkarım çıktısı yok' })
    else if (c.karar !== 'cikiyor')
      b.push({ id: q.id, kod: 'cikarim', agir: true, ileti: `beklenen cevap alıntıdan ${c.karar}` })
  }
  return b
}
