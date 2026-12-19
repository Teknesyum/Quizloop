import fs from 'node:fs'
import path from 'node:path'

interface Tablo {
  type: 'table'
  header: string[]
  rows: string[][]
}
interface Metin {
  type: 'text' | 'hint'
  md: string
}
type Blok = Metin | Tablo

const STANDART = '1.3.0'

function bolumler(md: string): { baslik: string; bolumler: Map<string, string> } {
  const baslik = /^# (.+)$/m.exec(md)?.[1]?.trim() ?? ''
  const harita = new Map<string, string>()
  const parcalar = md.split(/^## /m).slice(1)
  for (const p of parcalar) {
    const i = p.indexOf('\n')
    harita.set(p.slice(0, i).trim(), p.slice(i + 1).trim())
  }
  return { baslik, bolumler: harita }
}

function cumleler(metin: string): string[] {
  return metin
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+(?=[A-ZÇĞİÖŞÜ"“(])/)
    .map((c) => c.trim())
    .filter(Boolean)
}

function satirlar(hucre: string): string[] {
  return hucre
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((h) => h.trim())
}

function biçim(metin: string): { maddeler: string[]; tablolar: Tablo[] } {
  const maddeler: string[] = []
  const tablolar: Tablo[] = []
  const satir = metin.split('\n')
  let i = 0
  while (i < satir.length) {
    const s = satir[i] as string
    if (s.trim().startsWith('|')) {
      const blok: string[] = []
      while (i < satir.length && (satir[i] as string).trim().startsWith('|')) {
        blok.push(satir[i] as string)
        i += 1
      }
      const header = satirlar(blok[0] as string)
      const rows = blok
        .slice(2)
        .map(satirlar)
        .filter((r) => r.length === header.length)
        .slice(0, 8)
      if (rows.length > 0) tablolar.push({ type: 'table', header, rows })
    } else if (s.trim() === '') i += 1
    else {
      const par: string[] = []
      while (
        i < satir.length &&
        (satir[i] as string).trim() !== '' &&
        !(satir[i] as string).trim().startsWith('|')
      ) {
        par.push(satir[i] as string)
        i += 1
      }
      const duz = par.join(' ').replace(/^[-*]\s+/, '')
      for (const c of cumleler(duz)) maddeler.push(c)
    }
  }
  return { maddeler, tablolar }
}

function maddeler(liste: string[]): string {
  return liste.map((m) => `- ${m}`).join('\n')
}

function anlatim(md: string): Blok[] | null {
  const { baslik, bolumler: b } = bolumler(md)
  const kural = b.get('Kural')
  if (!kural) return null
  const bloklar: Blok[] = [{ type: 'text', md: `**${baslik}**: ${cumleler(kural).join(' ')}` }]
  const f = biçim(b.get('Biçim') ?? '')
  if (f.maddeler.length > 0)
    bloklar.push({ type: 'text', md: maddeler(f.maddeler.slice(0, 4)) })
  for (const t of f.tablolar.slice(0, 2)) bloklar.push(t)
  const giris = cumleler(b.get('Türkçe Girişim') ?? '')[0]
  if (giris) bloklar.push({ type: 'hint', md: `**Türkçe girişim:** ${giris}` })
  const karisma = (b.get('Karışma Kümesi') ?? '')
    .split('\n')
    .map((s) => s.replace(/^[-*]\s+/, '').trim())
    .filter(Boolean)[0]
  if (karisma) bloklar.push({ type: 'hint', md: `**Sık hata:** ${karisma}` })
  const ornekler = (b.get('Örnekler') ?? '')
    .split('\n')
    .map((s) => s.replace(/^[-*]\s+/, '').trim())
    .filter(Boolean)
    .slice(0, 4)
  if (ornekler.length > 0)
    bloklar.push({ type: 'text', md: `**Örnekler**\n\n${maddeler(ornekler)}` })
  return bloklar
}

export function kuralAnlatimlari(kok: string): Map<string, Blok[]> {
  const kurallar = new Map<string, Blok[]>()
  const dizin = path.join(kok, 'sources', 'arapca', 'dilbilgisi')
  for (const ad of fs.readdirSync(dizin).sort()) {
    if (!/^[abc][12]-.+\.md$/.test(ad)) continue
    const metin = fs.readFileSync(path.join(dizin, ad), 'utf8')
    const kimlik = /^kimlik:\s*(\S+)/m.exec(metin)?.[1]
    const a = anlatim(metin)
    if (kimlik && a) kurallar.set(kimlik, a)
  }
  return kurallar
}

export const ARAPCA_STANDART = STANDART
export const ARAPCA_OTURUM = 60
