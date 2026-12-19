import fs from 'node:fs'
import path from 'node:path'
import { parseArgs } from 'node:util'
import { karistir } from '../ingilizce/komut.ts'
import {
  KAYNAKLAR,
  SEVIYELER,
  TURLER,
  adaySec,
  indir,
  seviyeBul,
  siklikYukle,
  siraBul,
  sozlukYukle,
  vikisozlukYukle,
  type Seviye
} from './kaynak.ts'
import { korBirlestir, korGirdi, modulYaz, type Satir } from './uret.ts'

export const ARAPCA_HELP = `quizforge arapca <alt komut> [seçenekler]

  Arapça modülünün kaynak hattı. Ham kaynaklar sources/arapca/build/ham/ altına iner,
  depoya girmez; kelime defteri sources/arapca/kelime/<seviye>.jsonl depoda durur.

  kaynak     kaynakları indir, SHA-256 ile doğrula
  aday       yazar ajan için aday dosyaları (altı seviye birden)  --parti 120  --en-cok 8
  denetim    denetçi ajan için kör girdi dosyaları
  birlestir  yazar + denetçi çıktısını deftere yaz
  kor        dil bilgisi sorularını kör çözen ajan için partiler   --parti 200
  ele        kör çözümde tutmayan soruları ele
  uret       altı seviyeyi tek modül ve tek .qlmod yap             --surum 0.1.0
`

export interface AdaySatir {
  no: number
  yazim: string
  seviye: Seviye
  sira: number
  adaylar: {
    id: string
    bicim: string
    okunus: string
    tur: string
    glos: string
    ornek?: { ar: string; okunus: string | null; en: string | null }
  }[]
  vikisozluk: string[]
}

export interface YazarSatir {
  no: number
  anlamlar: { aday: string; tr: string[]; ornek_tr?: string }[]
}

export interface DenetciSatir {
  no: number
  sira: number
  aday: string | null
}

function insa(kok: string, ...parca: string[]): string {
  return path.join(kok, 'sources', 'arapca', 'build', ...parca)
}

function yaz(dosya: string, veri: unknown[]): void {
  fs.mkdirSync(path.dirname(dosya), { recursive: true })
  fs.writeFileSync(dosya, `[\n${veri.map((v) => JSON.stringify(v)).join(',\n')}\n]\n`)
}

function oku<T>(dosya: string): T {
  return JSON.parse(fs.readFileSync(dosya, 'utf8')) as T
}

function partiler(klasor: string): string[] {
  if (!fs.existsSync(klasor)) return []
  return fs
    .readdirSync(klasor)
    .filter((d) => d.endsWith('.json'))
    .sort()
}

async function aday(kok: string, parti: number, enCok: number): Promise<void> {
  const sira = siklikYukle(kok)
  const sozluk = await sozlukYukle(kok, sira)
  const viki = vikisozlukYukle(kok)
  const omurga = [...sozluk.entries()]
    .map(([yazim, girisler]) => ({ yazim, girisler, sira: siraBul(sira, yazim) as number }))
    .sort((a, b) => a.sira - b.sira || a.yazim.localeCompare(b.yazim, 'ar'))
  const klasor = insa(kok, 'aday')
  fs.rmSync(klasor, { recursive: true, force: true })
  const satirlar: AdaySatir[] = omurga.map((o, i) => ({
    no: i + 1,
    yazim: o.yazim,
    seviye: seviyeBul(i),
    sira: o.sira,
    adaylar: adaySec(o.girisler, enCok).map((a, k) => ({
      id: `a${k + 1}`,
      bicim: a.bicim,
      okunus: a.okunus,
      tur: TURLER[a.tur] as string,
      glos: a.glos,
      ...(a.ornek ? { ornek: a.ornek } : {})
    })),
    vikisozluk: viki.get(o.yazim) ?? []
  }))
  for (const seviye of SEVIYELER) {
    const bolum = satirlar.filter((s) => s.seviye === seviye)
    const on = seviye.toLocaleLowerCase('en')
    let n = 0
    for (let i = 0; i < bolum.length; i += parti) {
      n += 1
      yaz(path.join(klasor, `${on}-${String(n).padStart(2, '0')}.json`), bolum.slice(i, i + parti))
    }
    console.log(`${seviye}: ${bolum.length} yazım, ${n} parti`)
  }
  console.log(`toplam ${satirlar.length} yazım → sources/arapca/build/aday/`)
}

export function yazarDogrula(satirlar: YazarSatir[], adaylar: AdaySatir[]): string[] {
  const hata: string[] = []
  const gorulen = new Map(satirlar.map((s) => [s.no, s]))
  for (const a of adaylar) {
    const s = gorulen.get(a.no)
    if (!s || !Array.isArray(s.anlamlar)) {
      hata.push(`${a.no}: satır yok`)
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
      if (!a.adaylar.some((x) => x.id === an.aday)) hata.push(`${a.no}: ${an.aday} adaylarda yok`)
    }
  }
  return hata
}

function denetim(kok: string): void {
  let toplam = 0
  let hatali = 0
  fs.rmSync(insa(kok, 'denetim', 'girdi'), { recursive: true, force: true })
  for (const d of partiler(insa(kok, 'aday'))) {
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
        tr: an.tr,
        adaylar: karistir(a.adaylar, a.no).map((x) => ({ id: x.id, tur: x.tur, glos: x.glos }))
      }))
    )
    toplam += girdi.length
    yaz(insa(kok, 'denetim', 'girdi', d), girdi)
  }
  console.log(`${toplam} anlam denetçi girdisine yazıldı → sources/arapca/build/denetim/girdi/`)
  if (hatali > 0) process.exitCode = 1
}

export function uzlas(
  yazar: string,
  denetci: string | null | undefined,
  adaylar: AdaySatir['adaylar']
): boolean {
  if (!denetci) return false
  if (denetci === yazar) return true
  const y = adaylar.find((a) => a.id === yazar)
  const d = adaylar.find((a) => a.id === denetci)
  return !!y && !!d && y.bicim === d.bicim && y.tur === d.tur
}

function birlestir(kok: string): void {
  const defter: Satir[] = []
  const celiski: unknown[] = []
  let eksikParti = 0
  let bos = 0
  for (const d of partiler(insa(kok, 'aday'))) {
    const yazarDosya = insa(kok, 'defter', d)
    const denetciDosya = insa(kok, 'denetim', 'cikti', d)
    if (!fs.existsSync(yazarDosya) || !fs.existsSync(denetciDosya)) {
      eksikParti += 1
      continue
    }
    const adaylar = new Map(oku<AdaySatir[]>(insa(kok, 'aday', d)).map((a) => [a.no, a]))
    const denetci = new Map(oku<DenetciSatir[]>(denetciDosya).map((x) => [`${x.no}:${x.sira}`, x]))
    for (const y of oku<YazarSatir[]>(yazarDosya)) {
      const a = adaylar.get(y.no)
      if (!a) continue
      if (y.anlamlar.length === 0) bos += 1
      y.anlamlar.forEach((an, sira) => {
        const secilen = a.adaylar.find((x) => x.id === an.aday)
        if (!secilen) return
        const karar = denetci.get(`${y.no}:${sira}`)
        if (!uzlas(an.aday, karar?.aday, a.adaylar)) {
          celiski.push({ no: y.no, sira, yazim: a.yazim, yazar: an, denetci: karar?.aday ?? null })
          return
        }
        defter.push({
          yazim: a.yazim,
          bicim: secilen.bicim,
          okunus: secilen.okunus,
          tur: secilen.tur,
          seviye: a.seviye,
          satir: y.no,
          sira,
          siklik: a.sira,
          glos: secilen.glos,
          tr: an.tr.map((t) => t.trim()),
          ornek:
            secilen.ornek && an.ornek_tr?.trim()
              ? { ar: secilen.ornek.ar, okunus: secilen.ornek.okunus, tr: an.ornek_tr.trim() }
              : null,
          denetim: 'gecti'
        })
      })
    }
  }
  defter.sort((a, b) => a.satir - b.satir || a.sira - b.sira)
  const klasor = path.join(kok, 'sources', 'arapca', 'kelime')
  fs.mkdirSync(klasor, { recursive: true })
  for (const seviye of SEVIYELER) {
    const bolum = defter.filter((s) => s.seviye === seviye)
    fs.writeFileSync(
      path.join(klasor, `${seviye.toLocaleLowerCase('en')}.jsonl`),
      bolum.map((s) => JSON.stringify(s)).join('\n') + (bolum.length ? '\n' : '')
    )
    console.log(
      `${seviye}: ${new Set(bolum.map((s) => s.satir)).size} yazım, ${bolum.length} anlam, ${bolum.filter((s) => s.ornek).length} örnek`
    )
  }
  yaz(insa(kok, 'celiski.json'), celiski)
  console.log(
    `toplam ${defter.length} anlam; çelişki ${celiski.length} (deftere girmedi), yazarın boş bıraktığı ${bos}, eksik parti ${eksikParti}`
  )
  console.log(
    `künye: ${Object.values(KAYNAKLAR)
      .map((k) => `${k.ad} [${k.lisans}]`)
      .join('; ')}`
  )
}

export async function arapca(argv: string[], kok: string): Promise<void> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      help: { type: 'boolean' },
      parti: { type: 'string' },
      surum: { type: 'string' },
      'en-cok': { type: 'string' }
    }
  })
  const alt = positionals[0]
  if (values.help || !alt) {
    console.log(ARAPCA_HELP)
    return
  }
  if (alt === 'kaynak') await indir(kok, (s) => console.log(s))
  else if (alt === 'aday')
    await aday(kok, Number(values.parti ?? 120), Number(values['en-cok'] ?? 8))
  else if (alt === 'denetim') denetim(kok)
  else if (alt === 'birlestir') birlestir(kok)
  else if (alt === 'kor') korGirdi(kok, Number(values.parti ?? 200))
  else if (alt === 'ele') korBirlestir(kok)
  else if (alt === 'uret') modulYaz(kok, values.surum ?? '0.1.0')
  else throw new Error(`bilinmeyen alt komut: ${alt}\n\n${ARAPCA_HELP}`)
}
