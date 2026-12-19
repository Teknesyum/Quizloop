import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { parse, stringify } from 'yaml'
import { z } from 'zod'

export const TIPLER = ['pdf', 'html', 'xml', 'csv', 'xlsx', 'docx', 'zip'] as const

export const Belge = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9.-]{2,63}$/),
  ad: z.string().min(1),
  sinif: z.string().min(1),
  yil: z.number().int().min(1990).max(2100),
  surum: z.string().default(''),
  tip: z.enum(TIPLER),
  url: z.string().default(''),
  durum: z.enum(['acik', 'kapali']),
  ic: z.string().default(''),
  ocr: z.enum(['', 'tr', 'en']).default(''),
  ocrYer: z.string().default(''),
  not: z.string().default('')
})
export type Belge = z.infer<typeof Belge>

export const Surum = z.object({
  sha256: z.string().length(64),
  bayt: z.number().int().positive(),
  indirildi: z.string(),
  yil: z.number().int(),
  surum: z.string().default(''),
  onceki: z.array(z.object({ sha256: z.string().length(64), indirildi: z.string() })).default([])
})
export type Surum = z.infer<typeof Surum>
export type Surumler = Record<string, Surum>

export const ESKI_YIL = 8
const AJANLAR = ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) quizforge', 'curl/8.4.0']
const ENGEL =
  /captcha|access denied|just a moment|enable javascript and cookies|checking your browser/i

let HAT = 'antimikrobiyal'

export function hatKlasoru(ad: string): void {
  HAT = ad
}

export function klasor(kok: string, ...parca: string[]): string {
  return path.join(kok, 'sources', HAT, ...parca)
}

export function hamYol(kok: string, b: Belge): string {
  return klasor(kok, 'build', 'ham', `${b.id}.${b.tip}`)
}

export function belgeleriCoz(metin: string): Belge[] {
  const liste = z.array(Belge).parse(parse(metin) ?? [])
  const gorulen = new Set<string>()
  for (const b of liste) {
    if (gorulen.has(b.id)) throw new Error(`belge kimliği iki kez: ${b.id}`)
    gorulen.add(b.id)
    if (b.durum === 'acik' && !/^https:\/\//.test(b.url))
      throw new Error(`${b.id}: açık belgenin https adresi yok`)
  }
  return liste
}

export function belgeleriYukle(kok: string): Belge[] {
  return belgeleriCoz(fs.readFileSync(klasor(kok, 'belgeler.yaml'), 'utf8'))
}

export function surumleriYukle(kok: string): Surumler {
  const dosya = klasor(kok, 'surumler.yaml')
  if (!fs.existsSync(dosya)) return {}
  return z.record(z.string(), Surum).parse(parse(fs.readFileSync(dosya, 'utf8')) ?? {})
}

export function surumleriYaz(kok: string, s: Surumler): void {
  const sirali = Object.fromEntries(Object.entries(s).sort(([a], [b]) => a.localeCompare(b)))
  fs.writeFileSync(klasor(kok, 'surumler.yaml'), stringify(sirali))
}

export function ozet(veri: Uint8Array): string {
  return createHash('sha256').update(veri).digest('hex')
}

export function govdeHatasi(tip: Belge['tip'], veri: Buffer): string | null {
  if (tip === 'pdf')
    return veri.subarray(0, 5).toString('latin1') === '%PDF-' ? null : 'PDF başlığı yok'
  if (tip === 'xlsx' || tip === 'docx' || tip === 'zip')
    return veri.subarray(0, 2).toString('latin1') === 'PK' ? null : 'zip gövdesi değil'
  const bas = veri.subarray(0, 4000).toString('utf8')
  if (tip === 'xml') {
    if (!/<\?xml|<article|<!DOCTYPE/i.test(bas)) return 'xml değil'
    return /<pmc-articleset/.test(bas) && !veri.includes('<body') ? 'tam metin yok' : null
  }
  if (tip === 'html') {
    if (veri.length < 60000 && ENGEL.test(veri.toString('utf8'))) return 'engel sayfası'
    return /<html|<!doctype html/i.test(bas) ? null : 'html değil'
  }
  return veri.length > 0 ? null : 'boş'
}

export function eskiMi(b: Pick<Belge, 'yil'>, buYil: number): boolean {
  return buYil - b.yil > ESKI_YIL
}

async function getir(url: string, ajan: string): Promise<Buffer> {
  let son: unknown
  for (let deneme = 0; deneme < 3; deneme += 1) {
    try {
      const r = await fetch(url, {
        headers: { 'user-agent': ajan, accept: '*/*' },
        redirect: 'follow',
        signal: AbortSignal.timeout(180000)
      })
      if (!r.ok) throw new Error(`${r.status}`)
      return Buffer.from(await r.arrayBuffer())
    } catch (e) {
      son = e
      await new Promise((ok) => setTimeout(ok, 2000 * (deneme + 1)))
    }
  }
  throw son instanceof Error ? son : new Error(String(son))
}

export interface IndirSonuc {
  id: string
  durum: 'yeni' | 'ayni' | 'degisti' | 'bozuk' | 'hata'
  ayrinti: string
}

export function sabitle(
  surumler: Surumler,
  b: Belge,
  veri: Buffer,
  an: string
): IndirSonuc['durum'] {
  const o = ozet(veri)
  const eski = surumler[b.id]
  if (eski?.sha256 === o) return 'ayni'
  surumler[b.id] = {
    sha256: o,
    bayt: veri.length,
    indirildi: an,
    yil: b.yil,
    surum: b.surum,
    onceki: eski ? [{ sha256: eski.sha256, indirildi: eski.indirildi }, ...eski.onceki] : []
  }
  return eski ? 'degisti' : 'yeni'
}

export async function indir(
  kok: string,
  secenek: { yenile: boolean; yalniz?: string[]; gunluk: (s: string) => void }
): Promise<IndirSonuc[]> {
  const belgeler = belgeleriYukle(kok).filter(
    (b) => b.durum === 'acik' && (!secenek.yalniz?.length || secenek.yalniz.includes(b.id))
  )
  const surumler = surumleriYukle(kok)
  fs.mkdirSync(klasor(kok, 'build', 'ham', 'eski'), { recursive: true })
  const sonuc: IndirSonuc[] = []
  for (const b of belgeler) {
    const hedef = hamYol(kok, b)
    const kayit = surumler[b.id]
    if (fs.existsSync(hedef) && kayit && !secenek.yenile) {
      const o = ozet(fs.readFileSync(hedef))
      sonuc.push(
        o === kayit.sha256
          ? { id: b.id, durum: 'ayni', ayrinti: '' }
          : { id: b.id, durum: 'bozuk', ayrinti: `disk ${o.slice(0, 12)} ≠ kayıt` }
      )
      continue
    }
    if (fs.existsSync(hedef) && !kayit && !secenek.yenile) {
      const veri = fs.readFileSync(hedef)
      const hata = govdeHatasi(b.tip, veri)
      if (!hata) {
        sabitle(surumler, b, veri, new Date().toISOString().slice(0, 10))
        surumleriYaz(kok, surumler)
        sonuc.push({ id: b.id, durum: 'yeni', ayrinti: `diskten, ${veri.length} bayt` })
        continue
      }
    }
    secenek.gunluk(`indiriliyor: ${b.id}`)
    try {
      let veri: Buffer = Buffer.alloc(0)
      let hata: string | null = 'indirilemedi'
      for (const ajan of AJANLAR) {
        veri = await getir(b.url, ajan)
        hata = govdeHatasi(b.tip, veri)
        if (!hata) break
      }
      if (hata) {
        sonuc.push({ id: b.id, durum: 'hata', ayrinti: hata })
        continue
      }
      if (fs.existsSync(hedef) && kayit && ozet(veri) !== kayit.sha256)
        fs.renameSync(
          hedef,
          klasor(kok, 'build', 'ham', 'eski', `${b.id}@${kayit.sha256.slice(0, 12)}.${b.tip}`)
        )
      const durum = sabitle(surumler, b, veri, new Date().toISOString().slice(0, 10))
      fs.writeFileSync(hedef, veri)
      surumleriYaz(kok, surumler)
      sonuc.push({ id: b.id, durum, ayrinti: `${veri.length} bayt` })
    } catch (e) {
      sonuc.push({ id: b.id, durum: 'hata', ayrinti: e instanceof Error ? e.message : String(e) })
    }
  }
  return sonuc
}
