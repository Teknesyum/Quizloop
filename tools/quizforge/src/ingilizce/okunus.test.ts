import { describe, expect, it } from 'vitest'
import { okunusBul, okunusCoz, ornekSec, trOkunus } from './okunus.ts'

const SOZLUK = okunusCoz(
  ['hand\t/ˈhænd/', 'read\t/ˈɹɛd/, /ˈɹid/', 'ice\t/ˈaɪs/', 'cream\t/ˈkɹim/', 'am\t/ˈæm/'].join('\n')
)

describe('okunusBul', () => {
  it('tek sözcükte bütün biçimleri, çok sözcükte ilk biçimleri birleştirir', () => {
    expect(okunusBul(SOZLUK, 'Hand')).toEqual(['ˈhænd'])
    expect(okunusBul(SOZLUK, 'read')).toEqual(['ˈrɛd', 'ˈrid'])
    expect(okunusBul(SOZLUK, 'ice cream')).toEqual(['ˈaɪs ˈkrim'])
  })

  it('bir parçası sözlükte yoksa boş döner', () => {
    expect(okunusBul(SOZLUK, 'ice hockey')).toBeNull()
  })
})

describe('trOkunus', () => {
  it('IPA yazımını Türkçe harflerle yaklaşık okunuşa çevirir', () => {
    expect(trOkunus('ˈhænd')).toBe('hend')
    expect(trOkunus('əˈbaʊt')).toBe('ıbaut')
    expect(trOkunus('ˈθɪŋk')).toBe('tink')
    expect(trOkunus('iˈnəf')).toBe('inaf')
    expect(trOkunus('ˈkwɛstʃən')).toBe('kvesçın')
  })

  it('vurgusuz er sesini ır, vurguluyu ör yazar', () => {
    expect(trOkunus('ˈbɹəðɝ')).toBe('bradır')
    expect(trOkunus('ˈbɝd')).toBe('börd')
    expect(trOkunus('ˈwɔtɝ')).toBe('votır')
  })

  it('tanımadığı işarette boş döner', () => {
    expect(trOkunus('ˈwɪn(d)skriːn')).toBeNull()
  })
})

describe('ornekSec', () => {
  it('sözcüğü ya da çekimli biçimini taşıyan ilk örneği büyük harfle başlatır', () => {
    expect(ornekSec('hand', ['he extended his mitt', 'he had the hands of a surgeon'])).toBe(
      'He had the hands of a surgeon'
    )
    expect(ornekSec('study', ['she studied hard'])).toBe('She studied hard')
    expect(ornekSec('hand', ['he extended his mitt'])).toBeNull()
  })
})
