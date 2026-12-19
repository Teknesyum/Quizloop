export type OkunusSozlugu = Map<string, string[]>

export function okunusCoz(metin: string): OkunusSozlugu {
  const sozluk: OkunusSozlugu = new Map()
  for (const satir of metin.split('\n')) {
    const [soz, deger] = satir.split('\t')
    if (!soz || !deger) continue
    const bicimler = deger
      .split(',')
      .map((b) => b.trim().replace(/^\/|\/$/g, ''))
      .filter(Boolean)
    if (bicimler.length && !sozluk.has(soz)) sozluk.set(soz, bicimler)
  }
  return sozluk
}

export function ipaSade(ipa: string): string {
  return ipa.replace(/ɫ/g, 'l').replace(/ɹ/g, 'r').replace(/ɡ/g, 'g')
}

export function okunusBul(sozluk: OkunusSozlugu, baslik: string): string[] | null {
  const parcalar = baslik
    .toLocaleLowerCase('en')
    .split(/[\s-]+/)
    .filter(Boolean)
  if (!parcalar.length) return null
  const bulunan = parcalar.map((p) => sozluk.get(p) ?? sozluk.get(p.replace(/[.']/g, '')))
  if (bulunan.some((b) => !b)) return null
  if (parcalar.length === 1) return (bulunan[0] as string[]).map(ipaSade)
  return [bulunan.map((b) => ipaSade((b as string[])[0] as string)).join(' ')]
}

const IKILI: [string, string][] = [
  ['tʃ', 'ç'],
  ['dʒ', 'c'],
  ['eɪ', 'ey'],
  ['aɪ', 'ay'],
  ['ɔɪ', 'oy'],
  ['aʊ', 'au'],
  ['oʊ', 'ou'],
  ['əʊ', 'ou'],
  ['ŋk', 'nk'],
  ['ŋg', 'ng'],
  ['ɪə', 'iı'],
  ['eə', 'eı'],
  ['ʊə', 'uı']
]

const TEKLI: Record<string, string> = {
  p: 'p',
  b: 'b',
  t: 't',
  d: 'd',
  k: 'k',
  g: 'g',
  f: 'f',
  v: 'v',
  s: 's',
  z: 'z',
  m: 'm',
  n: 'n',
  l: 'l',
  r: 'r',
  h: 'h',
  θ: 't',
  ð: 'd',
  ʃ: 'ş',
  ʒ: 'j',
  ŋ: 'ng',
  j: 'y',
  w: 'v',
  i: 'i',
  ɪ: 'i',
  e: 'e',
  ɛ: 'e',
  æ: 'e',
  ɑ: 'a',
  a: 'a',
  ɒ: 'o',
  ɔ: 'o',
  o: 'o',
  ʊ: 'u',
  u: 'u',
  ʌ: 'a',
  ə: 'ı',
  ɜ: 'ö',
  ɚ: 'ır',
  ' ': ' '
}

export function trOkunus(ipa: string): string | null {
  let kalan = ipaSade(ipa).replace(/[ː.]/g, '').replace(/ˌ/g, 'ˈ')
  let sonuc = ''
  const isaretsiz = !kalan.includes('ˈ')
  let vurgu = false
  while (kalan.length) {
    if (kalan.startsWith('ˈ')) {
      vurgu = true
      kalan = kalan.slice(1)
      continue
    }
    if (vurgu && kalan.startsWith('ə')) {
      sonuc += 'a'
      vurgu = false
      kalan = kalan.slice(1)
      continue
    }
    if (kalan.startsWith('ɝ')) {
      sonuc += vurgu || isaretsiz ? 'ör' : 'ır'
      vurgu = false
      kalan = kalan.slice(1)
      continue
    }
    if (/^[iɪeɛæɑaɒɔoʊuʌɜɚ]/.test(kalan)) vurgu = false
    const ikili = IKILI.find(([a]) => kalan.startsWith(a))
    if (ikili) {
      sonuc += ikili[1]
      kalan = kalan.slice(ikili[0].length)
      continue
    }
    const tek = TEKLI[kalan.charAt(0)]
    if (tek === undefined) return null
    sonuc += tek
    kalan = kalan.slice(1)
  }
  return sonuc || null
}

export function ornekSec(baslik: string, ornekler: string[]): string | null {
  const soz = baslik.toLocaleLowerCase('en')
  const kok = /^[a-z]{5,}$/.test(soz) ? soz.replace(/[ey]$/, '') : soz
  const desen = new RegExp(`(^|[^a-z])${kok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i')
  const o = ornekler.find((x) => desen.test(x) && x.length <= 160)
  return o ? o.charAt(0).toLocaleUpperCase('en') + o.slice(1) : null
}
