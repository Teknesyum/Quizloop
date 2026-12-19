import { describe, expect, it } from 'vitest'
import { Question } from '../../../../src/shared/schema/question.ts'
import { defterDenetle, kavramHedefleri, type Kavram } from './defter.ts'
import { alintiAra, kitapCoz } from './kitap.ts'
import { alintiSayfasi, donustur, gosterim, kullanilanBolumler, satirKir } from './paketle.ts'
import { ajanDenetle, oncekiHalkalar, ogrenimBulgulari, soruDenetle, zincirBulgulari, type HamSoru } from './soru.ts'
import { bolumBasligi, haritaDenetle, katmanOf, yeterlikler, type Bolum, type Kaynak } from './yapi.ts'

const ytler = yeterlikler(
  [
    { ad: 'Arrest', duzey: ['TT', 'A'] },
    { ad: 'Sepsis', duzey: ['T'] },
    { ad: 'Nadir', duzey: ['B'] }
  ],
  [
    { ad: 'Entübasyon', duzey: 4 },
    { ad: 'Blok', duzey: 3 },
    { ad: 'İzlem', duzey: 2 }
  ]
)

const bolumler: Bolum[] = [
  { id: 'arrest', ad: 'Arrest', katman: 1, yeterlik: ['k0'] },
  { id: 'havayolu', ad: 'Havayolu', katman: 2, yeterlik: ['g0'] },
  { id: 'sepsis', ad: 'Sepsis', katman: 3, yeterlik: ['k1'] },
  { id: 'blok', ad: 'Blok', katman: 4, yeterlik: ['g1'] }
]

const kitap = kitapCoz(
  [
    { pdfPage: 30, text: 'Ventriküler fibrilasyonda ilk tedavi hemen defibrilasyondur. Göğüs basısı dakikada 100 ile 120 hızında yapılır.' },
    { pdfPage: 31, text: 'Asistoli şoklanabilir bir ritim değildir; adrenalin verilir ve basıya devam edilir.' },
    { pdfPage: 32, text: 'Amiodaron dirençli ventriküler fibrilasyonda kullanılır.' }
  ]
    .map((x) => JSON.stringify(x))
    .join('\n')
)

const kavram: Kavram = {
  id: 'vf-defibrilasyon',
  ad: 'VF ve defibrilasyon',
  bolum: 'arrest',
  yeterlik: ['k0'],
  agirlik: 'cekirdek',
  sayfalar: [[30, 31]],
  envanter: ['VF ilk tedavisi defibrilasyondur.'],
  anlatim: [
    { type: 'text', md: 'Şoklanabilir ritimde ilk adım defibrilasyondur.' },
    { type: 'text', md: '- Şok hemen verilir.' },
    { type: 'sayfa', pdfSayfa: 30, alinti: 'ilk tedavi hemen defibrilasyondur' }
  ]
}

const kaynak: Pick<{ kaynak: Kaynak }, 'kaynak'> = {
  kaynak: {
    modul: { id: 'ornek-anestezi', ad: 'Example', surum: '0.1.0', etiketler: [] },
    kitap: {
      baslik: 'Example Book',
      dosya: 'example.pdf',
      pdf: 'example.pdf',
      kulliyat: 'pages.jsonl',
      bolumHaritasi: 'chapters.json',
      sayfaOfseti: 20,
      govde: [22, 900]
    },
    mufredat: { klinik: 'k.json', girisim: 'g.json', ad: 'Example Curriculum' }
  }
}

function soru(ek: Partial<HamSoru> = {}): HamSoru {
  return {
    id: 'vf-defibrilasyon-b2-1',
    kavram: 'vf-defibrilasyon',
    bolum: 'arrest',
    basamak: 2,
    tur: 'coktan-secmeli',
    kok: 'Monitörde ventriküler fibrilasyon görülen hastada ilk ne yaparsınız?',
    siklar: [
      { anahtar: 'A', metin: 'Adrenalin veririm' },
      { anahtar: 'B', metin: 'Defibrile ederim' },
      { anahtar: 'C', metin: 'Amiodaron veririm' },
      { anahtar: 'D', metin: 'Atropin veririm' },
      { anahtar: 'E', metin: 'Pacing başlatırım' }
    ],
    dogru: 'B',
    celdirici: {
      A: { neden: 'Adrenalin asistolide verilir.', alinti: 'adrenalin verilir ve basıya devam edilir' },
      C: { neden: 'Amiodaron dirençli VF içindir.', alinti: 'aynı' },
      D: { neden: 'Atropin VF tedavisi değildir.', alinti: 'aynı' },
      E: { neden: 'Pacing VF tedavisi değildir.', alinti: 'aynı' }
    },
    cozum: [{ type: 'text', md: 'Şoklanabilir ritimde gecikmeden şok verilir.' }],
    kaynak: { yer: [30, 31], alintilar: ['Ventriküler fibrilasyonda ilk tedavi hemen defibrilasyondur.'] },
    zorluk: 'kolay',
    etiketler: [],
    vurgu: [],
    ...ek
  }
}

const baglam = {
  kavramlar: new Map([[kavram.id, kavram]]),
  kitap,
  govde: [22, 900] as [number, number],
  sekiller: null
}

describe('yeterlik haritası', () => {
  it('düzeyi katmana çevirir', () => {
    expect(ytler.map(katmanOf)).toEqual([1, 3, null, 2, 4, null])
  })

  it('temiz haritada hata vermez, eksik ve yanlış katmanı yakalar', () => {
    expect(haritaDenetle(bolumler, ytler)).toEqual([])
    const bozuk: Bolum[] = [
      { id: 'arrest', ad: 'Arrest', katman: 1, yeterlik: ['k0', 'k1'] },
      { id: 'havayolu', ad: 'Havayolu', katman: 2, yeterlik: ['g0', 'g9'] }
    ]
    const h = haritaDenetle(bozuk, ytler)
    expect(h.some((x) => x.includes('k1') && x.includes('katman 3'))).toBe(true)
    expect(h.some((x) => x.includes('g9 müfredatta yok'))).toBe(true)
    expect(h.some((x) => x.includes('g1') && x.includes('hiçbir bölümde yok'))).toBe(true)
  })

  it('bölüm başlığı sıra numarası ve adla kurulur, katman öneki taşımaz', () => {
    expect(bolumBasligi(bolumler, bolumler[2]!)).toBe('03 Sepsis')
  })
})

describe('kavram defteri', () => {
  const c = { bolumler, govde: [22, 900] as [number, number], kitap, sekiller: null }

  it('geçerli kavramı kabul eder', () => {
    expect(defterDenetle([kavram], c)).toEqual([])
  })

  it('sayfa bloğu ve alıntı olmadan reddeder', () => {
    const k: Kavram = {
      ...kavram,
      anlatim: [
        { type: 'hint', md: 'İpucu' },
        { type: 'sayfa', pdfSayfa: 30, alinti: 'bu cümle kitapta geçmiyor' }
      ]
    }
    const h = defterDenetle([k], c)
    expect(h.some((x) => x.includes('ilk bloğu text değil'))).toBe(true)
    expect(h.some((x) => x.includes('alıntısı o sayfada yok'))).toBe(true)
  })

  it('soru hedefini çekirdek ağırlıkla dağıtır', () => {
    const cevre: Kavram = { ...kavram, id: 'asistoli', agirlik: 'cevre' }
    const h = kavramHedefleri(bolumler[0]!, [kavram, cevre])
    expect(h.get('vf-defibrilasyon')).toBe(27)
    expect(h.get('asistoli')).toBe(13)
  })
})

describe('soru denetimi', () => {
  it('temiz soruda ağır bulgu yok', () => {
    expect(soruDenetle(soru(), baglam).filter((b) => b.agir)).toEqual([])
  })

  it('kitapta olmayan alıntıyı ve sayıyı yakalar', () => {
    const q = soru({
      kaynak: { yer: [30, 31], alintilar: ['Defibrilasyon her zaman 200 joule ile yapılır.'] },
      siklar: soru().siklar.map((s) => (s.anahtar === 'B' ? { ...s, metin: '200 joule ile defibrile ederim' } : s))
    })
    const kodlar = soruDenetle(q, baglam).map((b) => b.kod)
    expect(kodlar).toContain('alinti')
    expect(kodlar).not.toContain('sayi-sik')
    const q2 = soru({
      siklar: soru().siklar.map((s) => (s.anahtar === 'B' ? { ...s, metin: '360 joule ile defibrile ederim' } : s))
    })
    expect(soruDenetle(q2, baglam).map((b) => b.kod)).toContain('sayi-sik')
  })

  it('açık uçlu soruda beklenen cevap ister, şık istemez', () => {
    const acik = soru({ tur: 'acik-uclu', siklar: [], dogru: undefined, celdirici: {} })
    expect(soruDenetle(acik, baglam).map((b) => b.kod)).toEqual(['beklenen-yok'])
    const tamam = { ...acik, beklenen: 'Hemen defibrilasyon yapılır.' }
    expect(soruDenetle(tamam, baglam)).toEqual([])
  })

  it('ajan çıktısında açık uçlu soru yalnız çıkarıma bakar', () => {
    const acik = soru({ id: 'acik-1', tur: 'acik-uclu', siklar: [], dogru: undefined, beklenen: 'x' })
    const b = ajanDenetle(
      [soru(), acik],
      [{ id: 'vf-defibrilasyon-b2-1', cevap: 'B' }],
      [
        { id: 'vf-defibrilasyon-b2-1', dogru: 'B', karar: 'cikiyor', dislanamayan: [] },
        { id: 'acik-1', dogru: null, karar: 'yetersiz', dislanamayan: [] }
      ]
    )
    expect(b.map((x) => `${x.id}:${x.kod}`)).toEqual(['acik-1:cikarim'])
  })

  it('jüri sesini, vaka başlığını ve vurguyu denetler', () => {
    const j = { ...baglam, hocalar: ['Deniz'] }
    const kodlar = (q: HamSoru): string[] => soruDenetle(q, j).map((b) => b.kod)
    expect(kodlar(soru())).toContain('hoca-yok')
    const tamam = soru({ hoca: 'Deniz', kok: '**55K-Kolesistektomi**\nDM, HT\n\n**Deniz Hoca:** Ne yaparsın?', vurgu: ['55K'], ogrenim: 'Şokta ilk adım defibrilasyondur.' })
    expect(kodlar(tamam)).toEqual([])
    expect(kodlar({ ...tamam, ogrenim: undefined })).toContain('ogrenim-yok')
    expect(ogrenimBulgulari([tamam, { ...tamam, id: 'b', ogrenim: 'şokta ilk adım defibrilasyondur' }]).map((x) => x.kod)).toEqual(['ogrenim-tekrar'])
    expect(ogrenimBulgulari([{ ...tamam, eski: 'x' }, { ...tamam, id: 'b', ogrenim: 'Başka bir bilgi burada.', eski: 'x' }]).map((x) => x.kod)).toEqual(['eski-cift'])
    expect(kodlar({ ...tamam, hoca: 'Mehmet' })).toContain('hoca-bilinmiyor')
    expect(kodlar({ ...tamam, kok: '**Deniz Hoca:** Elli beş yaşında kadın hasta. Ne yaparsın?' })).toContain('yas-yazili')
    expect(kodlar({ ...tamam, kok: '**55 K Kolesistektomi** **Deniz Hoca:** Ne yaparsın?' })).toContain('vaka-baslik')
    expect(kodlar({ ...tamam, vurgu: ['67E'] })).toContain('vurgu-yok')
  })

  it('çeldirici açıklaması doğru cevabı söyleyemez', () => {
    const q = soru()
    const yanlis = q.siklar.find((s) => s.anahtar !== q.dogru)!.anahtar
    const ele = soru({
      celdirici: { ...q.celdirici, [yanlis]: { neden: 'Doğru cevap hemen şok vermektir.', alinti: 'aynı' } }
    })
    expect(soruDenetle(ele, baglam).map((b) => b.kod)).toContain('ele-verir')
  })

  it('zincir bağlarını denetler ve önceki halkaları kör girdisine taşır', () => {
    const a = soru({ id: 'z-1', devam: 'z-2' })
    const b = soru({ id: 'z-2', devam: 'z-3' })
    const c = soru({ id: 'z-3' })
    expect(zincirBulgulari([a, b, c])).toEqual([])
    expect(oncekiHalkalar([a, b, c]).get('z-3')?.map((x) => x.kok)).toEqual([a.kok, b.kok])
    const kodlar = zincirBulgulari([a, { ...b, devam: 'z-1' }, soru({ id: 'z-4', devam: 'yok' })]).map((x) => x.kod)
    expect(kodlar).toContain('devam-dongu')
    expect(kodlar).toContain('devam-yok')
    expect(zincirBulgulari([a, soru({ id: 'z-5', devam: 'z-2' }), b, c]).map((x) => x.kod)).toContain('devam-cift')
    expect(zincirBulgulari([soru({ id: 'z-6', devam: 'z-7' }), soru({ id: 'z-7', kavram: 'baska' })]).map((x) => x.kod)).toContain('devam-kavram')
  })
})

describe('paketleme', () => {
  it('alıntıyı bulunduğu sayfaya bağlar', () => {
    expect(alintiSayfasi(kitap, [30, 31], 'şoklanabilir bir ritim değildir')).toBe(31)
    expect(alintiAra(kitap, 'Amiodaron dirençli ventriküler')).toEqual([32])
    expect(alintiAra(kitap, 'devam edilir. Amiodaron dirençli')).toEqual([31])
  })

  it('kaynak alıntısını okunur gösterir, sayfa kartını ham bırakır', () => {
    expect(gosterim('kalsiyum glu- konat ve  ödem', [['salmımı', 'salınımı']])).toBe('kalsiyum glukonat ve ödem')
    expect(gosterim('histamin salmımı artar; Na- K pompası', [['salmımı', 'salınımı']])).toBe(
      'histamin salınımı artar; Na- K pompası'
    )
    const q = donustur(
      soru({ kaynak: { yer: [30, 31], alintilar: ['Ventriküler fibrilasyonda ilk tedavi hemen defibrilasyondur.'] } }),
      bolumler,
      kavram,
      kitap,
      kaynak,
      [['defibrilasyondur', 'şoktur']]
    )
    expect(q.source.quote).toBe('Ventriküler fibrilasyonda ilk tedavi hemen şoktur.')
    expect(q.solution.at(-1)).toMatchObject({ alinti: 'Ventriküler fibrilasyonda ilk tedavi hemen defibrilasyondur.' })
  })

  it('ham soruyu anlatımlı, sayfa bloklu geçerli soruya çevirir', () => {
    const q = donustur(soru(), bolumler, kavram, kitap, kaynak)
    expect(Question.parse(q)).toBeTruthy()
    expect(q.source.pages).toEqual([10, 11])
    expect(q.source.chapter).toBe('01 Arrest')
    expect(q.anlatim).toEqual(kavram.anlatim)
    expect(q.solution.at(-1)).toEqual({
      type: 'sayfa',
      pdfSayfa: 30,
      alinti: 'Ventriküler fibrilasyonda ilk tedavi hemen defibrilasyondur.'
    })
    expect(q.tags).toContain('yeterlik:k0')
    const acik = donustur(
      soru({ tur: 'acik-uclu', siklar: [], dogru: undefined, celdirici: {}, beklenen: 'Defibrilasyon.' }),
      bolumler,
      kavram,
      kitap,
      kaynak
    )
    expect(Question.parse(acik).kind).toBe('acik-uclu')
  })

  it('yalnız başvurulan kitap bölümlerini seçer', () => {
    const harita = {
      chapters: [
        { chapter: 1, pdfPages: [22, 29] as [number, number] },
        { chapter: 2, pdfPages: [30, 40] as [number, number] },
        { chapter: 3, pdfPages: [41, 50] as [number, number] }
      ]
    }
    expect(kullanilanBolumler([30, 31, 45], harita)).toEqual({ kullanilan: [2, 3], atlanacak: [1] })
  })
})

it('vaka başlığı satırları ayrı kalır', () => {
  expect(satirKir('**55K-Kolesistektomi**\nDM, HT\n\n**Arzu Hoca:** Soru?\nDevam')).toBe(
    '**55K-Kolesistektomi**  \nDM, HT\n\n**Arzu Hoca:** Soru?\nDevam'
  )
  expect(satirKir('Düz kök\nikinci')).toBe('Düz kök\nikinci')
})
