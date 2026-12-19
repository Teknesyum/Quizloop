import { describe, expect, it } from 'vitest'
import { Question } from '../../../../src/shared/schema/question.ts'
import {
  dilbilgisiSorulari,
  harmanla,
  kelimeSorulari,
  korEle,
  kuralCoz,
  type HamSoru,
  type Satir
} from './uret.ts'

function satir(no: number, baslik: string, tr: string, tur = 'noun'): Satir {
  return {
    baslik,
    tur,
    seviye: 'A1',
    satir: no,
    sira: 0,
    synset: `${String(no).padStart(8, '0')}-n`,
    tanim: baslik,
    tr: [tr],
    koken: 'wiktionary',
    denetim: 'gecti'
  }
}

const DEFTER = [
  satir(2, 'house', 'ev'),
  satir(3, 'dog', 'köpek'),
  satir(4, 'cat', 'kedi'),
  satir(5, 'book', 'kitap'),
  satir(6, 'home', 'ev'),
  satir(7, 'tree', 'ağaç')
]

const KURAL_MD = [
  '---',
  'kimlik: a1-can',
  'seviye: A1',
  'bolum: Zaman Ve Kip',
  'kol: kip',
  'sira: 22',
  'merdiven: { tanitan: 1, bicim: 1, ayirt: 0, karisik: 0, acik: 1 }',
  '---',
  '',
  '# Can',
  '',
  '## Kural',
  '',
  'Can her özneyle aynı kalır.',
  '',
  '## Biçim',
  ''
].join('\r\n')

function mcq(basamak: string): HamSoru {
  return {
    basamak,
    govde: 'She ___ swim.',
    siklar: ['can', 'cans', 'can to', 'is can'],
    dogru: 0,
    neden: [
      'Doğru biçim budur.',
      'can -s almaz.',
      'can sonrası to gelmez.',
      'is ile can birlikte olmaz.'
    ],
    cozum: 'can her özneyle aynı kalır.',
    zorluk: 'kolay'
  }
}

describe('kelimeSorulari', () => {
  const sorular = kelimeSorulari(DEFTER, 'ingilizce-a1')

  it('her anlam için şemaya uyan dört şıklı bir soru üretir', () => {
    expect(sorular).toHaveLength(DEFTER.length)
    for (const q of sorular) {
      expect(() => Question.parse(q)).not.toThrow()
      expect(q.choices).toHaveLength(4)
      expect(q.source.chapter).toBe('1 Kelime')
    }
  })

  it('aynı karşılığı taşıyan sözcüğü çeldirici yapmaz, aynı girdide aynı çıktıyı verir', () => {
    const ev = sorular.find((q) => q.id === 'ingilizce-a1-k-2-0')
    expect(ev?.choices.filter((c) => c.md === 'Ev')).toHaveLength(1)
    expect(kelimeSorulari(DEFTER, 'ingilizce-a1')).toEqual(sorular)
  })
})

describe('kuralCoz', () => {
  it('ön maddeyi ve kural cümlesini CRLF dosyadan okur', () => {
    expect(kuralCoz(KURAL_MD)).toMatchObject({
      kimlik: 'a1-can',
      bolum: 'Zaman Ve Kip',
      sira: 22,
      merdiven: { tanitan: 1, bicim: 1, ayirt: 0, karisik: 0, acik: 1 },
      kural: 'Can her özneyle aynı kalır.'
    })
  })

  it('kural bölümü yoksa durur', () => {
    expect(() => kuralCoz(KURAL_MD.replace('## Kural', '## Baska'))).toThrow(/Kural/)
  })
})

describe('dilbilgisiSorulari', () => {
  const kural = kuralCoz(KURAL_MD)
  const acik: HamSoru = {
    basamak: 'acik',
    govde: 'Çevir: O yüzebilir.',
    beklenen: 'She can swim.',
    cozum: 'can + yalın fiil.',
    zorluk: 'orta'
  }

  it('merdiveni tutan dosyadan hatasız, şemaya uyan sorular çıkarır', () => {
    const r = dilbilgisiSorulari(kural, [mcq('tanitan'), mcq('bicim'), acik], 'ingilizce-a1')
    expect(r.hatalar).toEqual([])
    expect(r.sorular).toHaveLength(3)
    for (const q of r.sorular) expect(() => Question.parse(q)).not.toThrow()
    const ilk = r.sorular[0]
    expect(ilk?.choices.find((c) => c.key === ilk.correct)?.md).toBe('can')
    expect(ilk?.source.quote).toBe('Can her özneyle aynı kalır.')
  })

  it('merdiven sayısı tutmayınca ve şık eksikken hata yazar', () => {
    const r = dilbilgisiSorulari(
      kural,
      [mcq('tanitan'), { ...mcq('bicim'), siklar: ['can', 'cans'] }],
      'ingilizce-a1'
    )
    expect(r.sorular).toHaveLength(1)
    expect(r.hatalar.length).toBeGreaterThanOrEqual(2)
  })
})

describe('korEle', () => {
  const sorular = kelimeSorulari(DEFTER, 'ingilizce-a1')

  it('yanlış ve kararsız cevabı eler, çözülmeyeni eksik sayar', () => {
    const [a, b, c] = sorular
    if (!a || !b || !c) throw new Error('soru yok')
    const yanlis = a.correct === 'A' ? 'B' : 'A'
    const r = korEle(sorular.slice(0, 4), [
      { id: a.id, cevap: yanlis },
      { id: b.id, cevap: null },
      { id: c.id, cevap: String(c.correct) }
    ])
    expect(r.elenen).toEqual([a.id, b.id])
    expect(r.eksik).toEqual([sorular[3]?.id])
  })
})

describe('harmanla', () => {
  it('kural sırasını korur, her soruyu tam bir kez verir', () => {
    const kelime = kelimeSorulari(DEFTER, 'ingilizce-a1')
    const kural = kuralCoz(KURAL_MD)
    const g = dilbilgisiSorulari(kural, [mcq('tanitan'), mcq('bicim')], 'ingilizce-a1').sorular
    const sonuc = harmanla(kelime, [g])
    expect(sonuc).toHaveLength(kelime.length + g.length)
    expect(new Set(sonuc.map((q) => q.id)).size).toBe(sonuc.length)
    expect(sonuc.slice(0, g.length)).toEqual(g)
  })
})
