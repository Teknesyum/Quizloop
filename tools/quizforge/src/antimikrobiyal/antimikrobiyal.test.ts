import { describe, expect, it } from 'vitest'
import { belgeleriCoz, eskiMi, govdeHatasi, sabitle, type Belge, type Surumler } from './belge.ts'
import { BOLUMLER, PAKETLER } from './bolum.ts'
import { defterCoz, defterDenetle, defterOzeti } from './defter.ts'
import {
  HamSoru,
  ajanBulgulari,
  celiskiGruplari,
  cikarimGirdisi,
  dozBulgusu,
  dozEtiketBulgusu,
  korGirdisi,
  sayilar,
  soruDenetle,
  yazimKurallari,
  type Baglam
} from './denetim.ts'
import { alintiAra, alintiVar, htmlParcala, varlikCoz, xmlParcala, type Parca } from './kulliyat.ts'
import { bolumBasligi, donustur, grupBasligi, sirala } from './paketle.ts'
import { Question } from '../../../../src/shared/schema/question.ts'

const belge = (id: string, ek: Partial<Belge> = {}): Belge => ({
  id,
  ad: id,
  sinif: 'sendrom',
  yil: 2024,
  surum: '',
  tip: 'pdf',
  url: `https://ornek.test/${id}.pdf`,
  durum: 'acik',
  not: '',
  ic: '',
  ocr: '',
  ocrYer: '',
  ...ek
})

const SAYFA: Parca[] = [
  {
    yer: 12,
    baslik: '',
    metin:
      'Ayaktan tedavi edilen ve ek hastalığı olmayan erişkinde amoksisilin 1 g günde üç kez önerilir. Tedavi süresi en az 5 gündür. Makrolid tek başına yalnız pnömokok direnci %25 altında ise seçilir.'
  },
  {
    yer: 13,
    baslik: '',
    metin: 'Florokinolonlar ek hastalığı olan hastada seçenektir; QT uzaması yapabilir.'
  }
]

const baglam = (ek: Partial<Baglam> = {}): Baglam => ({
  belgeler: new Map([
    ['tkp-2019', belge('tkp-2019')],
    ['tkp-eski', belge('tkp-eski', { yil: 2007 })],
    ['tkp-tr', belge('tkp-tr')]
  ]),
  kavramlar: new Map(
    defterCoz(`
- id: tkp-ayaktan-secim
  ad: Ayaktan TKP'de ilk seçenek
  bolum: solunum
  agirlik: cekirdek
  envanter: [ek hastalıksız erişkinde ilk seçenek]
  belgeler:
    - { id: tkp-2019, basamaklar: [1, 2, 3, 4, 5] }
    - { id: tkp-eski, basamaklar: [1] }
`).map((k) => [k.id, k])
  ),
  kulliyat: () => SAYFA,
  buYil: 2026,
  ...ek
})

const soru = (ek: Record<string, unknown> = {}): HamSoru =>
  HamSoru.parse({
    id: 'tkp-ayaktan-secim-b1-1',
    kavram: 'tkp-ayaktan-secim',
    bolum: 'solunum',
    basamak: 1,
    tur: 'tek-dogru',
    kok: 'Ek hastalığı olmayan, ayaktan izlenecek erişkin pnömoni hastasında ilk seçenek hangisidir?',
    siklar: [
      { anahtar: 'A', metin: 'Amoksisilin' },
      { anahtar: 'B', metin: 'Levofloksasin' },
      { anahtar: 'C', metin: 'Seftriakson' },
      { anahtar: 'D', metin: 'Meropenem' },
      { anahtar: 'E', metin: 'Vankomisin' }
    ],
    dogru: 'A',
    celdirici: {
      B: {
        neden: 'Ek hastalığı olana ayrılır',
        alinti: 'Florokinolonlar ek hastalığı olan hastada seçenektir'
      },
      C: { neden: 'Ayaktan ilk seçenek değil', alinti: 'aynı' },
      D: { neden: 'Ayaktan ilk seçenek değil', alinti: 'aynı' },
      E: { neden: 'Ayaktan ilk seçenek değil', alinti: 'aynı' }
    },
    cozum: [{ type: 'text', md: 'Ek hastalık yoksa amoksisilin; süre en az 5 gün.' }],
    kaynak: {
      belge: 'tkp-2019',
      yer: [12, 13],
      alintilar: ['ek hastalığı olmayan erişkinde amoksisilin 1 g günde üç kez önerilir']
    },
    zorluk: 'kolay',
    etiketler: [],
    ...ek
  })

const kodlar = (q: HamSoru, c = baglam()): string[] => soruDenetle(q, c).map((b) => b.kod)

describe('bolum', () => {
  it('bölüm kimlikleri tekildir ve her biri bir pakete bağlıdır', () => {
    expect(new Set(BOLUMLER.map((b) => b.id)).size).toBe(BOLUMLER.length)
    expect(BOLUMLER.every((b) => PAKETLER[b.paket].startsWith('antimikrobiyal-'))).toBe(true)
  })
})

describe('belge', () => {
  it('yinelenen kimliği ve adressiz açık belgeyi reddeder', () => {
    const satir = (id: string, url: string): string =>
      `- { id: ${id}, ad: x, sinif: s, yil: 2024, tip: pdf, url: "${url}", durum: acik }\n`
    expect(() =>
      belgeleriCoz(satir('aaa', 'https://a.test/a') + satir('aaa', 'https://a.test/b'))
    ).toThrow(/iki kez/)
    expect(() => belgeleriCoz(satir('aaa', 'http://a.test/a'))).toThrow(/https/)
  })

  it('gövdeyi türüne göre tanır', () => {
    expect(govdeHatasi('pdf', Buffer.from('%PDF-1.7 ...'))).toBeNull()
    expect(govdeHatasi('pdf', Buffer.from('<html>404</html>'))).toBe('PDF başlığı yok')
    expect(govdeHatasi('html', Buffer.from('<!doctype html><html>Just a moment...</html>'))).toBe(
      'engel sayfası'
    )
    expect(govdeHatasi('xlsx', Buffer.from('PK\u0003\u0004'))).toBeNull()
  })

  it('ilk indirmeyi sabitler, değişeni eski listesine alır', () => {
    const s: Surumler = {}
    const b = belge('abc')
    expect(sabitle(s, b, Buffer.from('bir'), '2026-10-05')).toBe('yeni')
    expect(sabitle(s, b, Buffer.from('bir'), '2026-10-06')).toBe('ayni')
    const ilk = s.abc?.sha256
    expect(sabitle(s, b, Buffer.from('iki'), '2026-11-01')).toBe('degisti')
    expect(s.abc?.onceki).toEqual([{ sha256: ilk, indirildi: '2026-10-05' }])
  })

  it('sekiz yılı aşan rehberi eski sayar', () => {
    expect(eskiMi({ yil: 2018 }, 2026)).toBe(false)
    expect(eskiMi({ yil: 2017 }, 2026)).toBe(true)
  })
})

describe('kulliyat', () => {
  it('HTML sayfasını başlıklardan böler, gezinmeyi atar', () => {
    const p = htmlParcala(
      `<html><body><nav>Ana sayfa menüsü burada durur ve atılır, çok uzun bir gezinme</nav><main>
      <h2>Empirik tedavi</h2><p>Ek hastalığı olmayan eri&#351;kinde amoksisilin &ge; 5 gün verilir.</p>
      <h2>Süre</h2><p>Klinik yanıt alınan hastada tedavi beş günde kesilebilir, daha uzunu gerekmez.</p>
      </main></body></html>`
    )
    expect(p.map((x) => x.baslik)).toEqual(['Empirik tedavi', 'Süre'])
    expect(p[0]?.metin).toContain('erişkinde amoksisilin ≥ 5 gün')
    expect(p.map((x) => x.yer)).toEqual([1, 2])
  })

  it('JATS gövdesini bölüm başlıklarından böler', () => {
    const p = xmlParcala(
      `<article><front><abstract><p>Özet metni burada yeterince uzun bir cümle olarak durur.</p></abstract></front>
      <body><sec><title>Recommendations</title><p>Vancomycin trough monitoring is no longer recommended <xref>12</xref> for most patients.</p></sec></body></article>`
    )
    expect(p.at(-1)?.baslik).toBe('Recommendations')
    expect(p.at(-1)?.metin).not.toContain('12')
  })

  it('varlıkları çözer', () => {
    expect(varlikCoz('&beta;-laktam &lt; 2 &#x3bc;g')).toBe('β-laktam < 2 μg')
  })

  it('alıntıyı aralıkta arar ve yerini bulur', () => {
    expect(alintiVar(SAYFA, [12, 12], 'tedavi süresi en az 5 gündür')).toBe(true)
    expect(alintiVar(SAYFA, [13, 13], 'tedavi süresi en az 5 gündür')).toBe(false)
    expect(alintiAra(SAYFA, 'QT uzaması')).toEqual([13])
  })

  it('kelime içi başıboş boşluğu ve satır sonu tiresini hoş görür', () => {
    const p: Parca[] = [
      {
        yer: 1,
        baslik: '',
        metin: 'böbrek yetmezliği olan has talarda florokin olon dozu methicillin-\nresistant'
      }
    ]
    expect(alintiVar(p, [1, 1], 'hastalarda florokinolon dozu')).toBe(true)
    expect(alintiVar(p, [1, 1], 'methicillin-resistant')).toBe(true)
    expect(alintiVar(p, [1, 1], 'hastalarda makrolid dozu')).toBe(false)
  })
})

describe('defter', () => {
  const belgeler = [belge('tkp-2019'), belge('kapali', { durum: 'kapali', url: '' })]

  it('basamağı kaynaksız kalan, bölümü ya da belgesi olmayan kavramı yakalar', () => {
    const k = defterCoz(`
- id: bir-kavram
  ad: Bir
  bolum: solunum
  agirlik: cekirdek
  envanter: [x]
  belgeler: [{ id: tkp-2019, basamaklar: [1, 2, 3] }]
- id: iki-kavram
  ad: İki
  bolum: yok-bolum
  agirlik: cevre
  envanter: [x]
  ikiz: [olmayan]
  belgeler: [{ id: kapali, basamaklar: [1, 2, 3] }]
`)
    const h = defterDenetle(k, belgeler)
    expect(h).toEqual([
      'bir-kavram: kaynağı olmayan basamak: 4, 5',
      'iki-kavram: bölüm yok: yok-bolum',
      'iki-kavram: belge listede yok ya da kapalı: kapali',
      'iki-kavram: ikiz kavram yok: olmayan'
    ])
  })

  it('bölüm başına soru aralığını sayar', () => {
    const k = defterCoz(`
- { id: aaa, ad: A, bolum: solunum, agirlik: cekirdek, envanter: [x], belgeler: [{ id: tkp-2019, basamaklar: [1,2,3,4,5] }] }
- { id: bbb, ad: B, bolum: solunum, agirlik: cevre, envanter: [x], belgeler: [{ id: tkp-2019, basamaklar: [1,2,3] }] }
`)
    expect(defterOzeti(k)).toMatchObject([{ bolum: 'solunum', kavram: 2, enAz: 11, enCok: 17 }])
  })
})

describe('sayilar', () => {
  it('sayıyı, ondalığı ve birimli sayıyı toplar; harfe yapışığı atlar', () => {
    expect(sayilar('1 g günde 3 kez, 4,5 g, %25, 7-10 gün, 1.000 mg')).toEqual(
      expect.arrayContaining(['1', '3', '4.5', '25', '1000'])
    )
    expect(sayilar('CYP3A4 ve COVID-19 ile H1N1')).toEqual([])
    expect(sayilar('500mg')).toEqual(['500'])
  })
})

describe('yazım kuralları', () => {
  it('temiz soruda bulgu vermez', () => {
    expect(yazimKurallari(soru())).toEqual([])
  })

  it('olumsuz kökü ve toplu şıkkı yakalar', () => {
    const q = soru({
      kok: 'Aşağıdakilerden hangisi ilk seçenek değildir?',
      siklar: [
        { anahtar: 'A', metin: 'Amoksisilin' },
        { anahtar: 'B', metin: 'Levofloksasin' },
        { anahtar: 'C', metin: 'Seftriakson' },
        { anahtar: 'D', metin: 'Meropenem' },
        { anahtar: 'E', metin: 'Hepsi' }
      ]
    })
    expect(yazimKurallari(q).map((b) => b.kod)).toEqual(['olumsuz-kok', 'toplu-sik'])
  })

  it('en uzun doğru şıkkı ve kökle ortak kelimeyi uyarı olarak verir', () => {
    const q = soru({
      kok: 'Pnömokok direncinin düşük olduğu bölgede makrolid hangi koşulda seçilir?',
      siklar: [
        { anahtar: 'A', metin: 'Pnömokok direncinin yüzde yirmi beşin altında olduğu bölgede' },
        { anahtar: 'B', metin: 'Her hastada' },
        { anahtar: 'C', metin: 'Yoğun bakımda' },
        { anahtar: 'D', metin: 'Gebelikte' },
        { anahtar: 'E', metin: 'Çocukta' }
      ]
    })
    const b = yazimKurallari(q)
    expect(b.map((x) => x.kod)).toEqual(['uzun-dogru', 'kelime-ipucu'])
    expect(b.every((x) => !x.agir)).toBe(true)
  })
})

describe('soruDenetle', () => {
  it('temiz soruyu geçirir', () => {
    expect(soruDenetle(soru(), baglam())).toEqual([])
  })

  it('belgede olmayan alıntıyı ve aralık dışı alıntıyı yakalar', () => {
    expect(
      kodlar(
        soru({
          kaynak: {
            belge: 'tkp-2019',
            yer: [12, 13],
            alintilar: ['amoksisilin her zaman yeterlidir']
          }
        })
      )
    ).toContain('alinti')
    expect(
      kodlar(
        soru({
          kaynak: { belge: 'tkp-2019', yer: [13, 13], alintilar: ['Tedavi süresi en az 5 gündür'] },
          celdirici: {
            B: { neden: 'x', alinti: 'aynı' },
            C: { neden: 'x', alinti: 'aynı' },
            D: { neden: 'x', alinti: 'aynı' },
            E: { neden: 'x', alinti: 'aynı' }
          }
        })
      )
    ).toContain('alinti')
  })

  it('doğru şıktaki sayı alıntıda, çözümdeki sayı aralıkta yoksa yakalar', () => {
    const q = soru({
      siklar: [
        { anahtar: 'A', metin: 'Amoksisilin, 7 gün' },
        { anahtar: 'B', metin: 'Levofloksasin, 7 gün' },
        { anahtar: 'C', metin: 'Seftriakson, 7 gün' },
        { anahtar: 'D', metin: 'Meropenem, 7 gün' },
        { anahtar: 'E', metin: 'Vankomisin, 7 gün' }
      ],
      cozum: [{ type: 'text', md: 'Süre 14 gündür.' }]
    })
    const k = kodlar(q)
    expect(k).toContain('sayi-sik')
    expect(k).toContain('sayi-cozum')
  })

  it('kökte verilen sayıyı çözümde serbest bırakır', () => {
    const q = soru({
      kok: 'Kreatinin klirensi 38 olan, ek hastalığı bulunmayan erişkin pnömoni hastasında ilk seçenek hangisidir?',
      cozum: [{ type: 'text', md: 'Klirens 38 olsa da seçim değişmez.' }]
    })
    expect(kodlar(q)).not.toContain('sayi-cozum')
  })

  it('çeldirici açıklaması eksikse ya da alıntısı kaynakta yoksa yakalar', () => {
    expect(
      kodlar(
        soru({
          celdirici: {
            B: { neden: 'x', alinti: 'Levofloksasin hiçbir zaman verilmez' },
            C: { neden: 'x', alinti: 'aynı' },
            D: { neden: 'x', alinti: 'AYNI' }
          }
        })
      )
    ).toEqual(['celdirici-alinti', 'celdirici-yok'])
  })

  it('kavramı başka bölümde soran soruyu yakalar, çok adımlı vakaya izin verir', () => {
    expect(kodlar(soru({ bolum: 'florokinolonlar' }))).toContain('ev-bolum')
    expect(kodlar(soru({ bolum: 'vaka-sinavi', basamak: 5 }))).not.toContain('ev-bolum')
  })

  it('defterde olmayan kavramı ve kavramın belgesi olmayan kaynağı yakalar', () => {
    expect(kodlar(soru({ kavram: 'yok' }))).toContain('kavram-yok')
    expect(
      kodlar(
        soru({
          kaynak: { belge: 'tkp-tr', yer: [12, 13], alintilar: ['Tedavi süresi en az 5 gündür'] }
        })
      )
    ).toContain('belge-defter')
  })

  it('eski rehberde kökte yıl ister', () => {
    const eski = {
      kaynak: {
        belge: 'tkp-eski',
        yer: [12, 13],
        alintilar: ['ek hastalığı olmayan erişkinde amoksisilin 1 g günde üç kez önerilir']
      }
    }
    expect(kodlar(soru(eski))).toContain('eski-rehber')
    expect(
      kodlar(
        soru({
          ...eski,
          kok: '2007 tarihli rehberde ek hastalıksız erişkinde ilk seçenek hangisidir?'
        })
      )
    ).not.toContain('eski-rehber')
  })

  it('iki belgeyi yalnız çelişki türünde ya da çapraz doğrulamada kabul eder', () => {
    const ikinci = {
      ikinciKaynak: { belge: 'tkp-tr', yer: [12, 12], alintilar: ['Tedavi süresi en az 5 gündür'] }
    }
    expect(kodlar(soru(ikinci))).toContain('iki-belge')
    expect(kodlar(soru({ ...ikinci, tur: 'celiski' }))).toEqual([])
    expect(kodlar(soru({ ...ikinci, etiketler: ['sure'] }))).toEqual([])
    expect(kodlar(soru({ tur: 'celiski' }))).toContain('celiski-tek')
    expect(kodlar(soru({ etiketler: ['gebelik'] }))).toContain('capraz-yok')
  })
})

describe('doz kuralı', () => {
  const dozlu = soru({
    siklar: [
      { anahtar: 'A', metin: '1 g günde üç kez' },
      { anahtar: 'B', metin: '2 g günde üç kez' },
      { anahtar: 'C', metin: '3 g günde üç kez' },
      { anahtar: 'D', metin: '4 g günde üç kez' },
      { anahtar: 'E', metin: '5 g günde üç kez' }
    ]
  })

  it('şıkları yalnız sayıyla ayrılan soruda doz etiketi ister', () => {
    expect(dozEtiketBulgusu(dozlu).map((b) => b.kod)).toEqual(['doz-etiketsiz'])
    expect(dozEtiketBulgusu(soru())).toEqual([])
  })

  it('süre etiketli soruda doz etiketi istemez', () => {
    expect(dozEtiketBulgusu({ ...dozlu, etiketler: ['sure'] })).toEqual([])
  })

  it('bölümde yüzde beşi aşan doz sorusunu yakalar', () => {
    const temiz = Array.from({ length: 37 }, () => soru())
    const doz = (n: number): HamSoru[] =>
      Array.from({ length: n }, () => soru({ etiketler: ['doz'] }))
    expect(dozBulgusu([...temiz, ...doz(3)]).map((b) => b.kod)).toEqual(['doz-tavani'])
    expect(dozBulgusu([...temiz, soru(), soru(), ...doz(1)])).toEqual([])
  })
})

describe('ajan katmanları', () => {
  it('kör çözücüye anahtarı, çıkarım ajanına çözümü vermez', () => {
    const q = soru()
    expect(Object.keys(korGirdisi(q))).toEqual(['id', 'kok', 'siklar'])
    expect(Object.keys(cikarimGirdisi(q))).toEqual(['id', 'alintilar', 'kok', 'siklar'])
  })

  it('uyuşmayan kör cevabı, çıkmayan alıntıyı ve dışlanamayan şıkkı raporlar', () => {
    const q = soru()
    expect(
      ajanBulgulari(
        [q],
        [{ id: q.id, cevap: 'A' }],
        [{ id: q.id, dogru: 'A', karar: 'cikiyor', dislanamayan: ['A'] }]
      )
    ).toEqual([])
    expect(
      ajanBulgulari(
        [q],
        [{ id: q.id, cevap: 'B' }],
        [{ id: q.id, dogru: null, karar: 'yetersiz', dislanamayan: ['C'] }]
      ).map((b) => b.kod)
    ).toEqual(['kor', 'cikarim', 'celdirici-dislanamadi'])
    expect(ajanBulgulari([q], [], []).map((b) => b.kod)).toEqual(['kor-yok', 'cikarim-yok'])
  })

  it('aynı kavramın süre sorularını çelişki taraması için gruplar', () => {
    const a = soru({ id: 'a', etiketler: ['sure'], ikinciKaynak: undefined })
    const b = soru({ id: 'b', etiketler: ['sure'] })
    const g = celiskiGruplari([a, b, soru({ id: 'c' })])
    expect(g).toHaveLength(1)
    expect(g[0]?.sorular.map((s) => s.id)).toEqual(['a', 'b'])
  })
})

describe('paketle', () => {
  const solunum = BOLUMLER.find((b) => b.id === 'solunum')!
  const belgeler = new Map([
    ['tkp-2019', belge('tkp-2019', { ad: 'TKP Rehberi' })],
    ['aware-2022', belge('aware-2022', { ad: 'AWaRe Kitabı', yil: 2022 })]
  ])
  const surumler: Surumler = {
    'tkp-2019': {
      sha256: 'a'.repeat(64),
      bayt: 10,
      indirildi: '2026-10-05',
      yil: 2024,
      surum: '',
      onceki: []
    }
  }

  it('bölüm başlığı paket içi sırayı taşır', () => {
    expect(bolumBasligi(solunum)).toBe('3 Solunum')
  })

  it('birleşik modülde bölüm başlığı grubu önek olarak taşır', () => {
    expect(grupBasligi(solunum)).toBe('3.03 Sendromlar — Solunum')
    expect(donustur(soru(), solunum, belgeler, surumler, grupBasligi).source.chapter).toBe(
      '3.03 Sendromlar — Solunum'
    )
  })

  it('ham soruyu uygulama şemasına çevirir', () => {
    const q = donustur(soru(), solunum, belgeler, surumler)
    expect(Question.safeParse(q).success).toBe(true)
    expect(q.correct).toBe('A')
    expect(Object.keys(q.distractors).sort()).toEqual(['B', 'C', 'D', 'E'])
    expect(q.source.file).toBe('tkp-2019 (2024) sha256:aaaaaaaaaaaa')
    expect(q.source.pages).toEqual([12, 13])
    expect(q.source.chapter).toBe('3 Solunum')
    expect(q.tags).toContain('kavram:tkp-ayaktan-secim')
    expect(q.tags).toContain('basamak:1')
    expect(q.solution.at(-1)).toEqual({
      type: 'text',
      md: '**Kaynak:** TKP Rehberi (2024), yer 12–13'
    })
  })

  it('ikinci kaynağı ve fazla alıntıları çözüme koyar', () => {
    const q = donustur(
      soru({
        tur: 'celiski',
        kaynak: {
          belge: 'tkp-2019',
          yer: [12, 12],
          alintilar: ['birinci alıntı metni burada', 'ikinci alıntı metni burada']
        },
        ikinciKaynak: { belge: 'aware-2022', yer: [5, 5], alintilar: ['öbür belgenin alıntısı'] }
      }),
      solunum,
      belgeler,
      surumler
    )
    const metin = q.solution.map((b) => (b.type === 'text' ? b.md : '')).join('\n')
    expect(q.source.quote).toBe('birinci alıntı metni burada')
    expect(metin).toContain('yer 12\n\n> ikinci alıntı metni burada')
    expect(metin).toContain('AWaRe Kitabı (2022), yer 5\n\n> öbür belgenin alıntısı')
  })

  it('aynı içerik aynı özeti, değişen içerik başka özeti verir', () => {
    const a = donustur(soru(), solunum, belgeler, surumler)
    const b = donustur(soru(), solunum, belgeler, surumler)
    const c = donustur(soru({ dogru: 'B', celdirici: {} }), solunum, belgeler, surumler)
    expect(a.contentHash).toBe(b.contentHash)
    expect(a.contentHash).not.toBe(c.contentHash)
  })

  it('bölüm, defter sırası ve basamakla sıralar', () => {
    const sira = new Map([
      ['k1', 0],
      ['k2', 1]
    ])
    const s = sirala(
      [
        soru({ id: 'c', kavram: 'k2', basamak: 1 }),
        soru({ id: 'b', kavram: 'k1', basamak: 2 }),
        soru({ id: 'a', kavram: 'k1', basamak: 1, bolum: 'uriner' }),
        soru({ id: 'd', kavram: 'k1', basamak: 1 })
      ],
      sira
    )
    expect(s.map((q) => q.id)).toEqual(['d', 'b', 'c', 'a'])
  })
})
