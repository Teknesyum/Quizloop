import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { unzipSync } from 'fflate'

export const SEVIYELER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const
export type Seviye = (typeof SEVIYELER)[number]

export const OLP_SURUM = 'd4e45b75b38f27b30dfc5c44d8c571aec7e7092f'
const OLP = `https://raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/${OLP_SURUM}`

export interface Kaynak {
  ad: string
  dosya: string
  url: string
  sha256: string
  lisans: string
  atif: string
}

export const KAYNAKLAR: Record<
  'cefrj' | 'octanove' | 'dilbilgisi' | 'oewn' | 'wiktionary' | 'okunus',
  Kaynak
> = {
  cefrj: {
    ad: 'CEFR-J Vocabulary Profile 1.5',
    dosya: 'olp-cefrj-vocabulary-profile-1.5.csv',
    url: `${OLP}/cefrj-vocabulary-profile-1.5.csv`,
    sha256: 'b0dd3c635f1c9a4fdf1490c7e5b7c48e8bbe55b652ad0c9860a95f98e10ae498',
    lisans: 'Ücretsiz, ticari kullanım dahil; atıf şartı (depo README)',
    atif: 'CEFR-J Wordlist Version 1.5. Compiled by Yukio Tono, Tokyo University of Foreign Studies.'
  },
  octanove: {
    ad: 'Octanove Vocabulary Profile C1/C2 1.0',
    dosya: 'olp-octanove-vocabulary-profile-c1c2-1.0.csv',
    url: `${OLP}/octanove-vocabulary-profile-c1c2-1.0.csv`,
    sha256: '18c33a407f2f89f7b8de9671c6d45fe3ea0bce45e7d2d7dcaab48d73e0f7b380',
    lisans: 'CC BY-SA 4.0',
    atif: 'Octanove Vocabulary Profile C1/C2 (Octanove Labs).'
  },
  dilbilgisi: {
    ad: 'CEFR-J Grammar Profile 2018-03-15',
    dosya: 'olp-cefrj-grammar-profile-20180315.csv',
    url: `${OLP}/cefrj-grammar-profile-20180315.csv`,
    sha256: '94953af376c1336166257e56c78d2139697b40ad8cf6f1235d8f9e89c2efc428',
    lisans: 'Ücretsiz, ticari kullanım dahil; atıf şartı (depo README)',
    atif: 'CEFR-J Grammar Profile. Tono Laboratory, Tokyo University of Foreign Studies.'
  },
  oewn: {
    ad: 'Open English WordNet 2025',
    dosya: 'english-wordnet-2025-json.zip',
    url: 'https://github.com/globalwordnet/english-wordnet/releases/download/2025-edition/english-wordnet-2025-json.zip',
    sha256: '7d749f6e2c39e6970e4997839dcf6e42fd281f3c2fae0171d2192bae8cfa4b51',
    lisans: 'CC BY 4.0',
    atif: 'Open English WordNet 2025 (Global WordNet Association).'
  },
  wiktionary: {
    ad: 'Wiktionary Türkçe girişleri (Kaikki.org dökümü, 2026-10-05)',
    dosya: 'wiktionary-tr.jsonl',
    url: 'https://kaikki.org/dictionary/Turkish/kaikki.org-dictionary-Turkish.jsonl',
    sha256: '19fb26cafe451d8fc4dfb937e6f255d75389c33d1a7e88e6d682ab913938546a',
    lisans: 'CC BY-SA 4.0',
    atif: 'Wiktionary, wiktextract ile ayıklanmış (Kaikki.org).'
  },
  okunus: {
    ad: 'ipa-dict en_US (CMUdict türevi)',
    dosya: 'ipa-dict-en_US.txt',
    url: 'https://raw.githubusercontent.com/open-dict-data/ipa-dict/43c3570eb3553bdd19fccd2bd0091534889af023/data/en_US.txt',
    sha256: '2af6f154a5c363275f052d1f85acedef38ed185ca9745aa4314be77f6b70de67',
    lisans: 'MIT',
    atif: 'open-dict-data/ipa-dict, en_US (CMU Pronouncing Dictionary türevi).'
  }
}

export interface Kelime {
  no: number
  baslik: string
  bicimler: string[]
  tur: string
  seviye: Seviye
  kaynak: 'cefrj' | 'octanove'
}

export interface Synset {
  id: string
  tanim: string
  uyeler: string[]
}

export interface TrGiris {
  w: string
  p: string
  s: { g: string; t: string[] }[]
}

const ATLA = new Set(['archaic', 'obsolete', 'dialectal', 'rare', 'slang', 'vulgar'])
const OEWN_TUR: Record<string, string[]> = {
  noun: ['n'],
  verb: ['v'],
  adjective: ['a', 's'],
  adverb: ['r']
}
const TR_TUR: Record<string, string[]> = {
  noun: ['noun', 'name'],
  verb: ['verb'],
  adjective: ['adj'],
  adverb: ['adv'],
  pronoun: ['pron'],
  preposition: ['postp', 'prep', 'adv'],
  determiner: ['det', 'adj', 'pron'],
  conjunction: ['conj'],
  number: ['num'],
  interjection: ['intj']
}

export function hamKlasor(kok: string): string {
  return path.join(kok, 'sources', 'ingilizce', 'build', 'ham')
}

function ozet(veri: Buffer): string {
  return createHash('sha256').update(veri).digest('hex')
}

export function csvCoz(metin: string): string[][] {
  const satirlar: string[][] = []
  let satir: string[] = []
  let alan = ''
  let tirnak = false
  const m = metin.charCodeAt(0) === 0xfeff ? metin.slice(1) : metin
  for (let i = 0; i < m.length; i += 1) {
    const c = m[i]
    if (tirnak) {
      if (c === '"' && m[i + 1] === '"') {
        alan += '"'
        i += 1
      } else if (c === '"') tirnak = false
      else alan += c
    } else if (c === '"') tirnak = true
    else if (c === ',') {
      satir.push(alan)
      alan = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && m[i + 1] === '\n') i += 1
      satir.push(alan)
      alan = ''
      satirlar.push(satir)
      satir = []
    } else alan += c
  }
  if (alan !== '' || satir.length > 0) {
    satir.push(alan)
    satirlar.push(satir)
  }
  return satirlar.filter((s) => s.some((a) => a !== ''))
}

export function omurgaCoz(metin: string, kaynak: 'cefrj' | 'octanove'): Kelime[] {
  const [baslik = [], ...govde] = csvCoz(metin)
  const sutun = (ad: string): number => baslik.indexOf(ad)
  const b = sutun('headword')
  const t = sutun('pos')
  const s = sutun('CEFR')
  if (b < 0 || t < 0 || s < 0)
    throw new Error(`${kaynak}: beklenen sütunlar yok (${baslik.join(',')})`)
  return govde.map((r, i) => {
    const seviye = (r[s] ?? '').trim().toLocaleUpperCase('en') as Seviye
    if (!SEVIYELER.includes(seviye)) throw new Error(`${kaynak} satır ${i + 2}: seviye "${r[s]}"`)
    const bicimler = (r[b] ?? '')
      .split('/')
      .map((x) => x.trim())
      .filter(Boolean)
    return {
      no: i + 2,
      baslik: bicimler[0] ?? '',
      bicimler,
      tur: (r[t] ?? '').trim(),
      seviye,
      kaynak
    }
  })
}

function dogrula(k: Kaynak, veri: Buffer): Buffer {
  const o = ozet(veri)
  if (o !== k.sha256) throw new Error(`${k.ad}: sağlama toplamı tutmuyor (${o})`)
  return veri
}

async function getir(url: string): Promise<Response> {
  let son: unknown
  for (let deneme = 0; deneme < 4; deneme += 1) {
    try {
      const r = await fetch(url)
      if (!r.ok || !r.body) throw new Error(`${r.status} ${url}`)
      return r
    } catch (e) {
      son = e
      await new Promise((ok) => setTimeout(ok, 1500 * (deneme + 1)))
    }
  }
  throw son instanceof Error ? son : new Error(String(son))
}

export function trSuz(satir: string): TrGiris | null {
  let d: {
    word?: string
    pos?: string
    senses?: { tags?: string[]; glosses?: string[]; form_of?: unknown }[]
  }
  try {
    d = JSON.parse(satir)
  } catch {
    return null
  }
  const s: TrGiris['s'] = []
  for (const a of d.senses ?? []) {
    const etiket = a.tags ?? []
    if (etiket.includes('form-of') || etiket.includes('alt-of') || a.form_of) continue
    const g = a.glosses ?? []
    const son = g.at(-1)
    if (son) s.push({ g: son, t: etiket.filter((x) => ATLA.has(x)) })
  }
  if (s.length === 0 || !d.word || !d.pos) return null
  return { w: d.word, p: d.pos, s }
}

async function wiktionaryIndir(k: Kaynak, hedef: string): Promise<void> {
  const r = await getir(k.url)
  const h = createHash('sha256')
  const cikti = fs.createWriteStream(hedef + '.yarim', { encoding: 'utf8' })
  const coz = new TextDecoder()
  let artik = ''
  const yaz = (satir: string): void => {
    const g = trSuz(satir)
    if (g) cikti.write(JSON.stringify(g) + '\n')
  }
  for await (const parca of r.body as unknown as AsyncIterable<Uint8Array>) {
    h.update(parca)
    const satirlar = (artik + coz.decode(parca, { stream: true })).split('\n')
    artik = satirlar.pop() ?? ''
    satirlar.forEach(yaz)
  }
  if (artik) yaz(artik)
  await new Promise<void>((ok) => cikti.end(ok))
  const o = h.digest('hex')
  if (o !== k.sha256) {
    fs.rmSync(hedef + '.yarim')
    throw new Error(`${k.ad}: döküm değişmiş (${o}); sürümü ve özeti kaynak.ts içinde güncelle`)
  }
  fs.renameSync(hedef + '.yarim', hedef)
}

export async function indir(kok: string, gunluk: (s: string) => void = () => {}): Promise<void> {
  const klasor = hamKlasor(kok)
  fs.mkdirSync(klasor, { recursive: true })
  for (const [anahtar, k] of Object.entries(KAYNAKLAR)) {
    const hedef = path.join(klasor, k.dosya)
    if (anahtar === 'wiktionary') {
      if (!fs.existsSync(hedef)) {
        gunluk(`indiriliyor: ${k.ad}`)
        await wiktionaryIndir(k, hedef)
      }
      continue
    }
    if (fs.existsSync(hedef)) {
      dogrula(k, fs.readFileSync(hedef))
      continue
    }
    gunluk(`indiriliyor: ${k.ad}`)
    const veri = Buffer.from(await (await getir(k.url)).arrayBuffer())
    fs.writeFileSync(hedef, dogrula(k, veri))
  }
}

function oku(kok: string, k: Kaynak): Buffer {
  const dosya = path.join(hamKlasor(kok), k.dosya)
  if (!fs.existsSync(dosya))
    throw new Error(`${k.ad} yok: önce "quizforge ingilizce kaynak" çalıştır`)
  return fs.readFileSync(dosya)
}

export function omurgaYukle(kok: string): Kelime[] {
  return [
    ...omurgaCoz(dogrula(KAYNAKLAR.cefrj, oku(kok, KAYNAKLAR.cefrj)).toString('utf8'), 'cefrj'),
    ...omurgaCoz(
      dogrula(KAYNAKLAR.octanove, oku(kok, KAYNAKLAR.octanove)).toString('utf8'),
      'octanove'
    )
  ]
}

export interface WordNet {
  adaylar: (baslik: string, tur: string, enCok: number) => Synset[]
  synset: (id: string) => Synset | undefined
  ornekler: (id: string) => string[]
  okunus: (baslik: string) => string[]
}

export function wordnetKur(
  girisler: Record<
    string,
    Record<string, { sense?: { synset: string }[]; pronunciation?: { value?: string }[] }>
  >,
  synsetler: Record<
    string,
    { definition?: string[]; members?: string[]; example?: (string | { text?: string })[] }
  >
): WordNet {
  const kucuk = new Map<string, string[]>()
  for (const lemma of Object.keys(girisler)) {
    const a = lemma.toLocaleLowerCase('en')
    kucuk.set(a, [...(kucuk.get(a) ?? []), lemma])
  }
  const synset = (id: string): Synset | undefined => {
    const s = synsetler[id]
    return s ? { id, tanim: s.definition?.[0] ?? '', uyeler: s.members ?? [] } : undefined
  }
  return {
    synset,
    ornekler: (id) =>
      (synsetler[id]?.example ?? [])
        .map((o) => (typeof o === 'string' ? o : (o.text ?? '')))
        .filter(Boolean),
    okunus: (baslik) => {
      const lemmalar = girisler[baslik]
        ? [baslik]
        : (kucuk.get(baslik.toLocaleLowerCase('en')) ?? [])
      const sonuc: string[] = []
      for (const lemma of lemmalar)
        for (const giris of Object.values(girisler[lemma] ?? {}))
          for (const p of giris.pronunciation ?? [])
            if (p.value && !sonuc.includes(p.value)) sonuc.push(p.value)
      return sonuc
    },
    adaylar: (baslik, tur, enCok) => {
      const turler = OEWN_TUR[tur]
      if (!turler) return []
      const esler = kucuk.get(baslik.toLocaleLowerCase('en')) ?? []
      const lemmalar = girisler[baslik] ? [baslik, ...esler.filter((l) => l !== baslik)] : esler
      const kimlikler: string[] = []
      for (const lemma of lemmalar)
        for (const [anahtar, giris] of Object.entries(girisler[lemma] ?? {}))
          if (turler.includes(anahtar.split('-')[0] ?? ''))
            for (const a of giris.sense ?? [])
              if (!kimlikler.includes(a.synset)) kimlikler.push(a.synset)
      return kimlikler
        .slice(0, enCok)
        .map(synset)
        .filter((s): s is Synset => s !== undefined)
    }
  }
}

export function okunusMetni(kok: string): string {
  return dogrula(KAYNAKLAR.okunus, oku(kok, KAYNAKLAR.okunus)).toString('utf8')
}

export function wordnetYukle(kok: string): WordNet {
  const dosyalar = unzipSync(new Uint8Array(dogrula(KAYNAKLAR.oewn, oku(kok, KAYNAKLAR.oewn))))
  const girisler: Parameters<typeof wordnetKur>[0] = {}
  const synsetler: Parameters<typeof wordnetKur>[1] = {}
  const coz = new TextDecoder()
  for (const [ad, veri] of Object.entries(dosyalar)) {
    const taban = path.posix.basename(ad)
    if (!taban.endsWith('.json') || taban === 'frames.json') continue
    Object.assign(taban.startsWith('entries-') ? girisler : synsetler, JSON.parse(coz.decode(veri)))
  }
  return wordnetKur(girisler, synsetler)
}

export function glosTerimleri(glos: string): string[] {
  return glos
    .replace(/\([^)]*\)/g, ' ')
    .split(/[,;]/)
    .map((x) =>
      x
        .trim()
        .toLocaleLowerCase('en')
        .replace(/^(to|a|an|the)\s+/, '')
        .replace(/[.!?]$/, '')
        .trim()
    )
    .filter(Boolean)
}

export type TrDizin = Map<string, { tr: string; tur: string; glos: string }[]>

export function trDizinKur(girisler: TrGiris[]): TrDizin {
  const dizin: TrDizin = new Map()
  for (const g of girisler) {
    if (/^\P{L}|\s.*\s.*\s/u.test(g.w) || g.w !== g.w.toLocaleLowerCase('tr')) continue
    for (const a of g.s) {
      if (a.t.length > 0) continue
      for (const terim of glosTerimleri(a.g)) {
        const liste = dizin.get(terim) ?? []
        if (!liste.some((x) => x.tr === g.w && x.tur === g.p))
          liste.push({ tr: g.w, tur: g.p, glos: a.g })
        dizin.set(terim, liste)
      }
    }
  }
  return dizin
}

export function trDizinYukle(kok: string): TrDizin {
  const girisler = oku(kok, KAYNAKLAR.wiktionary)
    .toString('utf8')
    .split('\n')
    .filter(Boolean)
    .map((s) => JSON.parse(s) as TrGiris)
  return trDizinKur(girisler)
}

export function trAdaylar(
  dizin: TrDizin,
  k: Kelime,
  enCok: number
): { tr: string; glos: string }[] {
  const turler = TR_TUR[k.tur]
  const bulunan: { tr: string; glos: string }[] = []
  for (const bicim of k.bicimler)
    for (const x of dizin.get(bicim.toLocaleLowerCase('en')) ?? [])
      if ((!turler || turler.includes(x.tur)) && !bulunan.some((b) => b.tr === x.tr))
        bulunan.push({ tr: x.tr, glos: x.glos })
  return bulunan.slice(0, enCok)
}
