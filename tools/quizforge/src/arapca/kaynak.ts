import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import readline from 'node:readline'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'

export const SEVIYELER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const
export type Seviye = (typeof SEVIYELER)[number]

export const BANTLAR: Record<Seviye, number> = {
  A1: 500,
  A2: 800,
  B1: 1100,
  B2: 1400,
  C1: 1400,
  C2: Number.MAX_SAFE_INTEGER
}

export interface Kaynak {
  ad: string
  dosya: string
  url: string
  sha256: string
  lisans: string
  atif: string
}

export const KAYNAKLAR: Record<'sozluk' | 'vikisozluk' | 'siklik', Kaynak> = {
  sozluk: {
    ad: 'Wiktionary Arapça girişleri (Kaikki.org dökümü, 2026-10-03)',
    dosya: 'kaikki-arabic.jsonl',
    url: 'https://kaikki.org/dictionary/Arabic/kaikki.org-dictionary-Arabic.jsonl',
    sha256: '19985dbf8b729c2ac8827640b55ab57337681292e134f9527509a0ee88c5a1ac',
    lisans: 'CC BY-SA 4.0',
    atif: 'Wiktionary, wiktextract ile ayıklanmış (Kaikki.org).'
  },
  vikisozluk: {
    ad: 'Vikisözlük Arapça girişleri (Kaikki.org trwiktionary dökümü)',
    dosya: 'kaikki-trwiktionary-arapca.jsonl',
    url: 'https://kaikki.org/trwiktionary/Arap%C3%A7a/kaikki.org-dictionary-Arap%C3%A7a.jsonl',
    sha256: '4afe6a0c980cd5f8159c48f47bd8d51a24e31bc906398add0acde0852f6a00ea',
    lisans: 'CC BY-SA 4.0',
    atif: 'Vikisözlük, wiktextract ile ayıklanmış (Kaikki.org).'
  },
  siklik: {
    ad: 'FrequencyWords 2018 ar_50k (OpenSubtitles)',
    dosya: 'frekans-ar-50k.txt',
    url: 'https://raw.githubusercontent.com/hermitdave/FrequencyWords/525f9b560de45753a5ea01069454e72e9aa541c6/content/2018/ar/ar_50k.txt',
    sha256: 'bbe98b4b92902b392bdefa2e555a108fdb42a5dd79d261674be5ab666229e19f',
    lisans: 'MIT (kod), CC BY-SA 4.0 (içerik)',
    atif: 'hermitdave/FrequencyWords, OpenSubtitles 2018 derleminden.'
  }
}

export function hamKlasor(kok: string): string {
  return path.join(kok, 'sources', 'arapca', 'build', 'ham')
}

async function ozet(dosya: string): Promise<string> {
  const h = createHash('sha256')
  await pipeline(fs.createReadStream(dosya), h)
  return h.digest('hex')
}

export async function indir(kok: string, gunluk: (s: string) => void): Promise<void> {
  fs.mkdirSync(hamKlasor(kok), { recursive: true })
  for (const k of Object.values(KAYNAKLAR)) {
    const hedef = path.join(hamKlasor(kok), k.dosya)
    if (!fs.existsSync(hedef)) {
      gunluk(`indiriliyor: ${k.ad}`)
      const r = await fetch(k.url)
      if (!r.ok || !r.body) throw new Error(`${r.status} ${k.url}`)
      await pipeline(Readable.fromWeb(r.body as never), fs.createWriteStream(hedef))
    }
    const o = await ozet(hedef)
    if (o !== k.sha256) throw new Error(`${k.ad}: sağlama toplamı tutmuyor (${o})`)
    gunluk(`${k.ad}: ${o.slice(0, 16)} ${k.lisans}`)
  }
}

export function harekesiz(s: string): string {
  return s.normalize('NFC').replace(/[ً-ْٰـ]/g, '')
}

export function siklikCoz(metin: string): Map<string, number> {
  const sira = new Map<string, number>()
  metin.split('\n').forEach((satir, i) => {
    const soz = satir.split(' ')[0]
    if (soz && !sira.has(soz)) sira.set(soz, i + 1)
  })
  return sira
}

export function siraBul(sira: Map<string, number>, yazim: string): number | null {
  const a = sira.get(yazim)
  const b = sira.get(`ال${yazim}`)
  if (a === undefined && b === undefined) return null
  return Math.min(a ?? Number.MAX_SAFE_INTEGER, b ?? Number.MAX_SAFE_INTEGER)
}

export const TURLER: Record<string, string> = {
  noun: 'isim',
  verb: 'fiil',
  adj: 'sıfat',
  adv: 'zarf',
  prep: 'edat',
  pron: 'zamir',
  conj: 'bağlaç',
  particle: 'edat',
  num: 'sayı',
  det: 'belirleyici',
  intj: 'ünlem'
}

export interface Anlam {
  bicim: string
  okunus: string
  ipa: string | null
  tur: string
  glos: string
  ornek: { ar: string; okunus: string | null; en: string | null } | null
}

export interface Madde {
  yazim: string
  anlamlar: Anlam[]
}

interface HamGiris {
  word?: string
  pos?: string
  forms?: { form?: string; tags?: string[] }[]
  sounds?: { ipa?: string }[]
  senses?: {
    glosses?: string[]
    tags?: string[]
    form_of?: unknown
    alt_of?: unknown
    examples?: { text?: string; roman?: string; translation?: string; english?: string }[]
  }[]
}

const ELENEN = new Set(['form-of', 'alt-of', 'obsolete', 'archaic', 'misspelling'])

export function girisCoz(satir: string, enCokAnlam = 4): Madde | null {
  let d: HamGiris
  try {
    d = JSON.parse(satir) as HamGiris
  } catch {
    return null
  }
  if (!d.word || !d.pos || !TURLER[d.pos]) return null
  const bicim = d.forms?.find((f) => f.tags?.includes('canonical'))?.form
  const okunus = d.forms?.find((f) => f.tags?.includes('romanization'))?.form
  if (!bicim || !okunus) return null
  const ipa = d.sounds?.find((s) => s.ipa)?.ipa?.replace(/^\/|\/$/g, '') ?? null
  const anlamlar: Anlam[] = []
  for (const s of d.senses ?? []) {
    if (s.form_of || s.alt_of || s.tags?.some((t) => ELENEN.has(t))) continue
    const glos = (s.glosses ?? []).join('; ').trim()
    if (!glos || glos.length > 140) continue
    const o = s.examples?.find((e) => e.text && e.text.length <= 90 && (e.translation ?? e.english))
    anlamlar.push({
      bicim,
      okunus,
      ipa,
      tur: d.pos,
      glos,
      ornek: o
        ? { ar: o.text as string, okunus: o.roman ?? null, en: o.translation ?? o.english ?? null }
        : null
    })
    if (anlamlar.length === enCokAnlam) break
  }
  return anlamlar.length ? { yazim: harekesiz(d.word), anlamlar } : null
}

export async function sozlukYukle(
  kok: string,
  sira: Map<string, number>
): Promise<Map<string, Anlam[][]>> {
  const sozluk = new Map<string, Anlam[][]>()
  const akis = readline.createInterface({
    input: fs.createReadStream(path.join(hamKlasor(kok), KAYNAKLAR.sozluk.dosya))
  })
  for await (const satir of akis) {
    const m = girisCoz(satir)
    if (!m || siraBul(sira, m.yazim) === null) continue
    sozluk.set(m.yazim, [...(sozluk.get(m.yazim) ?? []), m.anlamlar])
  }
  return sozluk
}

export function vikisozlukYukle(kok: string): Map<string, string[]> {
  const sonuc = new Map<string, string[]>()
  const metin = fs.readFileSync(path.join(hamKlasor(kok), KAYNAKLAR.vikisozluk.dosya), 'utf8')
  for (const satir of metin.split('\n')) {
    if (!satir) continue
    const d = JSON.parse(satir) as { word?: string; senses?: { glosses?: string[] }[] }
    if (!d.word) continue
    const tr = (d.senses ?? [])
      .flatMap((s) => s.glosses ?? [])
      .filter((g) => g.length <= 60)
      .slice(0, 4)
    if (!tr.length) continue
    const k = harekesiz(d.word)
    sonuc.set(k, [...new Set([...(sonuc.get(k) ?? []), ...tr])].slice(0, 6))
  }
  return sonuc
}

export function siklikYukle(kok: string): Map<string, number> {
  return siklikCoz(fs.readFileSync(path.join(hamKlasor(kok), KAYNAKLAR.siklik.dosya), 'utf8'))
}

export function seviyeBul(sira: number): Seviye {
  let kalan = sira
  for (const s of SEVIYELER) {
    if (kalan < BANTLAR[s]) return s
    kalan -= BANTLAR[s]
  }
  return 'C2'
}

export function adaySec(girisler: Anlam[][], enCok: number): Anlam[] {
  const secilen: Anlam[] = []
  const derinlik = Math.max(0, ...girisler.map((g) => g.length))
  for (let i = 0; i < derinlik; i += 1)
    for (const g of girisler) {
      const a = g[i]
      if (a && secilen.length < enCok) secilen.push(a)
    }
  return secilen
}
