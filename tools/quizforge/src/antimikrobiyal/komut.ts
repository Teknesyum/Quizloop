import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { z } from 'zod'
import { belgeleriYukle, eskiMi, hamYol, indir, klasor, surumleriYukle } from './belge.ts'
import { bolumBul, PAKETLER, type Bolum } from './bolum.ts'
import { defterDenetle, defterOzeti, defterYukle } from './defter.ts'
import {
  CikarimCiktisi,
  HamSoru,
  KorCiktisi,
  HakemKarari,
  ajanBulgulari,
  celiskiGruplari,
  cikarimGirdisi,
  dozBulgusu,
  dozEtiketBulgusu,
  korGirdisi,
  soruDenetle,
  type Bulgu
} from './denetim.ts'
import { alintiAra, kulliyatYaz, kulliyatYukle, type Parca } from './kulliyat.ts'
import { paketle } from './paketle.ts'

export const ANTIMIKROBIYAL_HELP = `quizforge antimikrobiyal <alt komut> [seçenekler]

  Antimikrobiyal tedavi modülünün kaynak ve denetim hattı (karar 0022). Belgeler
  sources/antimikrobiyal/build/ham/ altına iner, depoya girmez; belge listesi
  (belgeler.yaml), sürüm künyesi (surumler.yaml) ve kavram defteri (kavramlar.yaml) depoda durur.

  indir      açık belgeleri indir, SHA-256 ile sabitle   --yalniz id,id  --yenile
  kulliyat   inen belgeleri aranabilir düz metne çevir   --yalniz id,id
  durum      belge başına: indi mi, kaç parça, kaç yaşında
  ara        bir alıntının hangi parçada geçtiğini bul   --belge id  "alıntı"
  defter     kavram defterini doğrula, bölüm başına soru aralığını say
  denetle    bir bölümün ham sorularını denetle           --bolum antibiyogram  --kavram id
  paketle    bir paketin temiz sorularını modüle çevir    --paket 1..6|tum  --surum 0.1.0

  denetle, build/soru/<bölüm>/*.json dosyalarını okur; alıntı, sayısal alıntı, yazım
  kuralları, çeldirici alıntısı, kavram sahipliği ve doz tavanını denetler. Kör çözücü ve
  çıkarım ajanlarının girdilerini build/denetim/<bölüm>/ altına yazar; çıktıları oradaysa
  rapora katar. Kör çözüm eşiği %10: aşılırsa parti geri döner. --kavram verilirse yalnız o
  kavramın dosyası denetlenir, bulgular ekrana yazılır, dosya yazılmaz. Ajan girdileri 50'lik
  parçalar hâlinde de yazılır (kor-girdi-01.json…); kor-cikti*.json ve cikarim-cikti*.json
  dosyalarının hepsi okunup birleştirilir. paketle, bölümlerin temiz.json dosyalarından
  modules/<paket>/ klasörünü ve dist/modules/ altındaki .qlmod paketini yazar.
`

export const KOR_ESIGI = 0.1
const PY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../py')

function liste(deger: string | undefined): string[] {
  return (deger ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

export function yaz(dosya: string, veri: unknown): void {
  fs.mkdirSync(path.dirname(dosya), { recursive: true })
  fs.writeFileSync(dosya, JSON.stringify(veri, null, 1) + '\n')
}

const PARCA = 50

export function parcalaYaz(dir: string, on: string, veri: unknown[]): void {
  for (const d of fs.readdirSync(dir))
    if (d.startsWith(`${on}-`) && /^\d+\.json$/.test(d.slice(on.length + 1)))
      fs.rmSync(path.join(dir, d))
  for (let i = 0; i < veri.length; i += PARCA)
    yaz(
      path.join(dir, `${on}-${String(i / PARCA + 1).padStart(2, '0')}.json`),
      veri.slice(i, i + PARCA)
    )
}

export function okuHepsi<T>(dir: string, on: string, sema: z.ZodType<T>): T[] | null {
  const dosyalar = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((d) => d.startsWith(on) && d.endsWith('.json'))
    : []
  if (!dosyalar.length) return null
  return dosyalar
    .sort()
    .flatMap((d) => z.array(sema).parse(JSON.parse(fs.readFileSync(path.join(dir, d), 'utf8'))))
}

async function indirKomutu(kok: string, yalniz: string[], yenile: boolean): Promise<number> {
  const sonuc = await indir(kok, { yenile, yalniz, gunluk: (s) => console.error(s) })
  for (const s of sonuc) console.log(`${s.durum.padEnd(8)} ${s.id.padEnd(40)} ${s.ayrinti}`)
  const say = (d: string): number => sonuc.filter((s) => s.durum === d).length
  console.log(
    `\n${sonuc.length} belge: ${say('yeni')} yeni, ${say('ayni')} aynı, ${say('degisti')} değişti, ${say('hata')} hata, ${say('bozuk')} bozuk`
  )
  return say('hata') + say('bozuk') > 0 ? 1 : 0
}

function kulliyatKomutu(kok: string, yalniz: string[]): number {
  let hata = 0
  for (const b of belgeleriYukle(kok)) {
    if (b.durum !== 'acik' || (yalniz.length && !yalniz.includes(b.id))) continue
    if (!fs.existsSync(hamYol(kok, b))) continue
    try {
      const r = kulliyatYaz(kok, b, PY)
      const uyari = r.parca > 0 && r.dolu / r.parca < 0.6 ? '  ← metin katmanı zayıf' : ''
      const ocr = r.ocr ? `  (${r.ocr} sayfa OCR)` : ''
      console.log(`${b.id.padEnd(40)} ${String(r.dolu).padStart(5)}/${r.parca} parça${ocr}${uyari}`)
    } catch (e) {
      hata += 1
      console.log(`${b.id.padEnd(40)} HATA ${e instanceof Error ? e.message : String(e)}`)
    }
  }
  return hata ? 1 : 0
}

function durumKomutu(kok: string): number {
  const surumler = surumleriYukle(kok)
  const buYil = new Date().getFullYear()
  const belgeler = belgeleriYukle(kok)
  for (const b of belgeler) {
    const indi = b.durum === 'acik' && fs.existsSync(hamYol(kok, b)) && surumler[b.id]
    let parca = '-'
    try {
      parca = String(kulliyatYukle(kok, b.id).length)
    } catch {
      parca = '-'
    }
    const durum = b.durum === 'kapali' ? 'kapalı' : indi ? 'indi' : 'eksik'
    console.log(
      `${durum.padEnd(7)} ${b.id.padEnd(40)} ${b.sinif.padEnd(12)} ${b.yil}${eskiMi(b, buYil) ? ' eski' : '     '} ${parca.padStart(5)}`
    )
  }
  const acik = belgeler.filter((b) => b.durum === 'acik')
  const inen = acik.filter((b) => surumler[b.id] && fs.existsSync(hamYol(kok, b)))
  console.log(
    `\n${belgeler.length} belge: ${acik.length} açık, ${inen.length} indi, ${belgeler.length - acik.length} kapalı`
  )
  return 0
}

function araKomutu(kok: string, belge: string | undefined, alinti: string | undefined): number {
  if (!belge || !alinti) throw new Error('ara --belge <id> "alıntı" ister')
  const yerler = alintiAra(kulliyatYukle(kok, belge), alinti)
  console.log(yerler.length ? yerler.join(', ') : 'bulunamadı')
  return yerler.length ? 0 : 1
}

function defterKomutu(kok: string): number {
  const kavramlar = defterYukle(kok)
  const hatalar = defterDenetle(kavramlar, belgeleriYukle(kok))
  for (const o of defterOzeti(kavramlar))
    console.log(
      `${o.bolum.padEnd(28)} ${String(o.kavram).padStart(4)} kavram (${o.cekirdek} çekirdek, ${o.cevre} çevre)  ${o.enAz}–${o.enCok} soru, hedef ${o.hedef}`
    )
  for (const h of hatalar) console.log(`HATA ${h}`)
  console.log(`\n${kavramlar.length} kavram, ${hatalar.length} hata`)
  return hatalar.length ? 1 : 0
}

function denetleKomutu(kok: string, bolumId: string | undefined, kavram?: string): number {
  const bolum = bolumId ? bolumBul(bolumId) : undefined
  if (!bolum) throw new Error('--bolum geçerli bir bölüm kimliği olmalı')
  const girdi = klasor(kok, 'build', 'soru', bolum.id)
  const cikti = klasor(kok, 'build', 'denetim', bolum.id)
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
    if (gorulen.has(q.id))
      bulgular.push({ id: q.id, kod: 'kimlik-tekrar', agir: true, ileti: 'kimlik iki kez' })
    gorulen.add(q.id)
  }
  const belgeler = belgeleriYukle(kok)
  const onbellek = new Map<string, Parca[]>()
  const baglam = {
    belgeler: new Map(belgeler.map((b) => [b.id, b])),
    kavramlar: new Map(defterYukle(kok).map((k) => [k.id, k])),
    kulliyat: (id: string): Parca[] => {
      const var_ = onbellek.get(id)
      if (var_) return var_
      const p = kulliyatYukle(kok, id)
      onbellek.set(id, p)
      return p
    },
    buYil: new Date().getFullYear()
  }
  for (const q of sorular) bulgular.push(...soruDenetle(q, baglam), ...dozEtiketBulgusu(q))
  if (kavram) {
    for (const b of bulgular)
      console.log(`${b.agir ? 'AĞIR ' : 'uyarı'} ${b.id}  ${b.kod}: ${b.ileti}`)
    const agirSayi = bulgular.filter((b) => b.agir).length
    console.log(`
${kavram}: ${sorular.length} soru, ${agirSayi} ağır bulgu`)
    return agirSayi ? 1 : 0
  }
  bulgular.push(...dozBulgusu(sorular))

  yaz(path.join(cikti, 'kor-girdi.json'), sorular.map(korGirdisi))
  yaz(path.join(cikti, 'cikarim-girdi.json'), sorular.map(cikarimGirdisi))
  parcalaYaz(cikti, 'kor-girdi', sorular.map(korGirdisi))
  parcalaYaz(cikti, 'cikarim-girdi', sorular.map(cikarimGirdisi))
  const celiski = celiskiGruplari(sorular)
  yaz(path.join(cikti, 'celiski.json'), celiski)

  const kor = okuHepsi(cikti, 'kor-cikti', KorCiktisi)
  const cikarim = okuHepsi(cikti, 'cikarim-cikti', CikarimCiktisi)
  let korOrani: number | null = null
  let hamKorOrani: number | null = null
  if (kor && cikarim) {
    const hakemYolu = path.join(cikti, 'hakem.json')
    const saglam = new Set(
      fs.existsSync(hakemYolu)
        ? z
            .array(HakemKarari)
            .parse(JSON.parse(fs.readFileSync(hakemYolu, 'utf8')))
            .filter((h) => h.karar === 'saglam')
            .map((h) => h.id)
        : []
    )
    const ajan = ajanBulgulari(sorular, kor, cikarim).map((b) =>
      saglam.has(b.id) && (b.kod === 'kor' || b.kod === 'cikarim')
        ? { ...b, agir: false, ileti: `${b.ileti} (hakem: sağlam)` }
        : b
    )
    bulgular.push(...ajan)
    const say = (yalnizAgir: boolean): number =>
      sorular.length
        ? ajan.filter((b) => b.kod === 'kor' && (!yalnizAgir || b.agir)).length / sorular.length
        : 0
    hamKorOrani = say(false)
    korOrani = say(true)
  }

  const agir = bulgular.filter((b) => b.agir)
  const kusurlu = new Set(agir.map((b) => b.id))
  const sayim: Record<string, number> = {}
  for (const b of bulgular) sayim[b.kod] = (sayim[b.kod] ?? 0) + 1
  yaz(path.join(cikti, 'rapor.json'), {
    bolum: bolum.id,
    soru: sorular.length,
    temiz: sorular.filter((q) => !kusurlu.has(q.id)).length,
    korOrani,
    hamKorOrani,
    sayim,
    bulgular
  })
  yaz(
    path.join(cikti, 'temiz.json'),
    kor && cikarim ? sorular.filter((q) => !kusurlu.has(q.id)) : []
  )

  for (const [kod, n] of Object.entries(sayim).sort((a, b) => b[1] - a[1]))
    console.log(`${String(n).padStart(5)}  ${kod}`)
  console.log(
    `\n${bolum.id}: ${sorular.length} soru, ${agir.length} ağır bulgu, ${bulgular.length - agir.length} uyarı, ${celiski.length} çelişki grubu`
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
  return agir.length ? 1 : 0
}

function paketleKomutu(kok: string, paket: string | undefined, surum: string | undefined): number {
  const no = paket === 'tum' ? 'tum' : (Number(paket) as Bolum['paket'])
  if (no !== 'tum' && !PAKETLER[no]) throw new Error('--paket 1 ile 6 arasında ya da tum olmalı')
  const r = paketle(kok, no, surum ?? '0.1.0')
  for (const b of r.bolumler)
    console.log(`${b.id.padEnd(28)} ${String(b.soru).padStart(5)} soru, hedef ${b.hedef}`)
  console.log(`
${r.modul}: ${r.soru} soru`)
  console.log(`paket: ${path.relative(kok, r.paket)}`)
  return 0
}

export async function antimikrobiyal(argv: string[], kok: string): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      help: { type: 'boolean' },
      yalniz: { type: 'string' },
      yenile: { type: 'boolean' },
      belge: { type: 'string' },
      bolum: { type: 'string' },
      kavram: { type: 'string' },
      paket: { type: 'string' },
      surum: { type: 'string' }
    }
  })
  const alt = positionals[0]
  if (values.help || !alt) {
    console.log(ANTIMIKROBIYAL_HELP)
    return 0
  }
  if (alt === 'indir') return indirKomutu(kok, liste(values.yalniz), values.yenile ?? false)
  if (alt === 'kulliyat') return kulliyatKomutu(kok, liste(values.yalniz))
  if (alt === 'durum') return durumKomutu(kok)
  if (alt === 'ara') return araKomutu(kok, values.belge, positionals[1])
  if (alt === 'defter') return defterKomutu(kok)
  if (alt === 'denetle') return denetleKomutu(kok, values.bolum, values.kavram)
  if (alt === 'paketle') return paketleKomutu(kok, values.paket, values.surum)
  throw new Error(`bilinmeyen alt komut: ${alt}`)
}
