import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fold } from '../../../../src/shared/text.ts'
import { quoteFound } from '../text.ts'
import { hamYol, klasor, type Belge } from './belge.ts'

export interface Parca {
  yer: number
  baslik: string
  metin: string
}

const VARLIK: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  le: '≤',
  ge: '≥',
  micro: 'µ',
  deg: '°',
  times: '×',
  plusmn: '±',
  beta: 'β',
  alpha: 'α',
  mu: 'μ',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
  hellip: '…',
  middot: '·',
  bull: '•',
  minus: '−',
  reg: '®',
  trade: '™',
  copy: '©',
  gamma: 'γ',
  delta: 'δ',
  rarr: '→',
  uuml: 'ü',
  ouml: 'ö',
  eacute: 'é',
  thinsp: ' ',
  ensp: ' ',
  emsp: ' ',
  shy: ''
}

export function varlikCoz(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (tam, ad: string) => VARLIK[ad] ?? VARLIK[ad.toLocaleLowerCase('tr')] ?? tam)
}

function duzYazi(s: string): string {
  return varlikCoz(
    varlikCoz(
      s
        .replace(/<(br|\/p|\/div|\/li|\/tr|\/h[1-6]|\/title|\/sec|\/table)\b[^>]*>/gi, '\n')
        .replace(/<\/(td|th)>/gi, ' | ')
        .replace(/<[^>]+>/g, '')
    )
  )
    .replace(/[ \t\u00a0\u202f]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim()
}

function bol(govde: string, baslikDeseni: RegExp): Parca[] {
  const parcalar: Parca[] = []
  let baslik = ''
  let son = 0
  const ekle = (metin: string): void => {
    const duz = duzYazi(metin)
    if (duz.length >= 40) parcalar.push({ yer: parcalar.length + 1, baslik, metin: duz })
  }
  for (const m of govde.matchAll(baslikDeseni)) {
    ekle(govde.slice(son, m.index))
    baslik = duzYazi(m[1] ?? '').replace(/\n/g, ' ')
    son = m.index + m[0].length
  }
  ekle(govde.slice(son))
  return parcalar
}

export function htmlParcala(html: string): Parca[] {
  const temiz = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|nav|footer|header|noscript|svg|form|aside)\b[\s\S]*?<\/\1>/gi, '')
  const ana = /<(main|article)\b[\s\S]*<\/\1>/i.exec(temiz)?.[0] ?? temiz
  return bol(ana, /<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/gi)
}

export function xmlParcala(xml: string): Parca[] {
  const govde = /<body\b[\s\S]*<\/body>/i.exec(xml)?.[0] ?? xml
  const ozet = /<abstract\b[\s\S]*?<\/abstract>/i.exec(xml)?.[0] ?? ''
  const temiz = (ozet + govde).replace(/<(xref|ext-link)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
  return bol(temiz, /<title\b[^>]*>([\s\S]*?)<\/title>/gi)
}

export function satirParcala(metin: string, boy = 400): Parca[] {
  const satirlar = metin.split(/\r?\n/).filter((x) => x.trim())
  const baslik = satirlar[0] ?? ''
  const parcalar: Parca[] = []
  for (let i = 1; i < satirlar.length; i += boy)
    parcalar.push({
      yer: parcalar.length + 1,
      baslik,
      metin: satirlar.slice(i, i + boy).join('\n')
    })
  return parcalar
}

export function kulliyatYol(kok: string, id: string): string {
  return klasor(kok, 'build', 'kulliyat', `${id}.jsonl`)
}

export function kulliyatYaz(
  kok: string,
  b: Belge,
  pyKlasor: string
): { parca: number; dolu: number; ocr: number } {
  const ham = hamYol(kok, b)
  const hedef = kulliyatYol(kok, b.id)
  fs.mkdirSync(path.dirname(hedef), { recursive: true })
  if (b.tip === 'pdf' || b.tip === 'xlsx' || b.tip === 'docx' || b.tip === 'zip') {
    const arg =
      b.tip === 'pdf'
        ? [path.join(pyKlasor, 'duz_metin.py'), ham, hedef, b.ocr, b.ocrYer]
        : [path.join(pyKlasor, 'duz_ofis.py'), b.tip, ham, hedef, b.ic]
    const r = spawnSync('python', arg, { encoding: 'utf8' })
    if (r.status !== 0) throw new Error(`${b.id}: ${r.stderr.trim().split('\n').at(-1)}`)
    const o = JSON.parse(r.stdout.trim()) as { sayfa: number; dolu: number; ocr?: number }
    return { parca: o.sayfa, dolu: o.dolu, ocr: o.ocr ?? 0 }
  }
  const metin = fs.readFileSync(ham, 'utf8')
  const parcalar =
    b.tip === 'html'
      ? htmlParcala(metin)
      : b.tip === 'xml'
        ? xmlParcala(metin)
        : satirParcala(metin)
  fs.writeFileSync(hedef, parcalar.map((p) => JSON.stringify(p)).join('\n') + '\n')
  return { parca: parcalar.length, dolu: parcalar.length, ocr: 0 }
}

export function kulliyatYukle(kok: string, id: string): Parca[] {
  const dosya = kulliyatYol(kok, id)
  if (!fs.existsSync(dosya)) throw new Error(`${id}: külliyat yok, önce "antimikrobiyal kulliyat"`)
  return fs
    .readFileSync(dosya, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((s) => JSON.parse(s) as Parca)
}

export function aralikMetni(parcalar: Parca[], yer: [number, number]): string {
  return parcalar
    .filter((p) => p.yer >= yer[0] && p.yer <= yer[1])
    .map((p) => p.metin)
    .join('\n')
}

function bosluksuz(s: string): string {
  return fold(s).replace(/[\s\u00ad-]+/g, '')
}

export function alintiGecer(alinti: string, metin: string): boolean {
  return quoteFound(alinti, metin) || bosluksuz(metin).includes(bosluksuz(alinti))
}

export function alintiVar(parcalar: Parca[], yer: [number, number], alinti: string): boolean {
  return alintiGecer(alinti, aralikMetni(parcalar, yer))
}

export function alintiAra(parcalar: Parca[], alinti: string): number[] {
  return parcalar.filter((p) => alintiGecer(alinti, p.metin)).map((p) => p.yer)
}
