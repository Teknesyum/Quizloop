import { describe, expect, it } from 'vitest'
import { adaySec, girisCoz, harekesiz, seviyeBul, siklikCoz, siraBul } from './kaynak.ts'
import { uzlas, yazarDogrula, type AdaySatir } from './komut.ts'
import { trOkunus } from './okunus.ts'
import { kelimeSorulari, type Satir } from './uret.ts'

const giris = JSON.stringify({
  word: 'كتاب',
  pos: 'noun',
  forms: [
    { form: 'كِتَاب', tags: ['canonical'] },
    { form: 'kitāb', tags: ['romanization'] }
  ],
  sounds: [{ ipa: '/ki.taːb/' }],
  senses: [
    {
      glosses: ['book'],
      examples: [{ text: 'هٰذَا كِتَابٌ', roman: 'hāḏā kitābun', translation: 'This is a book.' }]
    },
    { glosses: ['plural of x'], form_of: [{ word: 'x' }] },
    { glosses: ['letter'], tags: ['archaic'] }
  ]
})

describe('arapca kaynak', () => {
  it('harekeyi ve uzatma çizgisini siler', () => {
    expect(harekesiz('كِتَابٌ')).toBe('كتاب')
    expect(harekesiz('مَنّ')).toBe('من')
  })

  it('girişten harekeli biçimi, okunuşu ve geçerli anlamları çıkarır', () => {
    const m = girisCoz(giris)
    expect(m?.yazim).toBe('كتاب')
    expect(m?.anlamlar).toHaveLength(1)
    expect(m?.anlamlar[0]).toMatchObject({
      bicim: 'كِتَاب',
      okunus: 'kitāb',
      tur: 'noun',
      glos: 'book'
    })
    expect(m?.anlamlar[0]?.ornek?.en).toBe('This is a book.')
  })

  it('özel adı ve okunuşsuz girişi atlar', () => {
    expect(
      girisCoz(JSON.stringify({ word: 'مصر', pos: 'name', senses: [{ glosses: ['Egypt'] }] }))
    ).toBeNull()
    expect(
      girisCoz(JSON.stringify({ word: 'كتاب', pos: 'noun', senses: [{ glosses: ['book'] }] }))
    ).toBeNull()
  })

  it('sıklık sırasını takılı biçimle de bulur', () => {
    const sira = siklikCoz('في 10\nالكتاب 5\nكتاب 3\n')
    expect(siraBul(sira, 'كتاب')).toBe(2)
    expect(siraBul(sira, 'قلم')).toBeNull()
  })

  it('seviyeyi sıradan bantla türetir', () => {
    expect(seviyeBul(0)).toBe('A1')
    expect(seviyeBul(499)).toBe('A1')
    expect(seviyeBul(500)).toBe('A2')
    expect(seviyeBul(5200)).toBe('C2')
  })

  it('adayları girişler arasında sırayla dağıtır', () => {
    const a = (glos: string): never => ({ glos }) as never
    const secilen = adaySec([[a('1a'), a('1b'), a('1c')], [a('2a')]], 3)
    expect(secilen.map((x) => x.glos)).toEqual(['1a', '2a', '1b'])
  })
})

const adaylar: AdaySatir['adaylar'] = [
  { id: 'a1', bicim: 'مِنْ', okunus: 'min', tur: 'edat', glos: 'of' },
  { id: 'a2', bicim: 'مَنْ', okunus: 'man', tur: 'zamir', glos: 'who?' },
  { id: 'a3', bicim: 'مِنْ', okunus: 'min', tur: 'edat', glos: 'made of' }
]

describe('arapca defter', () => {
  it('aynı sözcüğün başka anlamını uzlaşma sayar, başka sözcüğü saymaz', () => {
    expect(uzlas('a1', 'a1', adaylar)).toBe(true)
    expect(uzlas('a1', 'a3', adaylar)).toBe(true)
    expect(uzlas('a1', 'a2', adaylar)).toBe(false)
    expect(uzlas('a1', null, adaylar)).toBe(false)
  })

  it('yazar çıktısını doğrular', () => {
    const satir: AdaySatir = { no: 2, yazim: 'من', seviye: 'A1', sira: 3, adaylar, vikisozluk: [] }
    expect(yazarDogrula([{ no: 2, anlamlar: [{ aday: 'a1', tr: ['-den'] }] }], [satir])).toEqual([])
    expect(yazarDogrula([{ no: 2, anlamlar: [] }], [satir])).toEqual([])
    expect(yazarDogrula([{ no: 2, anlamlar: [{ aday: 'a9', tr: ['x'] }] }], [satir])).toHaveLength(
      1
    )
    expect(yazarDogrula([], [satir])).toHaveLength(1)
  })
})

function satir(no: number, bicim: string, okunus: string, tr: string, tur = 'isim'): Satir {
  return {
    yazim: harekesiz(bicim),
    bicim,
    okunus,
    tur,
    seviye: 'A1',
    satir: no,
    sira: 0,
    siklik: no,
    glos: `gloss ${no}`,
    tr: [tr],
    ornek:
      no === 1 ? { ar: 'هٰذَا كِتَابٌ', okunus: 'hāḏā kitābun', tr: 'Bu bir kitaptır.' } : null,
    denetim: 'gecti'
  }
}

describe('arapca okunus', () => {
  it('çevriyazıyı Türkçe harfe çevirir', () => {
    expect(trOkunus('kitāb')).toBe('kitâb')
    expect(trOkunus('ʕarabiyy')).toBe('arabiyy')
    expect(trOkunus('saʔala')).toBe("sa'ala")
    expect(trOkunus('šams')).toBe('şams')
    expect(trOkunus('ḡurfa')).toBe('gurfa')
    expect(trOkunus('luḡa')).toBe('luğa')
    expect(trOkunus('qalb wāḥid')).toBe('kalb vâhid')
    expect(trOkunus('jadīd')).toBe('cadîd')
  })
})

describe('arapca kelime sorusu', () => {
  const defter = [
    satir(1, 'كِتَاب', 'kitāb', 'kitap'),
    satir(2, 'قَلَم', 'qalam', 'kalem'),
    satir(3, 'بَيْت', 'bayt', 'ev'),
    satir(4, 'بَاب', 'bāb', 'kapı'),
    satir(5, 'كَتَبَ', 'kataba', 'yazmak', 'fiil')
  ]

  it('harekeli biçimi, okunuşu ve türü gövdeye, örneği çözüme yazar', () => {
    const [q] = kelimeSorulari(defter, 'arapca-a1')
    expect(q?.stem.md).toBe('**كِتَاب** [Kitâb] *(İsim)*\n\nTürkçe karşılığı hangisi?')
    expect(q?.choices.map((c) => c.md)).toContain('Kitap')
    expect(q?.choices).toHaveLength(4)
    const cozum = q?.solution[0]
    expect(cozum && 'md' in cozum ? cozum.md : '').toContain(
      'Örnek: هٰذَا كِتَابٌ [Hâzâ kitâbun] — Bu bir kitaptır.'
    )
    expect(q?.source.chapter).toBe('1 Kelime')
  })

  it('aynı yazımın öteki karşılığını çeldirici yapmaz', () => {
    const iki = [...defter, { ...satir(1, 'كُتَّاب', 'kuttāb', 'yazarlar'), sira: 1 }]
    const q = kelimeSorulari(iki, 'arapca-a1')[0]
    expect(q?.choices.map((c) => c.md)).not.toContain('Yazarlar')
  })
})
