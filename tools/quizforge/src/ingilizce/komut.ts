import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { parseArgs } from 'node:util'
import {
  KAYNAKLAR,
  OLP_SURUM,
  SEVIYELER,
  indir,
  omurgaYukle,
  trAdaylar,
  trDizinYukle,
  wordnetYukle,
  type Kelime,
  type Seviye,
  type WordNet
} from './kaynak.ts'
import { korBirlestir, korGirdi, modulYaz } from './uret.ts'
import { VARSAYILAN, benzet, type YukAyar } from './yuk.ts'

export const INGILIZCE_HELP = `quizforge ingilizce <alt komut> [seçenekler]

  İngilizce modülünün kaynak hattı. Ham kaynaklar sources/ingilizce/build/ham/ altına iner,
  depoya girmez; kelime defteri sources/ingilizce/kelime/<seviye>.jsonl depoda durur.

  kaynak     kaynakları indir, SHA-256 ile doğrula, künyeyi yaz
  olc        omurgayı say: seviye başına satır, WordNet ve Türkçe karşılık kapsamı
  aday       yazar ajan için aday dosyaları        --seviye A1  --parti 120  --en-cok 8
  denetim    denetçi ajan için kör girdi dosyaları  --seviye A1
  birlestir  yazar + denetçi çıktısını deftere yaz  --seviye A1
  gozden     gözden geçiren ajan için defter partileri  --seviye A1  --parti 320
  kor        soruları kör çözen ajan için şıklı partiler  --seviye A1  --parti 200
  ele        kör çözümde tutmayan soruları ele          --seviye A1
  uret       altı seviyeyi tek modül ve tek .qlmod yap     --surum 0.3.0
  yuk        FSRS tekrar yükü benzetimi            --toplam 29000  --yeni 10,15,25  --tutma 0.9,0.85
`

const ICERIK = new Set(['noun', 'verb', 'adjective', 'adverb'])

export interface Anlam {
  synset: string | null
  tr: string[]
}

export interface YazarSatir {
  no: number
  anlamlar: Anlam[]
}

export interface DenetciSatir {
  no: number
  sira: number
  synset?: string | null
  en?: string[]
}

export interface DefterSatir {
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

function insa(kok: string, ...parca: string[]): string {
  return path.join(kok, 'sources', 'ingilizce', 'build', ...parca)
}

function yaz(dosya: string, veri: unknown): void {
  fs.mkdirSync(path.dirname(dosya), { recursive: true })
  const govde = Array.isArray(veri)
    ? `[\n${veri.map((v) => JSON.stringify(v)).join(',\n')}\n]`
    : JSON.stringify(veri, null, 1)
  fs.writeFileSync(dosya, govde + '\n')
}

function partiler(klasor: string, on: string): string[] {
  if (!fs.existsSync(klasor)) return []
  return fs
    .readdirSync(klasor)
    .filter((d) => d.startsWith(on + '-') && d.endsWith('.json'))
    .sort()
}

function seviyeAl(deger: string | undefined): Seviye {
  const s = (deger ?? '').toLocaleUpperCase('en') as Seviye
  if (!SEVIYELER.includes(s)) throw new Error(`--seviye ${SEVIYELER.join('|')} olmalı`)
  return s
}

function tablo(satirlar: (string | number)[][]): string {
  const en = (satirlar[0] ?? []).map((_, i) =>
    Math.max(...satirlar.map((s) => String(s[i]).length))
  )
  const hucre = (h: string | number, i: number): string =>
    typeof h === 'number' ? String(h).padStart(en[i] ?? 0) : String(h).padEnd(en[i] ?? 0)
  return satirlar.map((s) => s.map(hucre).join('  ').trimEnd()).join('\n')
}

function yuzde(a: number, b: number): string {
  return b === 0 ? '-' : `%${Math.round((100 * a) / b)}`
}

export function karistir<T extends { id: string }>(adaylar: T[], no: number): T[] {
  const anahtar = (a: T): string => createHash('sha256').update(`${no}:${a.id}`).digest('hex')
  return [...adaylar].sort((a, b) => anahtar(a).localeCompare(anahtar(b)))
}

export function yazarDogrula(
  satirlar: YazarSatir[],
  adaylar: { no: number; adaylar: { id: string }[] }[]
): string[] {
  const hata: string[] = []
  const gorulen = new Map(satirlar.map((s) => [s.no, s]))
  for (const a of adaylar) {
    const s = gorulen.get(a.no)
    if (!s || !Array.isArray(s.anlamlar) || s.anlamlar.length === 0) {
      hata.push(`${a.no}: satır yok ya da anlam boş`)
      continue
    }
    if (s.anlamlar.length > 2) hata.push(`${a.no}: en çok iki anlam`)
    for (const an of s.anlamlar) {
      if (
        !Array.isArray(an.tr) ||
        an.tr.length === 0 ||
        an.tr.length > 3 ||
        an.tr.some((t) => typeof t !== 'string' || !t.trim())
      )
        hata.push(`${a.no}: tr bir ile üç arası dolu metin olmalı`)
      if (an.synset !== null && !a.adaylar.some((x) => x.id === an.synset))
        hata.push(`${a.no}: ${an.synset} adaylarda yok`)
      if (an.synset === null && a.adaylar.length > 0 && s.anlamlar.length > 1)
        hata.push(`${a.no}: synset boşken tek anlam olmalı`)
    }
  }
  return hata
}

export function uzlas(
  yazar: Anlam,
  denetci: DenetciSatir | undefined,
  bicimler: string[]
): boolean {
  if (!denetci) return false
  if (yazar.synset !== null) return denetci.synset === yazar.synset
  const en = (denetci.en ?? []).map((x) =>
    x
      .trim()
      .toLocaleLowerCase('en')
      .replace(/^to\s+/, '')
  )
  return bicimler.some((b) => en.includes(b.toLocaleLowerCase('en')))
}

async function kaynak(kok: string): Promise<void> {
  await indir(kok, (s) => console.log(s))
  const satirlar: (string | number)[][] = [['kaynak', 'sha256', 'lisans']]
  for (const k of Object.values(KAYNAKLAR)) satirlar.push([k.ad, k.sha256.slice(0, 16), k.lisans])
  console.log(tablo(satirlar))
  console.log(`olp-en-cefrj işlemi: ${OLP_SURUM}`)
}

function olc(kok: string): void {
  const omurga = omurgaYukle(kok)
  const wn = wordnetYukle(kok)
  const tr = trDizinYukle(kok)
  const satirlar: (string | number)[][] = [
    ['seviye', 'satır', 'içerik', 'yapı', 'wordnet', 'wn%', 'tr aday', 'tr%', 'tr içerik%']
  ]
  const sonuc: Record<string, Record<string, number>> = {}
  const eksik: Record<string, string[]> = {}
  for (const seviye of SEVIYELER) {
    const bolum = omurga.filter((k) => k.seviye === seviye)
    const icerik = bolum.filter((k) => ICERIK.has(k.tur))
    const wnVar = icerik.filter((k) => k.bicimler.some((b) => wn.adaylar(b, k.tur, 1).length > 0))
    const trVar = bolum.filter((k) => trAdaylar(tr, k, 1).length > 0)
    const trIcerik = icerik.filter((k) => trAdaylar(tr, k, 1).length > 0)
    eksik[seviye] = icerik.filter((k) => !wnVar.includes(k)).map((k) => `${k.baslik} (${k.tur})`)
    sonuc[seviye] = {
      satir: bolum.length,
      icerik: icerik.length,
      yapi: bolum.length - icerik.length,
      wordnet: wnVar.length,
      trAday: trVar.length,
      trIcerik: trIcerik.length
    }
    satirlar.push([
      seviye,
      bolum.length,
      icerik.length,
      bolum.length - icerik.length,
      wnVar.length,
      yuzde(wnVar.length, icerik.length),
      trVar.length,
      yuzde(trVar.length, bolum.length),
      yuzde(trIcerik.length, icerik.length)
    ])
  }
  const t = (a: string): number => Object.values(sonuc).reduce((x, s) => x + (s[a] ?? 0), 0)
  satirlar.push([
    'toplam',
    t('satir'),
    t('icerik'),
    t('yapi'),
    t('wordnet'),
    yuzde(t('wordnet'), t('icerik')),
    t('trAday'),
    yuzde(t('trAday'), t('satir')),
    yuzde(t('trIcerik'), t('icerik'))
  ])
  console.log(tablo(satirlar))
  yaz(insa(kok, 'olcum.json'), { sonuc, wordnetEksik: eksik })
  console.log(
    `\nyazıldı: sources/ingilizce/build/olcum.json (WordNet'te bulunmayan içerik sözcükleri dahil)`
  )
}

function adayUret(k: Kelime, wn: WordNet, enCok: number): ReturnType<WordNet['adaylar']> {
  for (const b of k.bicimler) {
    const a = wn.adaylar(b, k.tur, enCok)
    if (a.length > 0) return a
  }
  return []
}

function aday(kok: string, seviye: Seviye, parti: number, enCok: number): void {
  const bolum = omurgaYukle(kok).filter((k) => k.seviye === seviye)
  const wn = wordnetYukle(kok)
  const tr = trDizinYukle(kok)
  const on = seviye.toLocaleLowerCase('en')
  const klasor = insa(kok, 'aday')
  for (const eski of partiler(klasor, on)) fs.rmSync(path.join(klasor, eski))
  const satirlar = bolum.map((k) => ({
    no: k.no,
    baslik: k.bicimler.join(' / '),
    tur: k.tur,
    seviye: k.seviye,
    adaylar: adayUret(k, wn, enCok),
    wiktionary: trAdaylar(tr, k, 6)
  }))
  let n = 0
  for (let i = 0; i < satirlar.length; i += parti) {
    n += 1
    yaz(path.join(klasor, `${on}-${String(n).padStart(2, '0')}.json`), satirlar.slice(i, i + parti))
  }
  console.log(
    `${seviye}: ${satirlar.length} satır, ${n} parti → sources/ingilizce/build/aday/${on}-NN.json`
  )
  console.log(
    `adaysız (yapı sözcüğü ya da WordNet'te yok): ${satirlar.filter((s) => s.adaylar.length === 0).length}`
  )
}

interface AdaySatir {
  no: number
  baslik: string
  tur: string
  seviye: Seviye
  adaylar: { id: string; tanim: string; uyeler: string[] }[]
  wiktionary: { tr: string; glos: string }[]
}

function oku<T>(dosya: string): T {
  return JSON.parse(fs.readFileSync(dosya, 'utf8')) as T
}

function denetim(kok: string, seviye: Seviye): void {
  const on = seviye.toLocaleLowerCase('en')
  let toplam = 0
  let hatali = 0
  for (const d of partiler(insa(kok, 'aday'), on)) {
    const adaylar = oku<AdaySatir[]>(insa(kok, 'aday', d))
    const defter = insa(kok, 'defter', d)
    if (!fs.existsSync(defter)) {
      console.log(`${d}: yazar çıktısı yok, atlandı`)
      continue
    }
    const yazar = oku<YazarSatir[]>(defter)
    const hata = yazarDogrula(yazar, adaylar)
    if (hata.length > 0) {
      hatali += 1
      console.log(`${d}: ${hata.length} hata\n  ${hata.slice(0, 10).join('\n  ')}`)
      continue
    }
    const yazarNo = new Map(yazar.map((y) => [y.no, y]))
    const girdi = adaylar.flatMap((a) =>
      (yazarNo.get(a.no) as YazarSatir).anlamlar.map((an, sira) => ({
        no: a.no,
        sira,
        tur: a.tur,
        tr: an.tr,
        adaylar:
          an.synset === null
            ? []
            : karistir(a.adaylar, a.no).map((x) => ({ id: x.id, tanim: x.tanim }))
      }))
    )
    toplam += girdi.length
    yaz(insa(kok, 'denetim', 'girdi', d), girdi)
  }
  console.log(
    `${seviye}: ${toplam} anlam denetçi girdisine yazıldı → sources/ingilizce/build/denetim/girdi/`
  )
  if (hatali > 0) process.exitCode = 1
}

function birlestir(kok: string, seviye: Seviye): void {
  const on = seviye.toLocaleLowerCase('en')
  const omurga = new Map(
    omurgaYukle(kok)
      .filter((k) => k.seviye === seviye)
      .map((k) => [k.no, k])
  )
  const wn = wordnetYukle(kok)
  const hakemDosya = insa(kok, 'hakem', `${on}.json`)
  const hakem = new Map(
    (fs.existsSync(hakemDosya)
      ? oku<{ no: number; sira: number; synset: string | null; tr: string[]; tur?: string }[]>(
          hakemDosya
        )
      : []
    ).map((h) => [`${h.no}:${h.sira}`, h])
  )
  const defter: DefterSatir[] = []
  const celiski: unknown[] = []
  let eksikParti = 0
  for (const d of partiler(insa(kok, 'aday'), on)) {
    const yazarDosya = insa(kok, 'defter', d)
    const denetciDosya = insa(kok, 'denetim', 'cikti', d)
    if (!fs.existsSync(yazarDosya) || !fs.existsSync(denetciDosya)) {
      eksikParti += 1
      continue
    }
    const adaylar = new Map(oku<AdaySatir[]>(insa(kok, 'aday', d)).map((a) => [a.no, a]))
    const denetci = new Map(oku<DenetciSatir[]>(denetciDosya).map((x) => [`${x.no}:${x.sira}`, x]))
    for (const y of oku<YazarSatir[]>(yazarDosya)) {
      const k = omurga.get(y.no)
      const a = adaylar.get(y.no)
      if (!k || !a) continue
      const ek: Anlam[] = []
      for (let s = y.anlamlar.length; hakem.has(`${y.no}:${s}`); s += 1)
        ek.push(hakem.get(`${y.no}:${s}`) as Anlam)
      ;[...y.anlamlar, ...ek].forEach((an, sira) => {
        const anahtar = `${y.no}:${sira}`
        const karar = hakem.get(anahtar)
        if (karar && karar.tr.length === 0) return
        const gecti = uzlas(an, denetci.get(anahtar), k.bicimler)
        if (!gecti && !karar) {
          celiski.push({
            no: y.no,
            sira,
            baslik: a.baslik,
            tur: a.tur,
            yazar: an,
            denetci: denetci.get(anahtar) ?? null,
            adaylar: a.adaylar,
            wiktionary: a.wiktionary
          })
          return
        }
        const son = karar ?? an
        const wikt = new Set(a.wiktionary.map((w) => w.tr))
        defter.push({
          baslik: k.baslik,
          tur: karar?.tur ?? k.tur,
          seviye,
          satir: k.no,
          sira,
          synset: son.synset,
          tanim: son.synset ? (wn.synset(son.synset)?.tanim ?? null) : null,
          tr: son.tr,
          koken: son.tr.every((t) => wikt.has(t)) ? 'wiktionary' : 'uretilmis',
          denetim: karar ? 'hakem' : 'gecti'
        })
      })
    }
  }
  defter.sort((a, b) => a.satir - b.satir || a.sira - b.sira)
  const hedef = path.join(kok, 'sources', 'ingilizce', 'kelime', `${on}.jsonl`)
  fs.mkdirSync(path.dirname(hedef), { recursive: true })
  fs.writeFileSync(hedef, defter.map((s) => JSON.stringify(s)).join('\n') + '\n')
  yaz(insa(kok, `celiski-${on}.json`), celiski)
  const basliklar = new Set(defter.map((s) => s.satir)).size
  const say = (f: (s: DefterSatir) => boolean): number => defter.filter(f).length
  console.log(
    tablo([
      ['ölçü', 'değer'],
      ['omurga satırı', omurga.size],
      ['defterdeki başlık', basliklar],
      ['defterdeki anlam', defter.length],
      ['başlık başına anlam', (defter.length / Math.max(1, basliklar)).toFixed(2)],
      ['synset bağlı', say((s) => s.synset !== null)],
      ['yapı sözcüğü (synset yok)', say((s) => s.synset === null)],
      ['köken wiktionary', say((s) => s.koken === 'wiktionary')],
      ['köken üretilmiş', say((s) => s.koken === 'uretilmis')],
      ['denetimden geçti', say((s) => s.denetim === 'gecti')],
      ['hakem kararı', say((s) => s.denetim === 'hakem')],
      ['çelişki (deftere girmedi)', celiski.length],
      ['eksik parti', eksikParti]
    ])
  )
  console.log(
    `\nyazıldı: sources/ingilizce/kelime/${on}.jsonl, çelişkiler: sources/ingilizce/build/celiski-${on}.json`
  )
}

function gozden(kok: string, seviye: Seviye, parti: number): void {
  const on = seviye.toLocaleLowerCase('en')
  const girdi = fs
    .readFileSync(path.join(kok, 'sources', 'ingilizce', 'kelime', `${on}.jsonl`), 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((s) => JSON.parse(s) as DefterSatir)
    .map((s) => ({
      no: s.satir,
      sira: s.sira,
      baslik: s.baslik,
      tur: s.tur,
      tr: s.tr,
      tanim: s.tanim
    }))
  let n = 0
  for (let i = 0; i < girdi.length; i += parti) {
    n += 1
    const ad = `${on}-${String(n).padStart(2, '0')}.json`
    yaz(insa(kok, 'gozden', 'girdi', ad), girdi.slice(i, i + parti))
  }
  console.log(
    `${seviye}: ${girdi.length} anlam, ${n} parti → sources/ingilizce/build/gozden/girdi/`
  )
}

function sayilar(deger: string | undefined, varsayilan: number[]): number[] {
  if (!deger) return varsayilan
  const s = deger.split(',').map(Number)
  if (s.some((x) => !Number.isFinite(x) || x <= 0))
    throw new Error(`sayı listesi bekleniyordu: ${deger}`)
  return s
}

function yuk(kok: string, v: Record<string, string | boolean | undefined>): void {
  const taban: Partial<YukAyar> = {
    toplam: Number(v.toplam ?? VARSAYILAN.toplam),
    merdivenPay: Number(v['merdiven-pay'] ?? VARSAYILAN.merdivenPay),
    merdivenBoy: Number(v['merdiven-boy'] ?? VARSAYILAN.merdivenBoy),
    ilkBasari: Number(v['ilk-basari'] ?? VARSAYILAN.ilkBasari),
    saniye: Number(v.saniye ?? VARSAYILAN.saniye)
  }
  const sonuclar = []
  const ozet: (string | number)[][] = [
    [
      'yeni/gün',
      'tutma',
      'askı',
      'bitiş günü',
      'yıl',
      'tepe cevap/gün',
      'tepe dk/gün',
      'tepe günü',
      'toplam cevap'
    ]
  ]
  for (const yeni of sayilar(v.yeni as string | undefined, [10, 15, 25]))
    for (const tutma of sayilar(v.tutma as string | undefined, [0.9, 0.85]))
      for (const aski of [false, true]) {
        const s = benzet({ ...taban, yeni, tutma, aski })
        sonuclar.push(s)
        ozet.push([
          yeni,
          tutma,
          aski ? 'var' : 'yok',
          s.bitisGunu,
          (s.bitisGunu / 365).toFixed(1),
          s.tepe.tekrar,
          s.tepe.dakika,
          s.tepe.gun,
          s.toplamCevap
        ])
      }
  console.log(tablo(ozet))
  for (const s of sonuclar) {
    console.log(
      `\nyeni ${s.ayar.yeni}/gün · tutma ${s.ayar.tutma} · askı ${s.ayar.aski ? 'var' : 'yok'}`
    )
    console.log(
      tablo([
        ['gün', 'cevap/gün', 'dk/gün', 'etkin kart', 'askıda'],
        ...s.noktalar.map((n) => [n.gun, n.tekrar, n.dakika, n.etkin, n.askida])
      ])
    )
  }
  yaz(insa(kok, 'yuk.json'), sonuclar)
  console.log(`\nyazıldı: sources/ingilizce/build/yuk.json`)
}

export async function ingilizce(argv: string[], kok: string): Promise<void> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      help: { type: 'boolean' },
      seviye: { type: 'string' },
      parti: { type: 'string' },
      surum: { type: 'string' },
      'en-cok': { type: 'string' },
      toplam: { type: 'string' },
      yeni: { type: 'string' },
      tutma: { type: 'string' },
      'merdiven-pay': { type: 'string' },
      'merdiven-boy': { type: 'string' },
      'ilk-basari': { type: 'string' },
      saniye: { type: 'string' }
    }
  })
  const alt = positionals[0]
  if (values.help || !alt) {
    console.log(INGILIZCE_HELP)
    return
  }
  if (alt === 'kaynak') await kaynak(kok)
  else if (alt === 'olc') olc(kok)
  else if (alt === 'aday')
    aday(kok, seviyeAl(values.seviye), Number(values.parti ?? 120), Number(values['en-cok'] ?? 8))
  else if (alt === 'denetim') denetim(kok, seviyeAl(values.seviye))
  else if (alt === 'birlestir') birlestir(kok, seviyeAl(values.seviye))
  else if (alt === 'gozden') gozden(kok, seviyeAl(values.seviye), Number(values.parti ?? 320))
  else if (alt === 'kor') korGirdi(kok, seviyeAl(values.seviye), Number(values.parti ?? 200))
  else if (alt === 'ele') korBirlestir(kok, seviyeAl(values.seviye))
  else if (alt === 'uret') modulYaz(kok, values.surum ?? '0.3.0')
  else if (alt === 'yuk') yuk(kok, values)
  else throw new Error(`bilinmeyen alt komut: ${alt}\n\n${INGILIZCE_HELP}`)
}
