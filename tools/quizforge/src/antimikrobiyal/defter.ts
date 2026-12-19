import fs from 'node:fs'
import { parse } from 'yaml'
import { z } from 'zod'
import { klasor, type Belge } from './belge.ts'
import { BOLUMLER, bolumBul } from './bolum.ts'

export const BASAMAKLAR = [1, 2, 3, 4, 5] as const
export const BASAMAK_ADI: Record<number, string> = {
  1: 'tanıtan',
  2: 'tanıma',
  3: 'uygulama',
  4: 'ayırt eden',
  5: 'çok adımlı vaka'
}
export const SORU_ARALIGI: Record<'cekirdek' | 'cevre', [number, number]> = {
  cekirdek: [8, 12],
  cevre: [3, 5]
}

export const Kavram = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9-]{2,63}$/),
  ad: z.string().min(1),
  bolum: z.string().min(1),
  agirlik: z.enum(['cekirdek', 'cevre']),
  envanter: z.array(z.string().min(1)).min(1),
  ikiz: z.array(z.string()).default([]),
  belgeler: z
    .array(
      z.object({
        id: z.string().min(1),
        basamaklar: z.array(z.number().int().min(1).max(5)).min(1),
        yer: z.string().default('')
      })
    )
    .min(1)
})
export type Kavram = z.infer<typeof Kavram>

export function defterCoz(metin: string): Kavram[] {
  return z.array(Kavram).parse(parse(metin) ?? [])
}

export function defterYukle(kok: string): Kavram[] {
  const dosya = klasor(kok, 'kavramlar.yaml')
  return fs.existsSync(dosya) ? defterCoz(fs.readFileSync(dosya, 'utf8')) : []
}

export function defterDenetle(kavramlar: Kavram[], belgeler: Belge[]): string[] {
  const hata: string[] = []
  const acik = new Set(belgeler.filter((b) => b.durum === 'acik').map((b) => b.id))
  const kimlik = new Set<string>()
  for (const k of kavramlar) {
    if (kimlik.has(k.id)) hata.push(`${k.id}: kavram iki kez yazılmış (tek ev bölümü kuralı)`)
    kimlik.add(k.id)
    if (!bolumBul(k.bolum)) hata.push(`${k.id}: bölüm yok: ${k.bolum}`)
    for (const b of k.belgeler)
      if (!acik.has(b.id)) hata.push(`${k.id}: belge listede yok ya da kapalı: ${b.id}`)
    const kapsanan = new Set(k.belgeler.flatMap((b) => b.basamaklar))
    const gereken = k.agirlik === 'cekirdek' ? [1, 2, 3, 4, 5] : [1, 2, 3]
    const eksik = gereken.filter((n) => !kapsanan.has(n))
    if (eksik.length) hata.push(`${k.id}: kaynağı olmayan basamak: ${eksik.join(', ')}`)
  }
  for (const k of kavramlar)
    for (const i of k.ikiz) if (!kimlik.has(i)) hata.push(`${k.id}: ikiz kavram yok: ${i}`)
  return hata
}

export interface BolumOzeti {
  bolum: string
  ad: string
  hedef: number
  kavram: number
  cekirdek: number
  cevre: number
  enAz: number
  enCok: number
}

export function defterOzeti(kavramlar: Kavram[]): BolumOzeti[] {
  return BOLUMLER.map((b) => {
    const k = kavramlar.filter((x) => x.bolum === b.id)
    const cekirdek = k.filter((x) => x.agirlik === 'cekirdek').length
    const cevre = k.length - cekirdek
    return {
      bolum: b.id,
      ad: b.ad,
      hedef: b.hedef,
      kavram: k.length,
      cekirdek,
      cevre,
      enAz: cekirdek * SORU_ARALIGI.cekirdek[0] + cevre * SORU_ARALIGI.cevre[0],
      enCok: cekirdek * SORU_ARALIGI.cekirdek[1] + cevre * SORU_ARALIGI.cevre[1]
    }
  }).filter((o) => o.kavram > 0)
}
