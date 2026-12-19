import { describe, expect, it } from 'vitest'
import {
  csvCoz,
  glosTerimleri,
  omurgaCoz,
  trAdaylar,
  trDizinKur,
  trSuz,
  wordnetKur,
  type Kelime
} from './kaynak.ts'
import { karistir, uzlas, yazarDogrula } from './komut.ts'
import { benzet } from './yuk.ts'

function kelime(baslik: string, tur: string): Kelime {
  return { no: 2, baslik, bicimler: [baslik], tur, seviye: 'A1', kaynak: 'cefrj' }
}

describe('csvCoz', () => {
  it('tırnaklı alanı, kaçışlı tırnağı ve CRLF satır sonunu okur', () => {
    expect(csvCoz(String.fromCharCode(0xfeff) + 'a,b\r\n"x, y","de ""ki"""\n')).toEqual([
      ['a', 'b'],
      ['x, y', 'de "ki"']
    ])
  })
})

describe('omurgaCoz', () => {
  it('eğik çizgili biçimleri ayırır, ilkini başlık yapar', () => {
    const k = omurgaCoz('headword,pos,CEFR,x\na.m./A.M./am,adverb,A1,\nbank,noun,a2,\n', 'cefrj')
    expect(k[0]).toMatchObject({
      no: 2,
      baslik: 'a.m.',
      bicimler: ['a.m.', 'A.M.', 'am'],
      tur: 'adverb',
      seviye: 'A1'
    })
    expect(k[1]).toMatchObject({ no: 3, baslik: 'bank', seviye: 'A2' })
  })

  it('bilinmeyen seviyede durur', () => {
    expect(() => omurgaCoz('headword,pos,CEFR\nx,noun,D1\n', 'cefrj')).toThrow(/seviye/)
  })
})

describe('wordnetKur', () => {
  const wn = wordnetKur(
    {
      row: {
        'n-1': { sense: [{ synset: '1-n' }] },
        'n-2': { sense: [{ synset: '2-n' }] },
        v: { sense: [{ synset: '3-v' }] }
      },
      Monday: { n: { sense: [{ synset: '4-n' }] } },
      moon: { n: { sense: [{ synset: '7-n' }] } },
      Moon: { n: { sense: [{ synset: '8-n' }] } },
      big: {
        a: { sense: [{ synset: '5-a' }] },
        s: { sense: [{ synset: '6-s' }, { synset: '5-a' }] }
      }
    },
    {
      '1-n': { definition: ['a line'], members: ['row'] },
      '2-n': { definition: ['a quarrel'], members: ['row'] },
      '3-v': { definition: ['propel with oars'], members: ['row'] },
      '4-n': { definition: ['second day of the week'], members: ['Monday'] },
      '5-a': { definition: ['large'], members: ['big'] },
      '6-s': { definition: ['significant'], members: ['big'] },
      '7-n': { definition: ['any natural satellite'], members: ['moon'] },
      '8-n': { definition: ['the natural satellite of the Earth'], members: ['Moon'] }
    }
  )

  it('eşsesli başlığın numaralı tür anahtarlarını toplar', () => {
    expect(wn.adaylar('row', 'noun', 8).map((s) => s.id)).toEqual(['1-n', '2-n'])
  })

  it('sıfatta uydu synsetleri de alır, yineleneni atar, sınırı uygular', () => {
    expect(wn.adaylar('big', 'adjective', 8).map((s) => s.id)).toEqual(['5-a', '6-s'])
    expect(wn.adaylar('big', 'adjective', 1)).toHaveLength(1)
  })

  it('büyük harf farkını aşar, yapı sözcüğüne aday vermez', () => {
    expect(wn.adaylar('monday', 'noun', 8)[0]?.tanim).toBe('second day of the week')
    expect(wn.adaylar('row', 'determiner', 8)).toEqual([])
  })

  it('aynı başlığın büyük harfli girişini sona ekler', () => {
    expect(wn.adaylar('moon', 'noun', 8).map((s) => s.id)).toEqual(['7-n', '8-n'])
  })
})

describe('Türkçe aday dizini', () => {
  it('açıklamayı terimlere böler', () => {
    expect(glosTerimleri('to clean, to wipe (a surface); The sweep.')).toEqual([
      'clean',
      'wipe',
      'sweep'
    ])
  })

  it('çekimli biçim anlamlarını atar', () => {
    expect(
      trSuz(
        JSON.stringify({
          word: 'evler',
          pos: 'noun',
          senses: [{ tags: ['form-of'], glosses: ['plural of ev'] }]
        })
      )
    ).toBeNull()
    expect(
      trSuz(JSON.stringify({ word: 'ev', pos: 'noun', senses: [{ glosses: ['house'] }] }))
    ).toEqual({
      w: 'ev',
      p: 'noun',
      s: [{ g: 'house', t: [] }]
    })
  })

  it('türü tutan, eskimiş olmayan karşılıkları verir', () => {
    const dizin = trDizinKur([
      { w: 'ev', p: 'noun', s: [{ g: 'house, home', t: [] }] },
      { w: 'hane', p: 'noun', s: [{ g: 'house', t: ['archaic'] }] },
      { w: 'barındırmak', p: 'verb', s: [{ g: 'to house', t: [] }] }
    ])
    expect(trAdaylar(dizin, kelime('house', 'noun'), 6)).toEqual([
      { tr: 'ev', glos: 'house, home' }
    ])
    expect(trAdaylar(dizin, kelime('house', 'verb'), 6).map((x) => x.tr)).toEqual(['barındırmak'])
  })
})

describe('denetim', () => {
  const adaylar = [
    { no: 1, adaylar: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] },
    { no: 2, adaylar: [] }
  ]

  it('karıştırma aynı girdide aynı sırayı, aynı öğeleri verir', () => {
    const uc = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
    const k = karistir(uc, 1)
    expect(k).toEqual(karistir(uc, 1))
    expect(k.map((x) => x.id).sort()).toEqual(['a', 'b', 'c'])
  })

  it('yazar çıktısındaki eksik satırı ve aday dışı synseti yakalar', () => {
    expect(yazarDogrula([{ no: 1, anlamlar: [{ synset: 'a', tr: ['ev'] }] }], adaylar)).toEqual([
      '2: satır yok ya da anlam boş'
    ])
    const hata = yazarDogrula(
      [
        { no: 1, anlamlar: [{ synset: 'z', tr: [] }] },
        { no: 2, anlamlar: [{ synset: null, tr: ['bir'] }] }
      ],
      adaylar
    )
    expect(hata).toHaveLength(2)
  })

  it('synsette birebir, yapı sözcüğünde geri çeviriyle uzlaşır', () => {
    expect(uzlas({ synset: 'a', tr: ['ev'] }, { no: 1, sira: 0, synset: 'a' }, ['house'])).toBe(
      true
    )
    expect(uzlas({ synset: 'a', tr: ['ev'] }, { no: 1, sira: 0, synset: 'b' }, ['house'])).toBe(
      false
    )
    expect(uzlas({ synset: null, tr: ['bir'] }, { no: 2, sira: 0, en: ['One', 'a'] }, ['a'])).toBe(
      true
    )
    expect(uzlas({ synset: null, tr: ['gitmek'] }, { no: 2, sira: 0, en: ['to go'] }, ['go'])).toBe(
      true
    )
    expect(uzlas({ synset: null, tr: ['bir'] }, undefined, ['a'])).toBe(false)
  })
})

describe('benzet', () => {
  const ayar = { toplam: 600, yeni: 20, ekGun: 60, merdivenPay: 0.5, merdivenBoy: 12 }

  it('aynı tohumla aynı sonucu verir, bitiş gününü yeni karttan hesaplar', () => {
    const a = benzet(ayar)
    expect(a.bitisGunu).toBe(30)
    expect(benzet(ayar).toplamCevap).toBe(a.toplamCevap)
    expect(a.toplamCevap).toBeGreaterThanOrEqual(600)
  })

  it('askı kuralı yükü azaltır, yalnız merdiven kartlarını askıya alır', () => {
    const acik = benzet({ ...ayar, aski: false })
    const aski = benzet({ ...ayar, aski: true })
    const son = aski.noktalar.at(-1) ?? aski.tepe
    expect(aski.toplamCevap).toBeLessThan(acik.toplamCevap)
    expect(son.askida).toBeGreaterThan(0)
    expect(son.askida).toBeLessThanOrEqual(300)
    expect(son.etkin + son.askida).toBe(600)
  })
})
