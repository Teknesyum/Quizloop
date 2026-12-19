import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { parse } from 'yaml'
import { z } from 'zod'
import { belgeleriYukle, hamYol, hatKlasoru, indir, type Belge } from '../antimikrobiyal/belge.ts'
import { CikarimCiktisi, HakemKarari, KorCiktisi, type Bulgu } from '../antimikrobiyal/denetim.ts'
import { okuHepsi, parcalaYaz, yaz } from '../antimikrobiyal/komut.ts'
import {
  alintiAra as parcaAra,
  kulliyatYaz,
  kulliyatYukle,
  type Parca
} from '../antimikrobiyal/kulliyat.ts'
import { alintiAra, kitapYukle, type Kitap } from '../anestezi/kitap.ts'
import {
  BASAMAK_ADI,
  ajanDenetle,
  cikarimGirdisi,
  korGirdisi,
  oncekiHalkalar,
  ogrenimBulgulari,
  oranBulgulari,
  zincirBulgulari
} from '../anestezi/soru.ts'
import { SORU_HEDEFI, defterDenetle, defterYukle, type YbKavram } from './defter.ts'
import {
  birlesmeDenetle,
  birlestir,
  eskiYukle,
  eslemeYukle,
  gorevYaz,
  kitapBolumHaritasi,
  okunamayan,
  yeniKavramlar
} from './birlesme.ts'
import { paketle } from './paketle.ts'
import { YbSoru, vakaBulgulari, ybSoruDenetle, zincirler } from './soru.ts'
import {
  KATMAN_ADI,
  bolumBasligi,
  haritaDenetle,
  haritaVarMi,
  katmanOf,
  modulAl,
  yapiYukle,
  yol,
  type Bolum,
  type Modul,
  type Yapi
} from './yapi.ts'

export const YOGUNBAKIM_HELP = `quizforge yogunbakim <alt komut> [seçenekler]

  Yoğun bakım modüllerinin hattı (karar 0039): yogun-bakim-temel (--tur temel) ve
  yogun-bakim-vaka (--tur vaka). Bölümler müfredat sistemleri (sources/yogun-bakim/yeterlik.yaml),
  yeterlik başına kitap bölümü ve kılavuz harita.yaml'da; kavramlar kavram/*.yaml (iki modül
  ortak), ham sorular build/soru/<tur>/<bölüm>/<kavram>.json, denetim build/denetim/<tur>/<bölüm>/.

  harita     yeterlik haritasını müfredat, kitap bölümleri ve belgelerle karşılaştır
  indir      kılavuzları indir, SHA-256 ile sabitle        --yalniz id,id  --yenile
  kulliyat   inen kılavuzları aranabilir metne çevir       --yalniz id,id
  sayfa      kitap sayfası ya da kılavuz parçası yaz        <ilk> [son]  --belge id
  ara        alıntının geçtiği kitap sayfasını/kılavuz parçasını bul  "alıntı"  --belge id
  defter     kavram defterini doğrula                      --bolum id
  gorev      yazar ajanı için görev dosyası yaz            --tur temel|vaka  --bolum id
  denetle    ham soruları denetle                          --tur  --bolum  --kavram id
  paketle    temiz soruları modüle ve .qlmod paketine çevir  --tur  --surum  --kitapsiz
  durum      bölüm başına kavram, ham ve temiz

  Tek modül (karar 0040): yogun-bakim, dallar Teorik ve Klinik Vaka. Eski kitap modülünün
  soruları birlesme/eski/ altında; kavram eşlemesi birlesme/esleme/, yeni kavramlar
  birlesme/kavram/.

  birlesme-gorev     eski soruların bölüm görevini yaz          --bolum id
  birlesme-denetle   eşlemeyi ve yeni kavramları denetle         --bolum id
  birlestir          tek modülü ve .qlmod paketini kur           --surum  --dalga  --kitapsiz
                     (--dalga: pilot dışındaki temiz bölümleri de alır; Y6 onayı gerekir)

  Kılavuz sorusu kaynak.belge alanına belge kimliğini, kaynak.yer alanına parça aralığını
  yazar; alıntı o belgenin külliyatında aranır. Kör çözüm uyuşmazlığı %10'u aşarsa parti
  geri döner.
`

export const KOR_ESIGI = 0.1
const PY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../py')

function bolumAl(y: Yapi, id: string | undefined): Bolum {
  const b = y.bolumler.find((x) => x.id === id)
  if (!b)
    throw new Error(`--bolum geçerli bir bölüm olmalı: ${y.bolumler.map((x) => x.id).join(', ')}`)
  return b
}

function kilavuzOkuyucu(kok: string): (id: string) => Parca[] | null {
  const bellek = new Map<string, Parca[] | null>()
  return (id) => {
    if (!bellek.has(id)) {
      try {
        bellek.set(id, kulliyatYukle(kok, id))
      } catch {
        bellek.set(id, null)
      }
    }
    return bellek.get(id) ?? null
  }
}

function belgeMap(kok: string): Map<string, Belge> {
  return new Map(belgeleriYukle(kok).map((b) => [b.id, b]))
}

export function hocalarYukle(y: Pick<Yapi, 'kok'>): string[] | undefined {
  const dosya = yol(y, 'hocalar.yaml')
  if (!fs.existsSync(dosya)) return undefined
  const m = z
    .object({ hocalar: z.array(z.object({ ad: z.string().min(1) })).min(1) })
    .parse(parse(fs.readFileSync(dosya, 'utf8')))
  return m.hocalar.map((h) => h.ad)
}

function haritaKomutu(y: Yapi): number {
  const belgeler = [...belgeMap(y.kok).keys()]
  const hatalar = haritaDenetle(
    y.bolumler,
    y.yeterlikler,
    y.harita,
    y.kitapBolumleri.map((c) => c.chapter),
    belgeler
  )
  const yt = new Map(y.yeterlikler.map((x) => [x.id, x]))
  let bagli = 0
  for (const b of y.bolumler) {
    const var_ = b.yeterlik.filter((id) => haritaVarMi(y.harita[id]))
    bagli += var_.length
    const katman = [1, 2, 3]
      .map(
        (k) =>
          `${KATMAN_ADI[k as 1]} ${var_.filter((id) => yt.get(id) && katmanOf(yt.get(id)!) === k).length}`
      )
      .join(' ')
    console.log(
      `${bolumBasligi(y.bolumler, b).padEnd(48)} ${String(var_.length).padStart(3)}/${String(b.yeterlik.length).padEnd(3)} bağlı  ${katman}`
    )
  }
  for (const h of hatalar) console.log(`HATA ${h}`)
  console.log(
    `\n${y.bolumler.length} bölüm, ${y.yeterlikler.length} yeterlik, ${bagli} bağlı, ${y.yeterlikler.length - bagli} karşılıksız, ${hatalar.length} hata`
  )
  return hatalar.length ? 1 : 0
}

async function indirKomutu(kok: string, yalniz: string[], yenile: boolean): Promise<number> {
  const sonuc = await indir(kok, { yenile, yalniz, gunluk: (s) => console.error(s) })
  for (const s of sonuc) console.log(`${s.durum.padEnd(8)} ${s.id.padEnd(30)} ${s.ayrinti}`)
  const kotu = sonuc.filter((s) => s.durum === 'hata' || s.durum === 'bozuk').length
  console.log(`\n${sonuc.length} belge, ${kotu} hata`)
  return kotu ? 1 : 0
}

function kulliyatKomutu(kok: string, yalniz: string[]): number {
  let hata = 0
  for (const b of belgeleriYukle(kok)) {
    if (b.durum !== 'acik' || (yalniz.length && !yalniz.includes(b.id))) continue
    if (!fs.existsSync(hamYol(kok, b))) {
      console.log(`${b.id.padEnd(30)} indirilmemiş`)
      continue
    }
    try {
      const r = kulliyatYaz(kok, b, PY)
      console.log(
        `${b.id.padEnd(30)} ${String(r.dolu).padStart(5)}/${r.parca} parça${r.ocr ? ` (${r.ocr} OCR)` : ''}`
      )
    } catch (e) {
      hata += 1
      console.log(`${b.id.padEnd(30)} HATA ${e instanceof Error ? e.message : String(e)}`)
    }
  }
  return hata ? 1 : 0
}

function sayfaKomutu(
  kitap: () => Kitap,
  kok: string,
  belge: string | undefined,
  ilk?: string,
  son?: string
): number {
  const a = Number(ilk)
  const b = Number(son ?? ilk)
  if (!a || !b) throw new Error('sayfa <ilk> [son] ister')
  if (belge) {
    for (const p of kulliyatYukle(kok, belge).filter((x) => x.yer >= a && x.yer <= b))
      console.log(`=== ${belge} ${p.yer} ${p.baslik} ===\n${p.metin}\n`)
    return 0
  }
  const k = kitap()
  for (let p = a; p <= b; p++) console.log(`=== PDF ${p} ===\n${k.get(p) ?? ''}\n`)
  return 0
}

function araKomutu(
  kitap: () => Kitap,
  kok: string,
  belge: string | undefined,
  alinti: string
): number {
  if (!alinti) throw new Error('ara "alıntı" ister')
  const yerler = belge ? parcaAra(kulliyatYukle(kok, belge), alinti) : alintiAra(kitap(), alinti)
  console.log(yerler.length ? yerler.join(', ') : 'bulunamadı')
  return yerler.length ? 0 : 1
}

function defterKomutu(y: Yapi, kitap: Kitap, bolumId?: string): number {
  const tum = defterYukle(y)
  const kavramlar = bolumId ? tum.filter((k) => k.bolum === bolumId) : tum
  const hatalar = defterDenetle(kavramlar, {
    bolumler: bolumId ? [bolumAl(y, bolumId)] : y.bolumler,
    govde: y.kaynak.kitap.govde,
    kitap,
    harita: y.harita,
    kitapBolumleri: y.kitapBolumleri,
    kilavuz: kilavuzOkuyucu(y.kok)
  })
  for (const b of y.bolumler) {
    const bk = kavramlar.filter((k) => k.bolum === b.id)
    if (!bk.length) continue
    const c = bk.filter((k) => k.agirlik === 'cekirdek').length
    const g = bk.filter((k) => k.kilavuz.length).length
    console.log(
      `${b.id.padEnd(22)} ${String(bk.length).padStart(3)} kavram (${c} çekirdek, ${g} kılavuzlu)`
    )
  }
  for (const h of hatalar) console.log(`HATA ${h}`)
  console.log(`\n${kavramlar.length} kavram, ${hatalar.length} hata`)
  return hatalar.length ? 1 : 0
}

function gorevMetni(y: Yapi, m: Modul, b: Bolum, kavramlar: YbKavram[]): string {
  const yt = new Map(y.yeterlikler.map((x) => [x.id, x]))
  const belgeler = belgeMap(y.kok)
  const satir: string[] = [
    `# Görev: ${m.ad} — ${bolumBasligi(y.bolumler, b)}`,
    '',
    m.tur === 'temel'
      ? `Kavram başına soru hedefi: çekirdek ${SORU_HEDEFI.cekirdek}, çevre ${SORU_HEDEFI.cevre}.`
      : 'Yeterlik başına 1–2 vaka zinciri, zincir 3–5 halka; önce TT, sonra ETT, sonra T düzeyli yeterlikler.',
    '',
    '## Yeterlikler',
    ''
  ]
  for (const id of b.yeterlik) {
    const x = yt.get(id)
    const h = y.harita[id]
    const yer = haritaVarMi(h)
      ? `kitap ${h.kitap.join(', ') || '-'}; kılavuz ${h.kilavuz.join(', ') || '-'}`
      : `KARŞILIKSIZ (${h && 'yok' in h ? h.yok : 'harita yok'}), soru yazılmaz`
    satir.push(
      `- ${id}: ${x?.ad ?? '?'} (düzey ${x?.duzey.join('/') ?? '?'}, katman ${x ? KATMAN_ADI[katmanOf(x)] : '?'}) — ${yer}`
    )
  }
  satir.push('', '## Kavramlar', '')
  for (const k of kavramlar.filter((x) => x.bolum === b.id)) {
    satir.push(
      `### ${k.id} — ${k.ad}`,
      '',
      `- ağırlık: ${k.agirlik}${m.tur === 'temel' ? `, soru hedefi: ${SORU_HEDEFI[k.agirlik]}` : ''}`,
      `- yeterlik: ${k.yeterlik.join(', ')}`,
      `- kitap PDF sayfaları: ${k.sayfalar.map(([a, z_]) => `${a}-${z_}`).join(', ') || '-'}`,
      ...k.kilavuz.map(
        (g) =>
          `- kılavuz: ${g.belge} (${belgeler.get(g.belge)?.ad ?? '?'}) parça ${g.yer[0]}-${g.yer[1]}${g.not ? ` — not: ${g.not}` : ''}`
      ),
      `- çıktı: sources/yogun-bakim/build/soru/${m.tur}/${b.id}/${k.id}.json`,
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

function gorevKomutu(y: Yapi, tur: string | undefined, bolumId: string | undefined): number {
  const m = modulAl(y, tur)
  const b = bolumAl(y, bolumId)
  const kavramlar = defterYukle(y)
  if (!kavramlar.some((k) => k.bolum === b.id)) throw new Error(`${b.id}: defterde kavram yok`)
  const dosya = yol(y, 'build', 'gorev', m.tur, `${b.id}.md`)
  fs.mkdirSync(path.dirname(dosya), { recursive: true })
  fs.writeFileSync(dosya, gorevMetni(y, m, b, kavramlar))
  console.log(path.relative(y.kok, dosya))
  return 0
}

function denetleKomutu(
  y: Yapi,
  kitap: Kitap,
  tur: string | undefined,
  bolumId: string | undefined,
  kavram?: string
): number {
  const m = modulAl(y, tur)
  const b = bolumAl(y, bolumId)
  const girdi = yol(y, 'build', 'soru', m.tur, b.id)
  const cikti = yol(y, 'build', 'denetim', m.tur, b.id)
  if (!fs.existsSync(girdi)) throw new Error(`soru klasörü yok: ${girdi}`)
  const bulgular: Bulgu[] = []
  const sorular: YbSoru[] = []
  for (const d of fs
    .readdirSync(girdi)
    .filter((x) => x.endsWith('.json') && (!kavram || x === `${kavram}.json`))
    .sort()) {
    const ham = JSON.parse(fs.readFileSync(path.join(girdi, d), 'utf8')) as unknown
    for (const [i, kayit] of (Array.isArray(ham) ? ham : [ham]).entries()) {
      const r = YbSoru.safeParse(kayit)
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
    if (gorulen.has(q.id))
      bulgular.push({ id: q.id, kod: 'kimlik-tekrar', agir: true, ileti: 'kimlik iki kez' })
    gorulen.add(q.id)
  }
  const baglam = {
    tur: m.tur,
    kavramlar: new Map(defterYukle(y).map((k) => [k.id, k])),
    kitap,
    govde: y.kaynak.kitap.govde,
    kilavuz: kilavuzOkuyucu(y.kok),
    hocalar: hocalarYukle(y)
  }
  for (const q of sorular) bulgular.push(...ybSoruDenetle(q, baglam))
  bulgular.push(...zincirBulgulari(sorular), ...ogrenimBulgulari(sorular))
  if (m.tur === 'vaka') bulgular.push(...vakaBulgulari(sorular))
  const onceki = oncekiHalkalar(sorular)
  if (kavram) {
    for (const x of bulgular)
      console.log(`${x.agir ? 'AĞIR ' : 'uyarı'} ${x.id}  ${x.kod}: ${x.ileti}`)
    const agirSayi = bulgular.filter((x) => x.agir).length
    console.log(`\n${kavram}: ${sorular.length} soru, ${agirSayi} ağır bulgu`)
    return agirSayi ? 1 : 0
  }
  bulgular.push(...oranBulgulari(sorular))
  const secmeli = sorular.filter((q) => q.tur !== 'acik-uclu')
  fs.mkdirSync(cikti, { recursive: true })
  parcalaYaz(
    cikti,
    'kor-girdi',
    secmeli.map((q) => korGirdisi(q, onceki.get(q.id)))
  )
  parcalaYaz(
    cikti,
    'cikarim-girdi',
    sorular.map((q) => cikarimGirdisi(q, onceki.get(q.id)))
  )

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
    for (const id of silindi)
      bulgular.push({ id, kod: 'hakem-sildi', agir: true, ileti: 'hakem sildi' })
    bulgular.push(...ajan)
    const say = (yalnizAgir: boolean): number =>
      secmeli.length
        ? ajan.filter((x) => x.kod === 'kor' && (!yalnizAgir || x.agir)).length / secmeli.length
        : 0
    hamKorOrani = say(false)
    korOrani = say(true)
  }

  const agir = bulgular.filter((x) => x.agir)
  let kusurlu = new Set(agir.map((x) => x.id))
  if (m.tur === 'vaka') {
    const dusen = new Set<string>()
    for (const z_ of zincirler(sorular))
      if (z_.some((q) => kusurlu.has(q.id))) for (const q of z_) dusen.add(q.id)
    kusurlu = dusen
  }
  const sayim: Record<string, number> = {}
  for (const x of bulgular) sayim[x.kod] = (sayim[x.kod] ?? 0) + 1
  const temiz = kor && cikarim ? sorular.filter((q) => !kusurlu.has(q.id)) : []
  yaz(path.join(cikti, 'rapor.json'), {
    tur: m.tur,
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
    `\n${m.tur}/${b.id}: ${sorular.length} soru, ${agir.length} ağır bulgu, ${bulgular.length - agir.length} uyarı, temiz ${temiz.length}`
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

function sayiOku(dosya: string): number {
  if (!fs.existsSync(dosya)) return 0
  const v = JSON.parse(fs.readFileSync(dosya, 'utf8')) as unknown
  return Array.isArray(v) ? v.length : 1
}

function durumKomutu(y: Yapi): number {
  const kavramlar = defterYukle(y)
  for (const b of y.bolumler) {
    const k = kavramlar.filter((x) => x.bolum === b.id).length
    const parca = y.kaynak.moduller.map((m) => {
      const sd = yol(y, 'build', 'soru', m.tur, b.id)
      const h = fs.existsSync(sd)
        ? fs
            .readdirSync(sd)
            .filter((d) => d.endsWith('.json'))
            .reduce((s, d) => s + sayiOku(path.join(sd, d)), 0)
        : 0
      const t = sayiOku(yol(y, 'build', 'denetim', m.tur, b.id, 'temiz.json'))
      return `${m.tur} ${String(h).padStart(4)} ham ${String(t).padStart(4)} temiz`
    })
    console.log(
      `${bolumBasligi(y.bolumler, b).padEnd(48)} ${String(k).padStart(3)} kavram  ${parca.join('  ')}`
    )
  }
  console.log(`\n${kavramlar.length} kavram`)
  return 0
}

function birlesmeDenetleKomutu(y: Yapi, k: Kitap, bolum: string | undefined): number {
  const hatalar = birlesmeDenetle(
    {
      bolumler: y.bolumler,
      kitap: k,
      defter: defterYukle(y),
      yeni: yeniKavramlar(y, !!bolum),
      eski: eskiYukle(y),
      esleme: eslemeYukle(y, !!bolum),
      kitapBolumu: kitapBolumHaritasi(y)
    },
    bolum
  )
  const kd = defterYukle(y).filter((x) => !bolum || x.bolum === bolum)
  const dh = defterDenetle(kd, {
    bolumler: y.bolumler,
    govde: y.kaynak.kitap.govde,
    kitap: k,
    harita: y.harita,
    kitapBolumleri: y.kitapBolumleri,
    kilavuz: kilavuzOkuyucu(y.kok)
  }).filter((x) => !/yeterliğine kavram yok/.test(x))
  for (const d of okunamayan)
    if (!bolum || d.includes(bolum)) hatalar.push(`${d}: okunamadı`)
    else console.log(`(başka bölümün dosyası okunamadı, atlandı: ${d})`)
  for (const h of [...dh, ...hatalar]) console.log(h)
  console.log(`
${dh.length + hatalar.length} hata`)
  return dh.length + hatalar.length ? 1 : 0
}

function birlestirKomutu(y: Yapi, surum: string | undefined, dalga: boolean, kitapsiz: boolean): number {
  const r = birlestir(y, belgeMap(y.kok), { surum, dalga, kitapsiz })
  for (const d of r.dallar) {
    console.log(`${d.dal}: ${d.soru} soru, ${d.bolumler.length} bölüm`)
    for (const b of d.bolumler) console.log(`  ${b.ad.padEnd(60)} ${String(b.soru).padStart(5)}`)
  }
  console.log(`atılan: ${r.atilan.length}`)
  for (const a of r.atilan) console.log(`  ${a.id}: ${a.neden}`)
  console.log(
    `
${y.kaynak.birlesik!.id}: ${r.soru} soru, ${r.kitapBolumu} kitap bölümü gömülü, ${r.bayt} bayt`
  )
  console.log(`paket: ${path.relative(y.kok, r.paket)}`)
  return 0
}

function paketleKomutu(
  y: Yapi,
  tur: string | undefined,
  surum: string | undefined,
  kitapsiz: boolean
): number {
  const m = modulAl(y, tur)
  const r = paketle(y, m, belgeMap(y.kok), surum, kitapsiz)
  for (const b of r.bolumler)
    if (b.soru) console.log(`${b.id.padEnd(22)} ${String(b.soru).padStart(5)} soru`)
  console.log(
    `\n${m.id}: ${r.soru} soru, ${r.kitapBolumu} kitap bölümü gömülü, ${(r.bayt / 1048576).toFixed(1)} MB`
  )
  console.log(`paket: ${path.relative(y.kok, r.paket)}`)
  return 0
}

export async function yogunbakim(argv: string[], kok: string): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      help: { type: 'boolean' },
      tur: { type: 'string' },
      bolum: { type: 'string' },
      kavram: { type: 'string' },
      belge: { type: 'string' },
      surum: { type: 'string' },
      yalniz: { type: 'string' },
      yenile: { type: 'boolean' },
      kitapsiz: { type: 'boolean' },
      dalga: { type: 'boolean' }
    }
  })
  const alt = positionals[0]
  if (values.help || !alt) {
    console.log(YOGUNBAKIM_HELP)
    return 0
  }
  hatKlasoru('yogun-bakim')
  const liste = (s?: string): string[] =>
    s
      ? s
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean)
      : []
  if (alt === 'indir') return indirKomutu(kok, liste(values.yalniz), values.yenile ?? false)
  if (alt === 'kulliyat') return kulliyatKomutu(kok, liste(values.yalniz))
  const y = yapiYukle(kok)
  let kitap: Kitap | null = null
  const k = (): Kitap => (kitap ??= kitapYukle(kok, y.kaynak.kitap.kulliyat))
  if (alt === 'harita') return haritaKomutu(y)
  if (alt === 'sayfa') return sayfaKomutu(k, kok, values.belge, positionals[1], positionals[2])
  if (alt === 'ara') return araKomutu(k, kok, values.belge, positionals.slice(1).join(' '))
  if (alt === 'defter') return defterKomutu(y, k(), values.bolum)
  if (alt === 'gorev') return gorevKomutu(y, values.tur, values.bolum)
  if (alt === 'denetle') return denetleKomutu(y, k(), values.tur, values.bolum, values.kavram)
  if (alt === 'paketle') return paketleKomutu(y, values.tur, values.surum, values.kitapsiz ?? false)
  if (alt === 'durum') return durumKomutu(y)
  if (alt === 'birlesme-gorev') {
    console.log(path.relative(kok, gorevYaz(y, bolumAl(y, values.bolum).id)))
    return 0
  }
  if (alt === 'birlesme-denetle') return birlesmeDenetleKomutu(y, k(), values.bolum)
  if (alt === 'birlestir')
    return birlestirKomutu(y, values.surum, values.dalga ?? false, values.kitapsiz ?? false)
  throw new Error(`bilinmeyen alt komut: ${alt}`)
}
