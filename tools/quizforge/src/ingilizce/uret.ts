import fs from 'node:fs'
import path from 'node:path'
import type { Zippable } from 'fflate'
import { izsizZip } from '../iz.ts'
import { ModuleMeta } from '../../../../src/shared/schema/module.ts'
import { Block, type Question } from '../../../../src/shared/schema/question.ts'
import { canonical, sha256 } from '../hash.ts'
import { KAYNAKLAR, SEVIYELER, okunusMetni, wordnetYukle, type Seviye } from './kaynak.ts'
import { STANDART, anlatimEkle } from './anlatim.ts'
import { ipaSade, okunusBul, okunusCoz, ornekSec, trOkunus } from './okunus.ts'

export interface Satir {
  baslik: string
  tur: string
  seviye: Seviye
  satir: number
  sira: number
  synset: string | null
  tanim: string | null
  tr: string[]
  koken: 'wiktionary' | 'uretilmis'
  denetim: 'gecti' | 'hakem'
}

export const BOLUMLER = [
  'Kelime',
  'Sözcük Yapısı Ve Karıştırılanlar',
  'Zaman Ve Kip',
  'Cümle Yapısı',
  'Edat, Phrasal Verb Ve Eşdizim',
  'Kalıp, Deyim Ve Kayıt',
  'Bağlaç Ve Metin Düzeni',
  'Okuma Ve Çeviri',
  'Seviye Sonu Sınavı'
]

export function buyukBas(metin: string, dil: 'tr' | 'en'): string {
  return metin.replace(
    /(^|[\s\-/(])(\p{L})/gu,
    (_, on: string, harf: string) => on + harf.toLocaleUpperCase(dil)
  )
}

const TUR_TR: Record<string, string> = {
  noun: 'isim',
  verb: 'fiil',
  adjective: 'sıfat',
  adverb: 'zarf',
  pronoun: 'zamir',
  determiner: 'belirleyici',
  preposition: 'edat',
  number: 'sayı',
  conjunction: 'bağlaç',
  interjection: 'ünlem',
  'be-verb': 'be fiili',
  'have-verb': 'have fiili',
  'do-verb': 'do fiili',
  'modal auxiliary': 'kip yardımcısı',
  'infinitive-to': 'mastar eki'
}

const ICERIK = new Set(['noun', 'verb', 'adjective', 'adverb'])
const BASAMAKLAR = ['tanitan', 'bicim', 'ayirt', 'karisik', 'acik'] as const
export const ANAHTAR = ['A', 'B', 'C', 'D'] as const
const BLOK = 200

type Basamak = (typeof BASAMAKLAR)[number]
type Ham = Omit<Question, 'contentHash'>

function bolum(ad: string, bolumler: string[] = BOLUMLER): string {
  const i = bolumler.indexOf(ad)
  if (i < 0) throw new Error(`bilinmeyen bölüm: ${ad}`)
  return `${i + 1} ${ad}`
}

export function ozet(q: Ham): Question {
  return {
    ...q,
    contentHash: sha256(
      canonical({ stem: q.stem, choices: q.choices, correct: q.correct, solution: q.solution })
    )
  }
}

export function sirala<T>(ogeler: T[], anahtar: (o: T) => string): T[] {
  return ogeler
    .map((o) => ({ o, s: sha256(anahtar(o)) }))
    .sort((a, b) => (a.s < b.s ? -1 : a.s > b.s ? 1 : 0))
    .map((x) => x.o)
}

function grup(tur: string): string {
  return ICERIK.has(tur) ? tur : 'yapi'
}

export interface KelimeEki {
  okunus: (baslik: string) => string[] | null
  ornek: (s: Satir) => string | null
}

export function okunusYaz(bicimler: string[] | null): string | null {
  const tr = [...new Set((bicimler ?? []).map(trOkunus).filter((x): x is string => !!x))]
  return tr.length ? `[${tr.map((x) => buyukBas(x, 'tr')).join(', ')}]` : null
}

export function kelimeSorulari(defter: Satir[], modul: string, ek?: KelimeEki): Question[] {
  const karsiliklar = new Map<string, Set<string>>()
  for (const s of defter) {
    const k = s.baslik.toLocaleLowerCase('en')
    const kume = karsiliklar.get(k) ?? new Set<string>()
    s.tr.forEach((t) => kume.add(t))
    karsiliklar.set(k, kume)
  }
  const havuz = new Map<string, Satir[]>()
  for (const s of defter) havuz.set(grup(s.tur), [...(havuz.get(grup(s.tur)) ?? []), s])
  const sorular: Question[] = []
  for (const s of defter) {
    const id = `${modul}-k-${s.satir}-${s.sira}`
    const dogru = s.tr.join(', ')
    const yasak = karsiliklar.get(s.baslik.toLocaleLowerCase('en')) ?? new Set<string>()
    const gorulen = new Set([dogru])
    const celdirici: Satir[] = []
    const anahtar = (x: Satir): string => `${id}|${x.satir}-${x.sira}`
    for (const a of [
      ...sirala(havuz.get(grup(s.tur)) ?? [], anahtar),
      ...sirala(defter, anahtar)
    ]) {
      const metin = a.tr.join(', ')
      if (a.baslik.toLocaleLowerCase('en') === s.baslik.toLocaleLowerCase('en')) continue
      if (a.tr.some((t) => yasak.has(t)) || gorulen.has(metin)) continue
      gorulen.add(metin)
      celdirici.push(a)
      if (celdirici.length === 3) break
    }
    if (celdirici.length < 3) throw new Error(`${s.baslik}: üç çeldirici bulunamadı`)
    const siklar = sirala(
      [{ md: dogru, en: s.baslik, dogru: true }].concat(
        celdirici.map((a) => ({ md: a.tr.join(', '), en: a.baslik, dogru: false }))
      ),
      (x) => `${id}|şık|${x.md}`
    )
    const turTr = buyukBas(TUR_TR[s.tur] ?? s.tur, 'tr')
    const baslik = buyukBas(s.baslik, 'en')
    const okunus = okunusYaz(ek?.okunus(s.baslik) ?? null)
    const ornek = ek?.ornek(s) ?? null
    const kaynak = s.synset
      ? {
          file: `WordNet (${KAYNAKLAR.oewn.ad}), kayıt ${s.synset}`,
          pages: [1, 1] as [number, number],
          quote: s.tanim ?? s.baslik
        }
      : {
          file: `${KAYNAKLAR.cefrj.ad}, satır ${s.satir}`,
          pages: [1, 1] as [number, number],
          quote: `${s.baslik},${s.tur},${s.seviye}`
        }
    const distractors: Partial<Record<(typeof ANAHTAR)[number], string>> = {}
    siklar.forEach((x, i) => {
      if (!x.dogru)
        distractors[ANAHTAR[i] as (typeof ANAHTAR)[number]] =
          `“${buyukBas(x.en, 'en')}” sözcüğünün karşılığıdır.`
    })
    sorular.push(
      ozet({
        id,
        conceptId: `${s.baslik}/${s.tur}/${s.sira}`,
        stem: {
          md: `**${baslik}**${okunus ? ` ${okunus}` : ''} *(${turTr})*\n\nTürkçe karşılığı hangisi?`
        },
        kind: 'coktan-secmeli',
        choices: siklar.map((x, i) => ({
          key: ANAHTAR[i] as (typeof ANAHTAR)[number],
          md: buyukBas(x.md, 'tr')
        })),
        correct: ANAHTAR[siklar.findIndex((x) => x.dogru)] as (typeof ANAHTAR)[number],
        distractors,
        solution: [
          {
            type: 'text',
            md:
              `**${baslik}** (${turTr}): ${buyukBas(dogru, 'tr')}` +
              (okunus ? `\n\nOkunuş: ${okunus}` : '') +
              (s.tanim ? `\n\n*${s.tanim}*` : '') +
              (ornek ? `\n\nÖrnek: ${ornek}` : '')
          }
        ],
        source: { ...kaynak, chapter: bolum('Kelime') },
        difficulty: s.sira === 0 ? 'kolay' : 'orta',
        tags: [
          'kol:anlam-tanima',
          `tur:${s.tur.replace(/\s+/g, '-')}`,
          ...(s.koken === 'uretilmis' ? ['uretilmis'] : [])
        ],
        vurgu: [],
        deleted: false
      })
    )
  }
  return sorular
}

export interface Kural {
  kimlik: string
  bolum: string
  kol: string
  sira: number
  merdiven: Record<Basamak, number>
  kural: string
}

export function kuralCoz(md: string): Kural {
  const metin = md.replace(/\r\n/g, '\n')
  const on = /^---\n([\s\S]*?)\n---/.exec(metin)?.[1] ?? ''
  const alan = (ad: string): string => {
    const m = new RegExp(`^${ad}:\\s*(.+)$`, 'm').exec(on)
    if (!m?.[1]) throw new Error(`kural dosyasında ${ad} yok`)
    return m[1].trim()
  }
  const merdiven = Object.fromEntries(
    BASAMAKLAR.map((b) => [
      b,
      Number(new RegExp(`${b}:\\s*(\\d+)`).exec(alan('merdiven'))?.[1] ?? 0)
    ])
  ) as Record<Basamak, number>
  const kural = /\n## Kural\n+([\s\S]*?)\n+## /.exec(metin)?.[1]?.trim()
  if (!kural) throw new Error(`${alan('kimlik')}: Kural bölümü yok`)
  return {
    kimlik: alan('kimlik'),
    bolum: alan('bolum'),
    kol: alan('kol'),
    sira: Number(alan('sira')),
    merdiven,
    kural
  }
}

export interface HamSoru {
  basamak?: string
  govde?: string
  siklar?: string[]
  dogru?: number
  neden?: string[]
  beklenen?: string
  cozum?: string
  zorluk?: string
}

export function dilbilgisiSorulari(
  kural: Kural,
  ham: HamSoru[],
  modul: string,
  ayar: { klasor: string; bolumler: string[] } = {
    klasor: 'sources/ingilizce/dilbilgisi',
    bolumler: BOLUMLER
  }
): { sorular: Question[]; hatalar: string[] } {
  const sorular: Question[] = []
  const hatalar: string[] = []
  const sayim: Record<string, number> = {}
  ham.forEach((h, i) => {
    const yer = `${kural.kimlik}[${i}]`
    const basamak = BASAMAKLAR.indexOf(h.basamak as Basamak)
    const zorluk: Question['difficulty'] | null =
      h.zorluk === 'kolay' || h.zorluk === 'orta' || h.zorluk === 'zor' ? h.zorluk : null
    if (basamak < 0 || !h.govde || !h.cozum || !zorluk) {
      hatalar.push(`${yer}: basamak, govde, cozum ya da zorluk eksik`)
      return
    }
    sayim[h.basamak as string] = (sayim[h.basamak as string] ?? 0) + 1
    const id = `${modul}-g-${kural.kimlik}-${String(i + 1).padStart(2, '0')}`
    const ortak = {
      id,
      conceptId: kural.kimlik,
      stem: { md: h.govde },
      source: {
        file: `${ayar.klasor}/${kural.kimlik}.md`,
        pages: [1, 1] as [number, number],
        quote: kural.kural,
        chapter: bolum(kural.bolum, ayar.bolumler)
      },
      difficulty: zorluk,
      tags: [
        `kol:${kural.kol}`,
        `kural:${kural.kimlik}`,
        `basamak:${basamak + 1}`,
        ...(basamak === 0 ? ['tanitan'] : [])
      ],
      vurgu: [],
      deleted: false
    }
    if (h.basamak === 'acik') {
      if (!h.beklenen) {
        hatalar.push(`${yer}: açık uçlu soruda beklenen yok`)
        return
      }
      sorular.push(
        ozet({
          ...ortak,
          kind: 'acik-uclu',
          choices: [],
          beklenenCevap: h.beklenen,
          distractors: {},
          solution: [{ type: 'text', md: h.cozum }]
        })
      )
      return
    }
    const siklar = h.siklar ?? []
    const neden = h.neden ?? []
    const dogru = h.dogru ?? -1
    if (
      siklar.length !== 4 ||
      neden.length !== 4 ||
      new Set(siklar.map((s) => s.trim())).size !== 4 ||
      siklar.some((s) => !s) ||
      neden.some((n) => !n) ||
      !Number.isInteger(dogru) ||
      dogru < 0 ||
      dogru > 3
    ) {
      hatalar.push(`${yer}: dört ayrı şık, dört neden ve geçerli dogru gerekir`)
      return
    }
    const karisik = sirala(
      siklar.map((md, k) => ({ md, neden: neden[k] as string, dogru: k === dogru })),
      (x) => `${id}|şık|${x.md}`
    )
    const distractors: Partial<Record<(typeof ANAHTAR)[number], string>> = {}
    karisik.forEach((x, k) => {
      if (!x.dogru) distractors[ANAHTAR[k] as (typeof ANAHTAR)[number]] = x.neden
    })
    sorular.push(
      ozet({
        ...ortak,
        kind: 'coktan-secmeli',
        choices: karisik.map((x, k) => ({ key: ANAHTAR[k] as (typeof ANAHTAR)[number], md: x.md })),
        correct: ANAHTAR[karisik.findIndex((x) => x.dogru)] as (typeof ANAHTAR)[number],
        distractors,
        solution: [
          { type: 'text', md: neden[dogru] as string },
          { type: 'text', md: h.cozum }
        ]
      })
    )
  })
  for (const b of BASAMAKLAR)
    if ((sayim[b] ?? 0) !== kural.merdiven[b])
      hatalar.push(
        `${kural.kimlik}: ${b} ${sayim[b] ?? 0} soru, merdiven ${kural.merdiven[b]} istiyor`
      )
  return { sorular, hatalar }
}

export function harmanla(kelime: Question[], dilbilgisi: Question[][]): Question[] {
  const sonuc: Question[] = []
  const karisik = sirala(kelime, (q) => q.id)
  const adim = Math.max(1, Math.ceil(karisik.length / Math.max(1, dilbilgisi.length)))
  let k = 0
  for (const kural of dilbilgisi) {
    sonuc.push(...kural, ...karisik.slice(k, k + adim))
    k += adim
  }
  sonuc.push(...karisik.slice(k))
  return sonuc
}

interface Kurulu {
  modul: string
  kelime: Question[]
  dilbilgisi: Question[][]
  kuralSayisi: number
  hatalar: string[]
  soruDir: string
}

let ekOnbellek: KelimeEki | undefined

function yaziliOrnekler(kok: string): Map<string, string> {
  const dosya = path.join(kok, 'sources', 'ingilizce', 'kelime', 'ornek.jsonl')
  const harita = new Map<string, string>()
  if (!fs.existsSync(dosya)) return harita
  for (const satir of fs.readFileSync(dosya, 'utf8').split('\n')) {
    if (!satir.trim()) continue
    const { k, ornek } = JSON.parse(satir) as { k: string; ornek: string }
    harita.set(k, ornek)
  }
  return harita
}

function ekKur(kok: string): KelimeEki {
  if (ekOnbellek) return ekOnbellek
  const sozluk = okunusCoz(okunusMetni(kok))
  const wn = wordnetYukle(kok)
  const yazili = yaziliOrnekler(kok)
  ekOnbellek = {
    okunus: (baslik) => {
      const b = okunusBul(sozluk, baslik)
      if (b) return b
      const w = wn.okunus(baslik).map(ipaSade)
      return w.length ? w : null
    },
    ornek: (s) =>
      (s.synset ? ornekSec(s.baslik, wn.ornekler(s.synset)) : null) ??
      yazili.get(`${s.seviye}|${s.satir}|${s.sira}`) ??
      null
  }
  return ekOnbellek
}

function kur(kok: string, seviye: Seviye): Kurulu {
  const on = seviye.toLocaleLowerCase('en')
  const modul = `ingilizce-${on}`
  const defter = fs
    .readFileSync(path.join(kok, 'sources', 'ingilizce', 'kelime', `${on}.jsonl`), 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((s) => JSON.parse(s) as Satir)
    .filter((s) => /^[a-z]/i.test(s.baslik))
  const kuralDir = path.join(kok, 'sources', 'ingilizce', 'dilbilgisi')
  const soruDir = path.join(kok, 'sources', 'ingilizce', 'build', 'soru', on)
  const kurallar = fs
    .readdirSync(kuralDir)
    .filter((d) => d.startsWith(`${on}-`) && d.endsWith('.md'))
    .map((d) => kuralCoz(fs.readFileSync(path.join(kuralDir, d), 'utf8')))
    .sort((a, b) => a.sira - b.sira)
  const dilbilgisi: Question[][] = []
  const hatalar: string[] = []
  for (const k of kurallar) {
    const dosya = path.join(soruDir, `${k.kimlik}.json`)
    if (!fs.existsSync(dosya)) {
      hatalar.push(`${k.kimlik}: soru dosyası yok`)
      continue
    }
    const r = dilbilgisiSorulari(k, JSON.parse(fs.readFileSync(dosya, 'utf8')) as HamSoru[], modul)
    hatalar.push(...r.hatalar)
    dilbilgisi.push(r.sorular)
  }
  return {
    modul,
    kelime: kelimeSorulari(defter, modul, ekKur(kok)),
    dilbilgisi,
    kuralSayisi: kurallar.length,
    hatalar,
    soruDir
  }
}

export function korGirdi(kok: string, seviye: Seviye, parti: number): void {
  const k = kur(kok, seviye)
  const on = seviye.toLocaleLowerCase('en')
  const hepsi = [...k.dilbilgisi.flat(), ...k.kelime]
    .filter((q) => q.kind === 'coktan-secmeli')
    .map((q) => ({
      id: q.id,
      govde: q.stem.md,
      siklar: Object.fromEntries(q.choices.map((c) => [c.key, c.md]))
    }))
  const dir = path.join(k.soruDir, 'kor', 'girdi')
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  let n = 0
  for (let i = 0; i < hepsi.length; i += parti) {
    n += 1
    fs.writeFileSync(
      path.join(dir, `${on}-${String(n).padStart(2, '0')}.json`),
      `[\n${hepsi
        .slice(i, i + parti)
        .map((x) => JSON.stringify(x))
        .join(',\n')}\n]\n`
    )
  }
  console.log(
    `${seviye}: ${hepsi.length} çoktan seçmeli soru, ${n} parti → ${path.relative(kok, dir)}`
  )
}

export function korEle(
  sorular: Question[],
  cevaplar: { id: string; cevap: string | null }[]
): { elenen: string[]; eksik: string[] } {
  const cevap = new Map(cevaplar.map((c) => [c.id, c.cevap]))
  const mcq = sorular.filter((q) => q.kind === 'coktan-secmeli')
  return {
    elenen: mcq.filter((q) => cevap.has(q.id) && cevap.get(q.id) !== q.correct).map((q) => q.id),
    eksik: mcq.filter((q) => !cevap.has(q.id)).map((q) => q.id)
  }
}

export function korBirlestir(kok: string, seviye: Seviye): void {
  const k = kur(kok, seviye)
  const dir = path.join(k.soruDir, 'kor', 'cikti')
  const cevaplar = (fs.existsSync(dir) ? fs.readdirSync(dir) : [])
    .filter((d) => d.endsWith('.json'))
    .flatMap(
      (d) =>
        JSON.parse(fs.readFileSync(path.join(dir, d), 'utf8')) as {
          id: string
          cevap: string | null
        }[]
    )
  const hepsi = [...k.dilbilgisi.flat(), ...k.kelime]
  const r = korEle(hepsi, cevaplar)
  fs.writeFileSync(path.join(k.soruDir, 'elenen.json'), JSON.stringify(r.elenen, null, 1) + '\n')
  const say = (on: string): number => r.elenen.filter((id) => id.includes(on)).length
  const mcq = hepsi.filter((q) => q.kind === 'coktan-secmeli').length
  console.log(
    `${seviye}: ${mcq} soru, çözülen ${mcq - r.eksik.length}, elenen ${r.elenen.length} (kelime ${say('-k-')}, dil bilgisi ${say('-g-')}), oran %${((100 * r.elenen.length) / Math.max(1, mcq - r.eksik.length)).toFixed(1)}`
  )
}

export function seviyeBolumu(seviye: Seviye, q: Question): Question {
  return { ...q, source: { ...q.source, chapter: `${seviye} ${q.source.chapter ?? ''}`.trim() } }
}

export interface PaketKunye {
  id: string
  name: string
  version: string
  standart?: string
  sessionSize?: number
  description: string
  tags: string[]
  source: { title: string }
}

export function paketYaz(
  kok: string,
  sorular: Question[],
  kunye: PaketKunye
): { paket: string; blok: number } {
  const outDir = path.join(kok, 'modules', kunye.id)
  fs.rmSync(path.join(outDir, 'blocks'), { recursive: true, force: true })
  fs.mkdirSync(path.join(outDir, 'blocks'), { recursive: true })
  const blocks: { file: string; count: number; sha256: string }[] = []
  const zip: Zippable = {}
  for (let i = 0; i < sorular.length; i += BLOK) {
    const blockId = String(blocks.length + 1).padStart(4, '0')
    const veri = JSON.stringify(Block.parse({ blockId, questions: sorular.slice(i, i + BLOK) }))
    const file = `blocks/${blockId}.json`
    fs.writeFileSync(path.join(outDir, file), veri)
    zip[file] = [Buffer.from(veri), { level: 6 }]
    blocks.push({ file, count: Math.min(BLOK, sorular.length - i), sha256: sha256(veri) })
  }
  const meta = ModuleMeta.parse({
    schemaVersion: 1,
    ...kunye,
    language: 'tr',
    blocks,
    questionCount: sorular.length,
    createdAt: new Date().toISOString()
  })
  const metaJson = JSON.stringify(meta, null, 1)
  fs.writeFileSync(path.join(outDir, 'module.json'), metaJson)
  zip['module.json'] = [Buffer.from(metaJson), { level: 6 }]
  const paketDir = path.join(kok, 'dist', 'modules')
  fs.mkdirSync(paketDir, { recursive: true })
  const paket = path.join(paketDir, `quizloop-${kunye.id}-${kunye.version}.qlmod`)
  fs.writeFileSync(paket, izsizZip(zip))
  return { paket, blok: blocks.length }
}

export function modulYaz(kok: string, surum: string): void {
  const modul = 'ingilizce'
  const hatalar: string[] = []
  const sorular: Question[] = []
  let kelimeSayisi = 0
  let dilbilgisiSayisi = 0
  let kuralSayisi = 0
  let elenenSayisi = 0
  for (const seviye of SEVIYELER) {
    const k = kur(kok, seviye)
    const elenenDosya = path.join(k.soruDir, 'elenen.json')
    const elenen = new Set(
      fs.existsSync(elenenDosya)
        ? (JSON.parse(fs.readFileSync(elenenDosya, 'utf8')) as string[])
        : []
    )
    const kelime = k.kelime.filter((q) => !elenen.has(q.id))
    const dilbilgisi = k.dilbilgisi.map((d) => d.filter((q) => !elenen.has(q.id)))
    const parca = harmanla(kelime, dilbilgisi).map((q) => seviyeBolumu(seviye, q))
    sorular.push(...parca)
    hatalar.push(...k.hatalar)
    kelimeSayisi += kelime.length
    dilbilgisiSayisi += dilbilgisi.flat().length
    kuralSayisi += dilbilgisi.length
    elenenSayisi += elenen.size
    console.log(
      `${seviye}: ${parca.length} soru (${kelime.length} kelime, ${dilbilgisi.flat().length} dil bilgisi, ${dilbilgisi.length}/${k.kuralSayisi} kural), ${elenen.size} elenen`
    )
  }
  anlatimEkle(kok, sorular)
  const { paket, blok } = paketYaz(kok, sorular, {
    id: modul,
    name: 'İngilizce',
    version: surum,
    standart: STANDART,
    description: `A1 ile C2 arası altı düzey: ${kelimeSayisi} kelime kartı ve ${kuralSayisi} kuraldan ${dilbilgisiSayisi} dil bilgisi sorusu. Kural sorunun çözümünde öğretilir.`,
    tags: ['ingilizce'],
    source: { title: `${KAYNAKLAR.cefrj.ad}; ${KAYNAKLAR.oewn.ad}; kural dosyaları` }
  })
  hatalar.forEach((h) => console.log(`uyarı: ${h}`))
  console.log(
    `toplam: ${sorular.length} soru (${kelimeSayisi} kelime, ${dilbilgisiSayisi} dil bilgisi, ${kuralSayisi} kural), ${elenenSayisi} elenen, ${blok} blok, ${hatalar.length} uyarı`
  )
  console.log(`paket: ${path.relative(kok, paket)}`)
}
