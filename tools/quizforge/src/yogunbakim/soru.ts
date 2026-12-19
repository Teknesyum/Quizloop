import { z } from 'zod'
import type { Bulgu } from '../antimikrobiyal/denetim.ts'
import type { Parca } from '../antimikrobiyal/kulliyat.ts'
import type { Kitap } from '../anestezi/kitap.ts'
import { HamSoru, soruDenetle } from '../anestezi/soru.ts'
import type { YbKavram } from './defter.ts'
import type { Tur } from './yapi.ts'

const Yer = z.tuple([z.number().int().positive(), z.number().int().positive()])

export const KITAP = 'kitap'

export const YbSoru = HamSoru.extend({
  kaynak: z.object({
    belge: z.string().min(1).default(KITAP),
    yer: Yer,
    alintilar: z.array(z.string().min(12)).min(1).max(3)
  })
})
export type YbSoru = z.infer<typeof YbSoru>

export const ZINCIR = { en: 3, cok: 5 } as const
const BASLIK = /^\*\*\d{1,3}[KE]-[^*\n]+\*\*\n/
const KONUK_ADLI = /\*\*[^*\n]+ Hoca \([^*\n]+\):\*\*/

export interface YbBaglam {
  tur: Tur
  kavramlar: Map<string, YbKavram>
  kitap: Kitap
  govde: [number, number]
  kilavuz: (id: string) => Parca[] | null
  hocalar?: string[]
}

export function parcaKitabi(p: Parca[]): { kitap: Kitap; govde: [number, number] } {
  const kitap: Kitap = new Map()
  for (const x of p) kitap.set(x.yer, `${kitap.get(x.yer) ?? ''}\n${x.metin}`.trim())
  const yerler = p.map((x) => x.yer)
  return { kitap, govde: [Math.max(1, Math.min(...yerler)), Math.max(...yerler)] }
}

export function ybSoruDenetle(q: YbSoru, c: YbBaglam): Bulgu[] {
  const b: Bulgu[] = []
  const ekle = (kod: string, agir: boolean, ileti: string): void => {
    b.push({ id: q.id, kod, agir, ileti })
  }
  if (c.tur === 'temel' && q.hoca) ekle('temel-hoca', true, 'temel modülde hoca sesi yok')
  if (c.tur === 'temel' && q.devam) ekle('temel-devam', true, 'temel modülde zincir yok')
  const hocalar = c.tur === 'vaka' ? (c.hocalar ?? []) : undefined
  const belge = q.kaynak.belge
  const kavram = c.kavramlar.get(q.kavram)
  if (belge === KITAP) {
    if (kavram && !kavram.sayfalar.length)
      ekle('kitap-kavram', true, `${q.kavram} kavramının kitap sayfası yok`)
    b.push(
      ...soruDenetle(q, {
        kavramlar: c.kavramlar,
        kitap: c.kitap,
        govde: c.govde,
        sekiller: null,
        hocalar
      })
    )
    return b
  }
  const p = c.kilavuz(belge)
  if (!p) {
    ekle('kilavuz-yok', true, `${belge} külliyatı yok`)
    return b
  }
  const yerler = (kavram?.kilavuz ?? []).filter((x) => x.belge === belge).map((x) => x.yer)
  if (kavram && !yerler.length)
    ekle('kilavuz-kavram', true, `${q.kavram} kavramı ${belge} belgesine bağlı değil`)
  const k = parcaKitabi(p)
  const gorunum = new Map<string, YbKavram>(c.kavramlar)
  if (kavram)
    gorunum.set(kavram.id, { ...kavram, sayfalar: yerler.length ? yerler : [q.kaynak.yer] })
  b.push(
    ...soruDenetle(q, {
      kavramlar: gorunum,
      kitap: k.kitap,
      govde: k.govde,
      sekiller: null,
      hocalar
    })
  )
  return b
}

export function zincirler(sorular: YbSoru[]): YbSoru[][] {
  const map = new Map(sorular.map((q) => [q.id, q]))
  const hedef = new Set(sorular.flatMap((q) => (q.devam ? [q.devam] : [])))
  const out: YbSoru[][] = []
  for (const bas of sorular.filter((q) => !hedef.has(q.id))) {
    const z_: YbSoru[] = []
    const gorulen = new Set<string>()
    let x: YbSoru | undefined = bas
    while (x && !gorulen.has(x.id)) {
      gorulen.add(x.id)
      z_.push(x)
      x = x.devam ? map.get(x.devam) : undefined
    }
    out.push(z_)
  }
  return out
}

const SOZCUK = /\p{L}{5,}|\p{N}+/gu

function sozcukler(m: string): Set<string> {
  return new Set((m.toLocaleLowerCase('tr').match(SOZCUK) ?? []).map((x) => x.slice(0, 6)))
}

function cevapMetni(q: YbSoru): string {
  if (q.tur === 'acik-uclu') return q.beklenen ?? ''
  return q.siklar.find((x) => x.anahtar === q.dogru)?.metin ?? ''
}

export function sizintiBulgulari(z_: YbSoru[]): Bulgu[] {
  const b: Bulgu[] = []
  for (let i = 1; i < z_.length; i++) {
    const cevap = sozcukler(cevapMetni(z_[i]!))
    if (cevap.size < 2) continue
    for (let j = 0; j < i; j++) {
      const kok = sozcukler(z_[j]!.kok)
      const var_ = [...cevap].filter((x) => kok.has(x)).length
      if (var_ / cevap.size >= 0.8) {
        b.push({
          id: z_[j]!.id,
          kod: 'zincir-sizinti',
          agir: true,
          ileti: `halka ${j + 1} kökü halka ${i + 1} cevabını ele veriyor`
        })
        break
      }
    }
  }
  return b
}

export function vakaBulgulari(sorular: YbSoru[]): Bulgu[] {
  const b: Bulgu[] = []
  for (const z_ of zincirler(sorular)) {
    const bas = z_[0]!
    b.push(...sizintiBulgulari(z_))
    if (z_.length < ZINCIR.en || z_.length > ZINCIR.cok)
      b.push({
        id: bas.id,
        kod: 'zincir-boy',
        agir: true,
        ileti: `zincir ${z_.length} halka; ${ZINCIR.en}-${ZINCIR.cok} olmalı`
      })
    for (const x of z_) {
      if (!BASLIK.test(x.kok))
        b.push({
          id: x.id,
          kod: 'vaka-baslik-yok',
          agir: true,
          ileti:
            'her halka "**55K-Tanı**" başlığıyla başlamalı; uygulama halkayı tek başına da gösterir'
        })
      if (KONUK_ADLI.test(x.kok))
        b.push({
          id: x.id,
          kod: 'konuk-adli',
          agir: true,
          ileti: 'konsültan adla değil branşla konuşur: "**Enfeksiyon Hastalıkları:**"'
        })
    }
  }
  return b
}
