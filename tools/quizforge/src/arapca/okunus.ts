const HARF: Record<string, string> = {
  ā: 'â',
  ī: 'î',
  ū: 'û',
  ē: 'ê',
  ō: 'ô',
  ḥ: 'h',
  ḵ: 'h',
  ṣ: 's',
  ṯ: 's',
  ṭ: 't',
  ḍ: 'd',
  ḏ: 'z',
  ẓ: 'z',
  š: 'ş',
  ž: 'j',
  ḡ: 'ğ',
  q: 'k',
  j: 'c',
  w: 'v'
}

const KESME = /[ʔʕʾʿ]/g
const UNLU = 'aeiouâîûêô'

export function trOkunus(cevriyazi: string): string {
  const harfler = [...cevriyazi.normalize('NFC').toLocaleLowerCase('en')]
  const cikti = harfler.map((h) => (KESME.test(h) ? "'" : (HARF[h] ?? h)))
  KESME.lastIndex = 0
  return cikti
    .join('')
    .split(/(\s+|-)/)
    .map((parca) => {
      const sade = parca.replace(/^'+|'+$/g, '').replace(/'+/g, "'")
      const ic = [...sade].filter((h, i, d) => {
        if (h !== "'") return true
        return UNLU.includes(d[i - 1] ?? '') || UNLU.includes(d[i + 1] ?? '')
      })
      return ic.join('').replace(/^ğ/, 'g')
    })
    .join('')
}
