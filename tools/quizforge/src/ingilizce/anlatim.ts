import fs from 'node:fs'
import path from 'node:path'
import type { Question, SolutionBlock } from '../../../../src/shared/schema/question.ts'

export const STANDART = '1.3.0'

function bolum(md: string, baslik: string): string {
  const parca = md.split(/^## /m).find((p) => p.startsWith(baslik))
  return parca ? parca.slice(parca.indexOf('\n') + 1).trim() : ''
}

function hucreler(satir: string): string[] {
  return satir
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((h) => h.trim())
}

function ilkCumle(metin: string): string {
  const temiz = metin
    .replace(/\s*\(\d+ tablosu[^)]*\)/g, '')
    .replace(/\s*kaynak:[^.]*\./gi, '')
    .replace(/\s+/g, ' ')
    .trim()
  const cumleler = temiz.split(/(?<=[.!?])\s+(?=[A-ZÇĞİÖŞÜ0-9*"(])/)
  return (cumleler.find((c) => !/tablosu/.test(c)) ?? cumleler[0] ?? '').trim()
}

export function kuralAnlatimi(md: string, sorular: Question[]): SolutionBlock[] {
  const baslik = /^# (.+)$/m.exec(md)?.[1]?.trim()
  const kural = bolum(md, 'Kural')
  if (!baslik || !kural) throw new Error('kural dosyasında başlık ya da Kural bölümü yok')
  const bloklar: SolutionBlock[] = [{ type: 'text', md: `**${baslik}:** ${kural}` }]

  const bicim = bolum(md, 'Biçim')
  const satirlar = bicim.split('\n').filter((s) => s.trim().startsWith('|'))
  if (satirlar.length >= 3) {
    const header = hucreler(satirlar[0] ?? '')
    const rows = satirlar.slice(2).map(hucreler)
    if (rows.every((r) => r.length === header.length))
      bloklar.push({ type: 'table', header, rows, rowHeader: true })
  }
  const not = bicim
    .split('\n')
    .find((s) => s.startsWith('Not:'))
    ?.slice(4)
    .trim()
  if (not) bloklar.push({ type: 'text', md: `**Not:** ${not}` })

  const girisim = ilkCumle(bolum(md, 'Türkçe Girişim'))
  if (girisim) bloklar.push({ type: 'hint', md: girisim })

  const kok = sorular.map((q) => q.stem.md.toLocaleLowerCase('en')).join('\n')
  const ornekler = bolum(md, 'Örnekler')
    .split('\n')
    .filter((s) => s.startsWith('- '))
    .map((s) => s.slice(2).trim())
    .filter((s) => {
      const en = s.split(' — ')[0]?.toLocaleLowerCase('en') ?? ''
      return en.length > 0 && !kok.includes(en)
    })
    .slice(0, 2)
  if (ornekler.length)
    bloklar.push({ type: 'text', md: ['**Örnek**', ...ornekler.map((o) => `- ${o}`)].join('\n') })
  return bloklar
}

export function anlatimEkle(kok: string, sorular: Question[]): number {
  const gruplar = new Map<string, Question[]>()
  for (const q of sorular) {
    const kural = q.tags.find((t) => t.startsWith('kural:'))
    if (!kural) continue
    gruplar.set(q.source.file, [...(gruplar.get(q.source.file) ?? []), q])
  }
  for (const [dosya, soru] of gruplar) {
    const md = fs.readFileSync(path.join(kok, dosya), 'utf8')
    const anlatim = kuralAnlatimi(md, soru)
    for (const q of soru) q.anlatim = anlatim
  }
  return gruplar.size
}
