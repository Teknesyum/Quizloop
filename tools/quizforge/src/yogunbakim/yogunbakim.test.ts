import { describe, expect, it } from 'vitest'
import { Question } from '../../../../src/shared/schema/question.ts'
import type { Belge } from '../antimikrobiyal/belge.ts'
import type { Parca } from '../antimikrobiyal/kulliyat.ts'
import { kitapCoz } from '../anestezi/kitap.ts'
import { yeterlikler } from '../anestezi/yapi.ts'
import { defterDenetle, YbKavram } from './defter.ts'
import { anlatimKur, donustur, kisaAd, sirala } from './paketle.ts'
import {
  YbSoru,
  parcaKitabi,
  vakaBulgulari,
  ybSoruDenetle,
  zincirler,
  type YbBaglam
} from './soru.ts'
import { haritaDenetle, katmanOf, type Bolum, type Harita, type Kaynak } from './yapi.ts'

const ytler = yeterlikler(
  [
    { ad: 'Şok', duzey: ['TT', 'A'] },
    { ad: 'Sepsis', duzey: ['ETT', 'A'] },
    { ad: 'Nadir', duzey: ['T'] },
    { ad: 'Bilgi', duzey: ['B'] }
  ],
  [
    { ad: 'Kültür', duzey: 4 },
    { ad: 'İzlem', duzey: 2 }
  ]
)

const bolumler: Bolum[] = [
  { id: 'sok', ad: 'Şok', yeterlik: ['k0', 'k2', 'k3'] },
  { id: 'enfeksiyon', ad: 'Enfeksiyon', yeterlik: ['k1', 'g0', 'g1'] }
]

const harita: Harita = {
  k0: { kitap: [1], kilavuz: [] },
  k1: { kitap: [2], kilavuz: ['kilavuz-a'] },
  k2: { yok: 'kaynak yok' },
  k3: { yok: 'kaynak yok' },
  g0: { kitap: [2], kilavuz: [] },
  g1: { yok: 'kaynak yok' }
}

const kitapBolumleri = [
  { chapter: 1, pdfPages: [10, 19] as [number, number] },
  { chapter: 2, pdfPages: [20, 29] as [number, number] }
]

const kitap = kitapCoz(
  [
    {
      pdfPage: 20,
      text: 'Sepsiste ilk saatte kan kültürü alınır ve geniş spektrumlu antibiyotik başlanır.'
    },
    {
      pdfPage: 21,
      text: 'Ortalama arter basıncı 65 mmHg üzerinde tutulur; ilk seçenek noradrenalindir.'
    }
  ]
    .map((x) => JSON.stringify(x))
    .join('\n')
)

const parcalar: Parca[] = [
  { yer: 1, baslik: 'Giriş', metin: 'This guideline updates earlier recommendations.' },
  {
    yer: 2,
    baslik: 'Fluids',
    metin: 'We recommend balanced crystalloids over normal saline for resuscitation.'
  },
  {
    yer: 3,
    baslik: 'Vasopressors',
    metin: 'We recommend norepinephrine as the first-line vasopressor.'
  }
]

const kilavuz = (id: string): Parca[] | null => (id === 'kilavuz-a' ? parcalar : null)

const belge: Belge = {
  id: 'kilavuz-a',
  ad: 'Example Guideline (karşılaştırma)',
  sinif: 'sepsis',
  yil: 2026,
  surum: '',
  tip: 'xml',
  url: 'https://example.org/a.xml',
  durum: 'acik',
  ic: '',
  ocr: '',
  ocrYer: '',
  not: ''
}

const kavram = YbKavram.parse({
  id: 'sepsis-ilk-saat',
  ad: 'Sepsiste ilk saat',
  bolum: 'enfeksiyon',
  yeterlik: ['k1'],
  agirlik: 'cekirdek',
  sayfalar: [[20, 21]],
  envanter: ['Kültür ve antibiyotik ilk saatte.'],
  anlatim: [
    { type: 'text', md: 'Sepsiste ilk saat demeti zamana bağlıdır.' },
    { type: 'sayfa', pdfSayfa: 20, alinti: 'ilk saatte kan kültürü alınır' }
  ],
  kilavuz: [
    {
      belge: 'kilavuz-a',
      yer: [2, 2],
      alinti: 'balanced crystalloids over normal saline',
      not: 'Kitapta sıvı türü yok.'
    }
  ]
})

const defterBaglami = {
  bolumler,
  govde: [10, 29] as [number, number],
  kitap,
  harita,
  kitapBolumleri,
  kilavuz
}

function soru(ek: Record<string, unknown> = {}): YbSoru {
  return YbSoru.parse({
    id: 'sepsis-ilk-saat-1',
    kavram: 'sepsis-ilk-saat',
    bolum: 'enfeksiyon',
    basamak: 1,
    tur: 'coktan-secmeli',
    kok: 'Sepsiste ilk saatte hangisi yapılır?',
    siklar: [
      { anahtar: 'A', metin: 'Kan kültürü alınır' },
      { anahtar: 'B', metin: 'Antibiyotik ertelenir' },
      { anahtar: 'C', metin: 'Sıvı kısıtlanır' },
      { anahtar: 'D', metin: 'Steroid başlanır' },
      { anahtar: 'E', metin: 'Laktat ölçülmez' }
    ],
    dogru: 'A',
    celdirici: {
      B: { neden: 'Antibiyotik geciktirilmez.', alinti: 'geniş spektrumlu antibiyotik başlanır' },
      C: { neden: 'Sıvı kısıtlaması ilk adım değildir.', alinti: 'aynı' },
      D: { neden: 'Steroid ilk saatin işi değildir.', alinti: 'aynı' },
      E: { neden: 'Laktat izlenir.', alinti: 'aynı' }
    },
    cozum: [{ type: 'text', md: 'Kültür antibiyotikten önce alınır.' }],
    kaynak: { yer: [20, 20], alintilar: ['Sepsiste ilk saatte kan kültürü alınır'] },
    zorluk: 'kolay',
    ...ek
  })
}

const baglam = (ek: Partial<YbBaglam> = {}): YbBaglam => ({
  tur: 'temel',
  kavramlar: new Map([[kavram.id, kavram]]),
  kitap,
  govde: [10, 29],
  kilavuz,
  ...ek
})

const ana: Pick<{ kaynak: Kaynak }, 'kaynak'>['kaynak'] = {
  moduller: [
    { id: 'ornek-temel', tur: 'temel', ad: 'Example', surum: '0.1.0', oturum: 30, etiketler: [] }
  ],
  kitap: {
    baslik: 'Example Book',
    dosya: 'example.pdf',
    pdf: 'example.pdf',
    kulliyat: 'pages.jsonl',
    bolumHaritasi: 'chapters.json',
    sayfaOfseti: 9,
    govde: [10, 29]
  },
  mufredat: { klinik: 'k.json', girisim: 'g.json', ad: 'Example Curriculum' }
}

describe('yeterlik haritası', () => {
  it('düzeyi vaka katmanına çevirir', () => {
    expect(ytler.map(katmanOf)).toEqual([1, 2, 3, 4, 2, 4])
  })

  it('temiz haritayı kabul eder', () => {
    expect(haritaDenetle(bolumler, ytler, harita, [1, 2], ['kilavuz-a'])).toEqual([])
  })

  it('eksik satırı, bilinmeyen bölümü ve belgeyi yakalar', () => {
    const bozuk: Harita = { ...harita, k0: { kitap: [7], kilavuz: ['yok-belge'] } }
    delete bozuk.g1
    const h = haritaDenetle(bolumler, ytler, bozuk, [1, 2], ['kilavuz-a'])
    expect(h.some((x) => x.includes('kitap bölümü 7'))).toBe(true)
    expect(h.some((x) => x.includes('yok-belge'))).toBe(true)
    expect(h.some((x) => x.includes('g1') && x.includes('haritada yok'))).toBe(true)
  })
})

describe('kavram defteri', () => {
  it('kitap ve kılavuz alıntılı kavramı kabul eder', () => {
    expect(defterDenetle([kavram], { ...defterBaglami, bolumler: [bolumler[1]!] })).toEqual(
      expect.not.arrayContaining([expect.stringContaining('sepsis-ilk-saat')])
    )
  })

  it('karşılıksız yeterliğe ve harita dışı sayfaya kavram yazdırmaz', () => {
    const k = YbKavram.parse({ ...kavram, yeterlik: ['k1', 'g1'], sayfalar: [[10, 12]] })
    const h = defterDenetle([k], defterBaglami)
    expect(h.some((x) => x.includes('g1') && x.includes('karşılıksız'))).toBe(true)
    expect(h.some((x) => x.includes('10-12') && x.includes('dışında'))).toBe(true)
  })

  it('kılavuzda geçmeyen alıntıyı ve haritada bağlı olmayan belgeyi yakalar', () => {
    const k = YbKavram.parse({
      ...kavram,
      kilavuz: [
        { belge: 'kilavuz-a', yer: [3, 3], alinti: 'balanced crystalloids over normal saline' }
      ]
    })
    expect(defterDenetle([k], defterBaglami).some((x) => x.includes('alıntısı orada yok'))).toBe(
      true
    )
  })

  it('ne kitap sayfası ne kılavuzu olan kavramı şemada reddeder', () => {
    expect(YbKavram.safeParse({ ...kavram, sayfalar: [], kilavuz: [] }).success).toBe(false)
  })
})

describe('soru denetimi', () => {
  it('kitap alıntılı temiz soruda ağır bulgu yok', () => {
    expect(ybSoruDenetle(soru(), baglam()).filter((x) => x.agir)).toEqual([])
  })

  it('kılavuz alıntısını belgenin külliyatında arar', () => {
    const q = soru({
      kaynak: {
        belge: 'kilavuz-a',
        yer: [3, 3],
        alintilar: ['norepinephrine as the first-line vasopressor']
      },
      cozum: [{ type: 'text', md: 'İlk vazopressör noradrenalindir.' }],
      celdirici: {
        B: { neden: 'Ertelemek önerilmez.', alinti: 'aynı' },
        C: { neden: 'Kısıtlama önerilmez.', alinti: 'aynı' },
        D: { neden: 'Steroid bu adım değildir.', alinti: 'aynı' },
        E: { neden: 'Laktat izlenir.', alinti: 'aynı' }
      }
    })
    expect(ybSoruDenetle(q, baglam()).filter((x) => x.agir)).toEqual([])
    const yanlis = soru({
      kaynak: {
        belge: 'kilavuz-a',
        yer: [1, 1],
        alintilar: ['norepinephrine as the first-line vasopressor']
      }
    })
    expect(ybSoruDenetle(yanlis, baglam()).some((x) => x.kod === 'alinti')).toBe(true)
  })

  it('kavrama bağlı olmayan ya da külliyatı olmayan belgeyi reddeder', () => {
    const q = soru({
      kaynak: { belge: 'baska', yer: [1, 1], alintilar: ['This guideline updates earlier'] }
    })
    expect(ybSoruDenetle(q, baglam()).map((x) => x.kod)).toContain('kilavuz-yok')
  })

  it('temel modülde hoca ve zincir, vaka modülünde hocasız soru ağırdır', () => {
    const t = ybSoruDenetle(soru({ devam: 'x-1', hoca: 'Ayşe' }), baglam()).map((x) => x.kod)
    expect(t).toEqual(expect.arrayContaining(['temel-hoca', 'temel-devam']))
    const v = ybSoruDenetle(soru(), baglam({ tur: 'vaka', hocalar: ['Ayşe'] })).map((x) => x.kod)
    expect(v).toContain('hoca-yok')
  })

  it('parça külliyatını kitap haritasına çevirir', () => {
    const k = parcaKitabi(parcalar)
    expect(k.govde).toEqual([1, 3])
    expect(k.kitap.get(2)).toContain('balanced crystalloids')
  })
})

describe('vaka zinciri', () => {
  const halka = (
    id: string,
    devam?: string,
    kok = '**60E-Sepsis**\nYoğun bakım\n\nSonraki adım?'
  ): YbSoru => soru({ id, kok, ...(devam ? { devam } : {}) })

  it('zinciri baştan sona sıralar, boyu ve başlığı denetler', () => {
    const z_ = [
      halka('v-3'),
      halka('v-1', 'v-2', '**60E-Sepsis**\nAteş ve hipotansiyon.'),
      halka('v-2', 'v-3')
    ]
    expect(zincirler(z_).map((x) => x.map((q) => q.id))).toEqual([['v-1', 'v-2', 'v-3']])
    expect(vakaBulgulari(z_)).toEqual([])
    const kisa = [halka('w-1', 'w-2'), halka('w-2', undefined, 'Sonraki adım?')]
    expect(
      vakaBulgulari(kisa)
        .map((x) => x.kod)
        .sort()
    ).toEqual(['vaka-baslik-yok', 'zincir-boy'])
  })

  it('konsültanın adla konuşmasını ağır sayar', () => {
    const k = (s: string): YbSoru[] => [
      halka('k-1', 'k-2'),
      halka(
        'k-2',
        'k-3',
        `**60E-Sepsis**\nYoğun bakım\n\n${s} Kültür üredi.\n\n**Ahmet Hoca:** Ne yaparsın?`
      ),
      halka('k-3')
    ]
    expect(vakaBulgulari(k('**Ali Hoca (Enfeksiyon):**')).map((x) => x.kod)).toEqual(['konuk-adli'])
    expect(vakaBulgulari(k('**Enfeksiyon Hastalıkları:**'))).toEqual([])
  })

  it('vaka modülünde zincirleri katmana göre sıralar', () => {
    const a = [halka('b-1', 'b-2'), halka('b-2'), halka('a-1', 'a-2'), halka('a-2')]
    const katman = (q: YbSoru): 1 | 2 | 3 | 4 => (q.id.startsWith('b') ? 1 : 3)
    const s = sirala(a, 'vaka', new Map(), new Map(), katman).map((q) => q.id)
    expect(s).toEqual(['b-1', 'b-2', 'a-1', 'a-2'])
  })
})

describe('paketleme', () => {
  const belgeler = new Map([[belge.id, belge]])

  it('kısa adı yılla kurar, parantezi atar', () => {
    expect(kisaAd(belge)).toBe('Example Guideline 2026')
  })

  it('kılavuz notunu anlatıma ipucu olarak ekler', () => {
    const a = anlatimKur(kavram, belgeler)
    expect(a).toHaveLength(3)
    expect(a[1]).toMatchObject({ type: 'hint' })
    expect(a[2]).toMatchObject({ type: 'sayfa' })
  })

  it('kitap sorusunu sayfa bloğuyla, kılavuz sorusunu ek iz bloğu olmadan çevirir', () => {
    const c = { bolumler, kitap, kaynak: ana, belgeler, katman: 2 as const }
    const k = Question.parse(donustur(soru(), kavram, c))
    expect(k.solution.at(-1)).toMatchObject({ type: 'sayfa', pdfSayfa: 20 })
    expect(k.source.pages).toEqual([11, 11])
    expect(k.tags).toContain('katman:ETT')
    const q = soru({
      kaynak: {
        belge: 'kilavuz-a',
        yer: [3, 3],
        alintilar: ['norepinephrine as the first-line vasopressor']
      }
    })
    const g = Question.parse(donustur(q, kavram, c))
    expect(g.solution.some((x) => x.type === 'sayfa' || x.type === 'hint')).toBe(false)
    expect(g.source.file).toBe('Example Guideline 2026')
    expect(g.source.pages).toEqual([3, 3])
    expect(g.tags).toContain('kaynak:kilavuz-a')
  })
})
