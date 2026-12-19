import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { z } from 'zod'
import { parse } from 'yaml'
import { okuHepsi, parcalaYaz, yaz } from '../antimikrobiyal/komut.ts'
import { CikarimCiktisi, HakemKarari, KorCiktisi, type Bulgu } from '../antimikrobiyal/denetim.ts'
import {
  bolgeAnahtari,
  bolumHedefi,
  defterDenetle,
  defterYukle,
  kavramHedefleri,
  type Kavram
} from './defter.ts'
import { alintiAra, kitapYukle, type Kitap } from './kitap.ts'
import { paketle } from './paketle.ts'
import {
  BASAMAK_ADI,
  HamSoru,
  ajanDenetle,
  cikarimGirdisi,
  korGirdisi,
  oncekiHalkalar,
  ogrenimBulgulari,
  oranBulgulari,
  soruDenetle,
  zincirBulgulari
} from './soru.ts'
import { KATMAN_ADI, bolumBasligi, haritaDenetle, yapiYukle, yol, type Bolum, type Yapi } from './yapi.ts'

export const ANESTEZI_HELP = `quizforge anestezi <alt komut> [seçenekler]

  Anestezi bitirme sınavı modülünün hattı (karar 0036). Bölümler müfredat yeterliklerinden
  kurulur (sources/anestezi-bitirme/yeterlik.yaml), kavramlar kavram/<bölüm>.yaml, ham
  sorular build/soru/<bölüm>/<kavram>.json, denetim çıktıları build/denetim/<bölüm>/.

  harita     yeterlik haritasını müfredatla karşılaştır, bölüm başına hedefi yaz
  sayfa      kitabın PDF sayfalarının metnini yaz          <ilk> [son]
  ara        bir alıntının hangi PDF sayfasında geçtiğini bul  "alıntı"
  sekil      sayfa aralığındaki şekillerin bölgesini çıkar  --bolum id | <ilk> <son>
  defter     kavram defterini doğrula                      --bolum id
  gorev      yazar ajanı için bölüm görevini yaz            --bolum id
  denetle    bölümün ham sorularını denetle                 --bolum id  --kavram id
  paketle    temiz soruları modüle ve .qlmod paketine çevir  --surum 0.1.0  --kitapsiz
  durum      bölüm başına kavram, ham, temiz ve hedef

  denetle; alıntıyı, sayıları, yazım kurallarını, çeldirici alıntısını, kavram sahipliğini
  ve şekil bölgesini denetler, kör çözücü ve çıkarım girdilerini 50'lik parçalarla yazar,
  kor-cikti*.json ve cikarim-cikti*.json varsa rapora katar ve temiz.json'u yazar. Kör
  çözüm uyuşmazlığı %10'u aşarsa parti geri döner. paketle yalnız soruların ve anlatımların
  başvurduğu kitap bölümlerini pakete gömer.
`

export const KOR_ESIGI = 0.1
const PY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../py')

function bolumAl(y: Yapi, id: string | undefined): Bolum {
  const b = y.bolumler.find((x) => x.id === id)
  if (!b) throw new Error(`--bolum geçerli bir bölüm olmalı: ${y.bolumler.map((x) => x.id).join(', ')}`)
  return b
}

export function sekilleriYukle(y: Yapi): Set<string> | null {
  const anahtar = new Set<string>()
  const dir = yol(y, 'build', 'sekil')
  if (fs.existsSync(dir))
    for (const d of fs.readdirSync(dir)) {
      const f = path.join(dir, d, 'index.json')
      if (!fs.existsSync(f)) continue
      for (const s of JSON.parse(fs.readFileSync(f, 'utf8')) as { pdfSayfa: number; bbox: number[] }[])
        anahtar.add(bolgeAnahtari({ pdfSayfa: s.pdfSayfa, bbox: s.bbox as [number, number, number, number] }))
    }
  return anahtar.size ? anahtar : null
}

export function hocalarYukle(y: Yapi): string[] | undefined {
  const dosya = yol(y, 'hocalar.yaml')
  if (!fs.existsSync(dosya)) return undefined
  const m = z
    .object({ juri: z.array(z.object({ ad: z.string().min(1) })).min(1) })
    .parse(parse(fs.readFileSync(dosya, 'utf8')))
  return m.juri.map((h) => h.ad)
}

function haritaKomutu(y: Yapi): number {
  const hatalar = haritaDenetle(y.bolumler, y.yeterlikler)
  let toplam = 0
  for (const b of y.bolumler) {
    const h = bolumHedefi(b)
    toplam += h
    console.log(`${bolumBasligi(y.bolumler, b).padEnd(40)} ${String(b.yeterlik.length).padStart(3)} yeterlik  hedef ${h}`)
  }
  for (const h of hatalar) console.log(`HATA ${h}`)
  const say = (k: number): number => y.bolumler.filter((b) => b.katman === k).flatMap((b) => b.yeterlik).length
  console.log(
    `\n${y.bolumler.length} bölüm, ${[1, 2, 3, 4].map((k) => `${KATMAN_ADI[k as 1]} ${say(k)}`).join(', ')}, hedef ${toplam} soru, ${hatalar.length} hata`
  )
  return hatalar.length ? 1 : 0
}

function sayfaKomutu(kitap: Kitap, ilk: string | undefined, son: string | undefined): number {
  const a = Number(ilk)
  const b = Number(son ?? ilk)
  if (!a || !b) throw new Error('sayfa <ilk> [son] ister')
  for (let p = a; p <= b; p++) console.log(`=== PDF ${p} ===\n${kitap.get(p) ?? ''}\n`)
  return 0
}

function araKomutu(kitap: Kitap, alinti: string | undefined): number {
  if (!alinti) throw new Error('ara "alıntı" ister')
  const yerler = alintiAra(kitap, alinti)
  console.log(yerler.length ? yerler.join(', ') : 'bulunamadı')
  return yerler.length ? 0 : 1
}

function sekilKomutu(y: Yapi, bolumId: string | undefined, ilk?: string, son?: string): number {
  const araliklar: [number, number][] = bolumId
    ? defterYukle(y)
        .filter((k) => k.bolum === bolumId)
        .flatMap((k) => k.sayfalar)
    : [[Number(ilk), Number(son ?? ilk)]]
  if (!araliklar.length || araliklar.some(([a, b]) => !a || !b))
    throw new Error('sekil --bolum id ya da sekil <ilk> <son> ister')
  const python = process.env.PYTHON ?? 'python'
  let hata = 0
  for (const [a, b] of araliklar) {
    const out = yol(y, 'build', 'sekil', `${a}-${b}`)
    const r = spawnSync(
      python,
      [
        path.join(PY, 'figures.py'),
        '--pdf',
        path.join(y.kok, y.kaynak.kitap.pdf),
        '--corpus',
        path.join(y.kok, y.kaynak.kitap.kulliyat),
        '--out',
        out,
        '--first',
        String(a),
        '--last',
        String(b)
      ],
      { encoding: 'utf8' }
    )
    if (r.status !== 0) {
      hata += 1
      console.log(`${a}-${b} HATA ${(r.stderr || r.error?.message || '').trim()}`)
    } else console.log(`${a}-${b} ${r.stdout.trim()}`)
  }
  return hata ? 1 : 0
}

function defterKomutu(y: Yapi, kitap: Kitap, bolumId?: string): number {
  const tum = defterYukle(y)
  const kavramlar = bolumId ? tum.filter((k) => k.bolum === bolumId) : tum
  const hatalar = defterDenetle(kavramlar, {
    bolumler: bolumId ? [bolumAl(y, bolumId)] : y.bolumler,
    govde: y.kaynak.kitap.govde,
    kitap,
    sekiller: sekilleriYukle(y)
  })
  for (const b of y.bolumler) {
    const bk = kavramlar.filter((k) => k.bolum === b.id)
    if (!bk.length) continue
    const c = bk.filter((k) => k.agirlik === 'cekirdek').length
    console.log(`${b.id.padEnd(22)} ${String(bk.length).padStart(3)} kavram (${c} çekirdek)  hedef ${bolumHedefi(b)}`)
  }
  for (const h of hatalar) console.log(`HATA ${h}`)
  console.log(`\n${kavramlar.length} kavram, ${hatalar.length} hata`)
  return hatalar.length ? 1 : 0
}

function gorevMetni(y: Yapi, b: Bolum, kavramlar: Kavram[]): string {
  const yt = new Map(y.yeterlikler.map((x) => [x.id, x]))
  const hedef = kavramHedefleri(b, kavramlar)
  const satir: string[] = [
    `# Görev: ${bolumBasligi(y.bolumler, b)}`,
    '',
    `Katman ${b.katman} (${KATMAN_ADI[b.katman]}), bölüm hedefi ${bolumHedefi(b)} soru.`,
    '',
    '## Yeterlikler',
    '',
    ...b.yeterlik.map((id) => {
      const x = yt.get(id)
      return `- ${id}: ${x?.ad ?? '?'} (düzey ${x?.duzey.join('/') ?? '?'}${x?.kidem ? `, kıdem ${x.kidem}` : ''})`
    }),
    '',
    '## Kavramlar',
    ''
  ]
  for (const k of kavramlar.filter((x) => x.bolum === b.id)) {
    satir.push(
      `### ${k.id} — ${k.ad}`,
      '',
      `- ağırlık: ${k.agirlik}, soru hedefi: ${hedef.get(k.id)}`,
      `- yeterlik: ${k.yeterlik.join(', ')}`,
      `- PDF sayfaları: ${k.sayfalar.map(([a, z_]) => `${a}-${z_}`).join(', ')}`,
      `- çıktı: build/soru/${b.id}/${k.id}.json`,
      '- envanter:',
      ...k.envanter.map((e) => `  - ${e}`),
      ''
    )
  }
  satir.push(
    '## Basamaklar',
    '',
    ...Object.entries(BASAMAK_ADI).map(([n, ad]) => `- ${n}: ${ad}`),
    ''
  )
  return satir.join('\n')
}

function gorevKomutu(y: Yapi, bolumId: string | undefined): number {
  const b = bolumAl(y, bolumId)
  const kavramlar = defterYukle(y)
  if (!kavramlar.some((k) => k.bolum === b.id)) throw new Error(`${b.id}: defterde kavram yok`)
  const dosya = yol(y, 'build', 'gorev', `${b.id}.md`)
  fs.mkdirSync(path.dirname(dosya), { recursive: true })
  fs.writeFileSync(dosya, gorevMetni(y, b, kavramlar))
  console.log(path.relative(y.kok, dosya))
  return 0
}

function denetleKomutu(y: Yapi, kitap: Kitap, bolumId: string | undefined, kavram?: string): number {
  const b = bolumAl(y, bolumId)
  const girdi = yol(y, 'build', 'soru', b.id)
  const cikti = yol(y, 'build', 'denetim', b.id)
  if (!fs.existsSync(girdi)) throw new Error(`soru klasörü yok: ${girdi}`)
  const bulgular: Bulgu[] = []
  const sorular: HamSoru[] = []
  for (const d of fs
    .readdirSync(girdi)
    .filter((x) => x.endsWith('.json') && (!kavram || x === `${kavram}.json`))
    .sort()) {
    const ham = JSON.parse(fs.readFileSync(path.join(girdi, d), 'utf8')) as unknown
    for (const [i, kayit] of (Array.isArray(ham) ? ham : [ham]).entries()) {
      const r = HamSoru.safeParse(kayit)
      if (r.success) sorular.push(r.data)
      else
        bulgular.push({
          id: `${d}#${i + 1}`,
          kod: 'sema',
          agir: true,
          ileti: r.error.issues.map((x) => `${x.path.join('.')}: ${x.message}`).join('; ')
        })
    }
  }
  const gorulen = new Set<string>()
  for (const q of sorular) {
    if (gorulen.has(q.id)) bulgular.push({ id: q.id, kod: 'kimlik-tekrar', agir: true, ileti: 'kimlik iki kez' })
    gorulen.add(q.id)
  }
  const baglam = {
    kavramlar: new Map(defterYukle(y).map((k) => [k.id, k])),
    kitap,
    govde: y.kaynak.kitap.govde,
    sekiller: sekilleriYukle(y),
    hocalar: hocalarYukle(y)
  }
  for (const q of sorular) bulgular.push(...soruDenetle(q, baglam))
  bulgular.push(...zincirBulgulari(sorular), ...ogrenimBulgulari(sorular))
  const onceki = oncekiHalkalar(sorular)
  if (kavram) {
    for (const x of bulgular) console.log(`${x.agir ? 'AĞIR ' : 'uyarı'} ${x.id}  ${x.kod}: ${x.ileti}`)
    const agirSayi = bulgular.filter((x) => x.agir).length
    console.log(`\n${kavram}: ${sorular.length} soru, ${agirSayi} ağır bulgu`)
    return agirSayi ? 1 : 0
  }
  bulgular.push(...oranBulgulari(sorular))
  const secmeli = sorular.filter((q) => q.tur !== 'acik-uclu')
  fs.mkdirSync(cikti, { recursive: true })
  parcalaYaz(cikti, 'kor-girdi', secmeli.map((q) => korGirdisi(q, onceki.get(q.id))))
  parcalaYaz(cikti, 'cikarim-girdi', sorular.map((q) => cikarimGirdisi(q, onceki.get(q.id))))

  const kor = okuHepsi(cikti, 'kor-cikti', KorCiktisi)
  const cikarim = okuHepsi(cikti, 'cikarim-cikti', CikarimCiktisi)
  let korOrani: number | null = null
  let hamKorOrani: number | null = null
  if (kor && cikarim) {
    const hakemYolu = path.join(cikti, 'hakem.json')
    const hakem = fs.existsSync(hakemYolu)
      ? z.array(HakemKarari).parse(JSON.parse(fs.readFileSync(hakemYolu, 'utf8')))
      : []
    const saglam = new Map(hakem.filter((h) => h.karar !== 'silindi').map((h) => [h.id, h.karar]))
    const silindi = new Set(hakem.filter((h) => h.karar === 'silindi').map((h) => h.id))
    const ajan = ajanDenetle(sorular, kor, cikarim).map((x) =>
      saglam.has(x.id) && (x.kod === 'kor' || x.kod === 'cikarim')
        ? { ...x, agir: false, ileti: `${x.ileti} (hakem: ${saglam.get(x.id)})` }
        : x
    )
    for (const id of silindi) bulgular.push({ id, kod: 'hakem-sildi', agir: true, ileti: 'hakem sildi' })
    bulgular.push(...ajan)
    const say = (yalnizAgir: boolean): number =>
      secmeli.length
        ? ajan.filter((x) => x.kod === 'kor' && (!yalnizAgir || x.agir)).length / secmeli.length
        : 0
    hamKorOrani = say(false)
    korOrani = say(true)
  }

  const agir = bulgular.filter((x) => x.agir)
  const kusurlu = new Set(agir.map((x) => x.id))
  const sayim: Record<string, number> = {}
  for (const x of bulgular) sayim[x.kod] = (sayim[x.kod] ?? 0) + 1
  const temiz = kor && cikarim ? sorular.filter((q) => !kusurlu.has(q.id)) : []
  yaz(path.join(cikti, 'rapor.json'), {
    bolum: b.id,
    soru: sorular.length,
    temiz: temiz.length,
    korOrani,
    hamKorOrani,
    sayim,
    bulgular
  })
  yaz(path.join(cikti, 'temiz.json'), temiz)
  for (const [kod, n] of Object.entries(sayim).sort((p, r) => r[1] - p[1]))
    console.log(`${String(n).padStart(5)}  ${kod}`)
  console.log(
    `\n${b.id}: ${sorular.length} soru, ${agir.length} ağır bulgu, ${bulgular.length - agir.length} uyarı, temiz ${temiz.length}`
  )
  if (!kor || !cikarim) {
    console.log('kör çözücü ve çıkarım çıktısı bekleniyor; temiz.json boş bırakıldı')
    return agir.length ? 1 : 0
  }
  console.log(
    `kör çözüm uyuşmazlığı %${((korOrani ?? 0) * 100).toFixed(1)} (hakem öncesi %${((hamKorOrani ?? 0) * 100).toFixed(1)}, eşik %${KOR_ESIGI * 100})`
  )
  if ((korOrani ?? 0) > KOR_ESIGI) {
    console.log('eşik aşıldı: parti geri döner')
    return 1
  }
  return 0
}

function durumKomutu(y: Yapi): number {
  const kavramlar = defterYukle(y)
  let ham = 0
  let temiz = 0
  for (const b of y.bolumler) {
    const k = kavramlar.filter((x) => x.bolum === b.id).length
    const sd = yol(y, 'build', 'soru', b.id)
    const h = fs.existsSync(sd)
      ? fs
          .readdirSync(sd)
          .filter((d) => d.endsWith('.json'))
          .reduce((s, d) => {
            const v = JSON.parse(fs.readFileSync(path.join(sd, d), 'utf8')) as unknown
            return s + (Array.isArray(v) ? v.length : 1)
          }, 0)
      : 0
    const tf = yol(y, 'build', 'denetim', b.id, 'temiz.json')
    const t = fs.existsSync(tf) ? (JSON.parse(fs.readFileSync(tf, 'utf8')) as unknown[]).length : 0
    ham += h
    temiz += t
    console.log(
      `${bolumBasligi(y.bolumler, b).padEnd(40)} ${String(k).padStart(3)} kavram ${String(h).padStart(5)} ham ${String(t).padStart(5)} temiz / ${bolumHedefi(b)}`
    )
  }
  console.log(`\n${kavramlar.length} kavram, ${ham} ham, ${temiz} temiz`)
  return 0
}

function paketleKomutu(y: Yapi, surum: string | undefined, kitapsiz: boolean): number {
  const r = paketle(y, surum, kitapsiz)
  for (const b of r.bolumler) if (b.soru) console.log(`${b.id.padEnd(22)} ${String(b.soru).padStart(5)} soru`)
  console.log(`\n${r.soru} soru, ${r.kitapBolumu} kitap bölümü gömülü, ${(r.bayt / 1048576).toFixed(1)} MB`)
  console.log(`paket: ${path.relative(y.kok, r.paket)}`)
  return 0
}

export async function anestezi(argv: string[], kok: string): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      help: { type: 'boolean' },
      bolum: { type: 'string' },
      kavram: { type: 'string' },
      surum: { type: 'string' },
      kitapsiz: { type: 'boolean' }
    }
  })
  const alt = positionals[0]
  if (values.help || !alt) {
    console.log(ANESTEZI_HELP)
    return 0
  }
  const y = yapiYukle(kok)
  let kitap: Kitap | null = null
  const k = (): Kitap => (kitap ??= kitapYukle(kok, y.kaynak.kitap.kulliyat))
  if (alt === 'harita') return haritaKomutu(y)
  if (alt === 'sayfa') return sayfaKomutu(k(), positionals[1], positionals[2])
  if (alt === 'ara') return araKomutu(k(), positionals.slice(1).join(' '))
  if (alt === 'sekil') return sekilKomutu(y, values.bolum, positionals[1], positionals[2])
  if (alt === 'defter') return defterKomutu(y, k(), values.bolum)
  if (alt === 'gorev') return gorevKomutu(y, values.bolum)
  if (alt === 'denetle') return denetleKomutu(y, k(), values.bolum, values.kavram)
  if (alt === 'paketle') return paketleKomutu(y, values.surum, values.kitapsiz ?? false)
  if (alt === 'durum') return durumKomutu(y)
  throw new Error(`bilinmeyen alt komut: ${alt}`)
}
