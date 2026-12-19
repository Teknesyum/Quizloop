import fs from 'node:fs'
import path from 'node:path'
import type { Question } from '../../../../src/shared/schema/question.ts'
import {
  ANAHTAR,
  buyukBas,
  dilbilgisiSorulari,
  harmanla,
  korEle,
  kuralCoz,
  ozet,
  paketYaz,
  seviyeBolumu,
  sirala,
  type HamSoru
} from '../ingilizce/uret.ts'
import { KAYNAKLAR, SEVIYELER, type Seviye } from './kaynak.ts'
import { ARAPCA_OTURUM, ARAPCA_STANDART, kuralAnlatimlari } from './anlatim.ts'
import { trOkunus } from './okunus.ts'

export interface Satir {
  yazim: string
  bicim: string
  okunus: string
  tur: string
  seviye: Seviye
  satir: number
  sira: number
  siklik: number
  glos: string
  tr: string[]
  ornek: { ar: string; okunus: string | null; tr: string } | null
  denetim: 'gecti' | 'hakem'
}

export const BOLUMLER = [
  'Kelime',
  'Yazı Ve Okuma',
  'İsim Ve Sıfat',
  'Fiil Ve Zaman',
  'Cümle Yapısı',
  'Harf-i Cer, Edat Ve Bağlaç',
  'Kalıp, Deyim Ve Kayıt',
  'İleri Sarf Ve Nahiv'
]

const KURAL_KLASOR = 'sources/arapca/dilbilgisi'
const ICERIK = new Set(['isim', 'fiil', 'sıfat', 'zarf'])

function ilkBuyuk(metin: string): string {
  return metin.replace(/\p{L}/u, (h) => h.toLocaleUpperCase('tr'))
}

function grup(tur: string): string {
  return ICERIK.has(tur) ? tur : 'yapi'
}

export function kelimeSorulari(defter: Satir[], modul: string): Question[] {
  const karsiliklar = new Map<string, Set<string>>()
  for (const s of defter) {
    const kume = karsiliklar.get(s.yazim) ?? new Set<string>()
    s.tr.forEach((t) => kume.add(t.toLocaleLowerCase('tr')))
    karsiliklar.set(s.yazim, kume)
  }
  const havuz = new Map<string, Satir[]>()
  for (const s of defter) havuz.set(grup(s.tur), [...(havuz.get(grup(s.tur)) ?? []), s])
  const sorular: Question[] = []
  for (const s of defter) {
    const id = `${modul}-k-${s.satir}-${s.sira}`
    const dogru = s.tr.join(', ')
    const yasak = karsiliklar.get(s.yazim) ?? new Set<string>()
    const gorulen = new Set([dogru.toLocaleLowerCase('tr')])
    const celdirici: Satir[] = []
    const anahtar = (x: Satir): string => `${id}|${x.satir}-${x.sira}`
    for (const a of [
      ...sirala(havuz.get(grup(s.tur)) ?? [], anahtar),
      ...sirala(defter, anahtar)
    ]) {
      const metin = a.tr.join(', ').toLocaleLowerCase('tr')
      if (a.yazim === s.yazim) continue
      if (a.tr.some((t) => yasak.has(t.toLocaleLowerCase('tr'))) || gorulen.has(metin)) continue
      gorulen.add(metin)
      celdirici.push(a)
      if (celdirici.length === 3) break
    }
    if (celdirici.length < 3) throw new Error(`${s.bicim}: üç çeldirici bulunamadı`)
    const siklar = sirala(
      [{ md: dogru, ar: s, dogru: true }].concat(
        celdirici.map((a) => ({ md: a.tr.join(', '), ar: a, dogru: false }))
      ),
      (x) => `${id}|şık|${x.md}`
    )
    const turTr = buyukBas(s.tur, 'tr')
    const distractors: Partial<Record<(typeof ANAHTAR)[number], string>> = {}
    siklar.forEach((x, i) => {
      if (!x.dogru)
        distractors[ANAHTAR[i] as (typeof ANAHTAR)[number]] =
          `“${x.ar.bicim}” sözcüğünün karşılığıdır.`
    })
    sorular.push(
      ozet({
        id,
        conceptId: `${s.bicim}/${s.tur}/${s.sira}`,
        stem: {
          md: `**${s.bicim}** [${buyukBas(trOkunus(s.okunus), 'tr')}] *(${turTr})*\n\nTürkçe karşılığı hangisi?`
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
              `**${s.bicim}** (${turTr}): ${buyukBas(dogru, 'tr')}` +
              `\n\nOkunuş: [${buyukBas(trOkunus(s.okunus), 'tr')}]` +
              `\n\n*İngilizce: ${s.glos}*` +
              (s.ornek
                ? `\n\nÖrnek: ${s.ornek.ar}${s.ornek.okunus ? ` [${ilkBuyuk(trOkunus(s.ornek.okunus))}]` : ''} — ${ilkBuyuk(s.ornek.tr)}`
                : '')
          }
        ],
        source: {
          file: `${KAYNAKLAR.sozluk.ad}, madde ${s.yazim}`,
          pages: [1, 1] as [number, number],
          quote: s.glos,
          chapter: `1 ${BOLUMLER[0] as string}`
        },
        difficulty: s.sira === 0 ? 'kolay' : 'orta',
        tags: ['kol:anlam-tanima', `tur:${s.tur}`],
        vurgu: [],
        deleted: false
      })
    )
  }
  return sorular
}

interface Kurulu {
  modul: string
  kelime: Question[]
  dilbilgisi: Question[][]
  kuralSayisi: number
  hatalar: string[]
  soruDir: string
}

type Ornek = NonNullable<Satir['ornek']>

let ornekOnbellek: Map<string, Ornek> | null = null

function yaziliOrnekler(kok: string): Map<string, Ornek> {
  if (ornekOnbellek) return ornekOnbellek
  const dosya = path.join(kok, 'sources', 'arapca', 'kelime', 'ornek.jsonl')
  const harita = new Map<string, Ornek>()
  if (fs.existsSync(dosya))
    for (const satir of fs.readFileSync(dosya, 'utf8').split('\n')) {
      if (!satir.trim()) continue
      const { k, ar, okunus, tr } = JSON.parse(satir) as Ornek & { k: string }
      harita.set(k, { ar, okunus, tr })
    }
  ornekOnbellek = harita
  return harita
}

function defterOku(kok: string, seviye: Seviye): Satir[] {
  const dosya = path.join(
    kok,
    'sources',
    'arapca',
    'kelime',
    `${seviye.toLocaleLowerCase('en')}.jsonl`
  )
  if (!fs.existsSync(dosya)) return []
  const yazili = yaziliOrnekler(kok)
  return fs
    .readFileSync(dosya, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((s) => JSON.parse(s) as Satir)
    .map((s) => ({
      ...s,
      ornek: s.ornek ?? yazili.get(`${s.seviye}|${s.satir}|${s.sira}`) ?? null
    }))
}

function kur(kok: string, seviye: Seviye, kelimeli: boolean): Kurulu {
  const on = seviye.toLocaleLowerCase('en')
  const modul = `arapca-${on}`
  const kuralDir = path.join(kok, KURAL_KLASOR)
  const soruDir = path.join(kok, 'sources', 'arapca', 'build', 'soru', on)
  const kurallar = (fs.existsSync(kuralDir) ? fs.readdirSync(kuralDir) : [])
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
    const r = dilbilgisiSorulari(
      k,
      JSON.parse(fs.readFileSync(dosya, 'utf8')) as HamSoru[],
      modul,
      { klasor: KURAL_KLASOR, bolumler: BOLUMLER }
    )
    hatalar.push(...r.hatalar)
    dilbilgisi.push(r.sorular)
  }
  return {
    modul,
    kelime: kelimeli ? kelimeSorulari(defterOku(kok, seviye), modul) : [],
    dilbilgisi,
    kuralSayisi: kurallar.length,
    hatalar,
    soruDir
  }
}

export function korGirdi(kok: string, parti: number): void {
  const dir = path.join(kok, 'sources', 'arapca', 'build', 'kor', 'girdi')
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const hatalar: string[] = []
  const hepsi = SEVIYELER.flatMap((seviye) => {
    const k = kur(kok, seviye, false)
    hatalar.push(...k.hatalar)
    return k.dilbilgisi.flat()
  })
    .filter((q) => q.kind === 'coktan-secmeli')
    .map((q) => ({
      id: q.id,
      govde: q.stem.md,
      siklar: Object.fromEntries(q.choices.map((c) => [c.key, c.md]))
    }))
  let n = 0
  for (let i = 0; i < hepsi.length; i += parti) {
    n += 1
    fs.writeFileSync(
      path.join(dir, `kor-${String(n).padStart(2, '0')}.json`),
      `[\n${hepsi
        .slice(i, i + parti)
        .map((x) => JSON.stringify(x))
        .join(',\n')}\n]\n`
    )
  }
  hatalar.forEach((h) => console.log(`uyarı: ${h}`))
  console.log(
    `${hepsi.length} çoktan seçmeli dil bilgisi sorusu, ${n} parti → ${path.relative(kok, dir)}`
  )
}

function elenenDosya(kok: string): string {
  return path.join(kok, 'sources', 'arapca', 'build', 'kor', 'elenen.json')
}

export function korBirlestir(kok: string): void {
  const dir = path.join(kok, 'sources', 'arapca', 'build', 'kor', 'cikti')
  const cevaplar = (fs.existsSync(dir) ? fs.readdirSync(dir) : [])
    .filter((d) => d.endsWith('.json'))
    .flatMap(
      (d) =>
        JSON.parse(fs.readFileSync(path.join(dir, d), 'utf8')) as {
          id: string
          cevap: string | null
        }[]
    )
  const hepsi = SEVIYELER.flatMap((seviye) => kur(kok, seviye, false).dilbilgisi.flat())
  const r = korEle(hepsi, cevaplar)
  fs.writeFileSync(elenenDosya(kok), JSON.stringify(r.elenen, null, 1) + '\n')
  const mcq = hepsi.filter((q) => q.kind === 'coktan-secmeli').length
  console.log(
    `${mcq} soru, çözülen ${mcq - r.eksik.length}, elenen ${r.elenen.length}, oran %${((100 * r.elenen.length) / Math.max(1, mcq - r.eksik.length)).toFixed(1)}`
  )
}

export function modulYaz(kok: string, surum: string): void {
  const modul = 'arapca'
  const hatalar: string[] = []
  const sorular: Question[] = []
  const elenen = new Set(
    fs.existsSync(elenenDosya(kok))
      ? (JSON.parse(fs.readFileSync(elenenDosya(kok), 'utf8')) as string[])
      : []
  )
  let kelimeSayisi = 0
  let dilbilgisiSayisi = 0
  let kuralSayisi = 0
  for (const seviye of SEVIYELER) {
    const k = kur(kok, seviye, true)
    const dilbilgisi = k.dilbilgisi.map((d) => d.filter((q) => !elenen.has(q.id)))
    const parca = harmanla(k.kelime, dilbilgisi).map((q) => seviyeBolumu(seviye, q))
    sorular.push(...parca)
    hatalar.push(...k.hatalar)
    kelimeSayisi += k.kelime.length
    dilbilgisiSayisi += dilbilgisi.flat().length
    kuralSayisi += dilbilgisi.length
    console.log(
      `${seviye}: ${parca.length} soru (${k.kelime.length} kelime, ${dilbilgisi.flat().length} dil bilgisi, ${dilbilgisi.length}/${k.kuralSayisi} kural)`
    )
  }
  const anlatimlar = kuralAnlatimlari(kok)
  const donuk = sorular.map((q) => {
    const a = anlatimlar.get(q.conceptId)
    return a ? ({ ...q, anlatim: a } as Question) : q
  })
  const { paket, blok } = paketYaz(kok, donuk, {
    id: modul,
    standart: ARAPCA_STANDART,
    sessionSize: ARAPCA_OTURUM,
    name: 'Arapça',
    version: surum,
    description: `Altı düzey: ${kelimeSayisi} kelime kartı (harekeli yazım, okunuş, Türkçe karşılık) ve ${kuralSayisi} kuraldan ${dilbilgisiSayisi} dil bilgisi sorusu. Düzeyler sıklık sırasından türetilmiştir. Kural sorunun çözümünde öğretilir.`,
    tags: ['arapca'],
    source: { title: `${KAYNAKLAR.sozluk.ad}; ${KAYNAKLAR.siklik.ad}; kural dosyaları` }
  })
  hatalar.forEach((h) => console.log(`uyarı: ${h}`))
  console.log(
    `toplam: ${sorular.length} soru (${kelimeSayisi} kelime, ${dilbilgisiSayisi} dil bilgisi, ${kuralSayisi} kural), ${elenen.size} elenen, ${blok} blok, ${hatalar.length} uyarı`
  )
  console.log(`paket: ${path.relative(kok, paket)}`)
}
