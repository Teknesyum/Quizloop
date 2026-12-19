import fs from 'node:fs'
import path from 'node:path'
import { fold } from '../../../../src/shared/text.ts'
import { quoteFound } from '../text.ts'

export type Kitap = Map<number, string>

export function kitapCoz(jsonl: string): Kitap {
  const k: Kitap = new Map()
  for (const satir of jsonl.split('\n')) {
    if (!satir.trim()) continue
    const r = JSON.parse(satir) as { pdfPage: number; text: string }
    k.set(r.pdfPage, r.text ?? '')
  }
  return k
}

export function kitapYukle(kok: string, dosya: string): Kitap {
  return kitapCoz(fs.readFileSync(path.join(kok, dosya), 'utf8'))
}

export function aralik(k: Kitap, yer: readonly [number, number]): string {
  const out: string[] = []
  for (let p = yer[0]; p <= yer[1]; p++) out.push(k.get(p) ?? '')
  return out.join('\n')
}

function bosluksuz(s: string): string {
  return fold(s).replace(/[^\p{L}\p{N}]/gu, '')
}

export function alintiGecer(alinti: string, metin: string): boolean {
  if (quoteFound(alinti, metin)) return true
  const a = bosluksuz(alinti)
  return a.length >= 12 && bosluksuz(metin).includes(a)
}

export function alintiAra(k: Kitap, alinti: string): number[] {
  const out: number[] = []
  for (const [p, metin] of k) {
    const sonraki = k.get(p + 1) ?? ''
    if (alintiGecer(alinti, metin)) out.push(p)
    else if (!alintiGecer(alinti, sonraki) && alintiGecer(alinti, `${metin}\n${sonraki}`))
      out.push(p)
  }
  return out
}
