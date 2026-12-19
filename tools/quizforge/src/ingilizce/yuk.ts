import { Rating, createEmptyCard, fsrs, generatorParameters, type Card, type Grade } from 'ts-fsrs'

export interface YukAyar {
  toplam: number
  yeni: number
  tutma: number
  merdivenPay: number
  merdivenBoy: number
  aski: boolean
  ilkBasari: number
  saniye: number
  ekGun: number
  tohum: number
}

export interface YukNokta {
  gun: number
  tekrar: number
  dakika: number
  etkin: number
  askida: number
}

export interface YukSonuc {
  ayar: YukAyar
  bitisGunu: number
  toplamCevap: number
  tepe: YukNokta
  noktalar: YukNokta[]
}

export const VARSAYILAN: YukAyar = {
  toplam: 29000,
  yeni: 25,
  tutma: 0.9,
  merdivenPay: 0.45,
  merdivenBoy: 12,
  aski: true,
  ilkBasari: 0.6,
  saniye: 15,
  ekGun: 365,
  tohum: 7
}

function rastgele(tohum: number): () => number {
  let a = tohum >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const GUN = 86400000
const BAS = Date.UTC(2027, 0, 1)

export function benzet(girdi: Partial<YukAyar> = {}): YukSonuc {
  const ayar = { ...VARSAYILAN, ...girdi }
  const f = fsrs(
    generatorParameters({
      request_retention: ayar.tutma,
      enable_fuzz: false,
      enable_short_term: false
    })
  )
  const zar = rastgele(ayar.tohum)
  const merdivenli =
    Math.floor((ayar.toplam * ayar.merdivenPay) / ayar.merdivenBoy) * ayar.merdivenBoy
  const kartlar: (Card | null)[] = new Array(ayar.toplam).fill(null)
  const askida = new Uint8Array(ayar.toplam)
  const basari = new Uint16Array(ayar.toplam)
  const sira = new Int32Array(ayar.toplam)
  for (let i = 0, m = 0, k = merdivenli; i < ayar.toplam; i += 1) {
    const merdivenSirasi = m < merdivenli && (k >= ayar.toplam || i % 2 === 0)
    sira[i] = merdivenSirasi ? m++ : k++
  }
  const kova = new Map<number, number[]>()
  const bitisGunu = Math.ceil(ayar.toplam / ayar.yeni)
  const sonGun = bitisGunu + ayar.ekGun
  const gunluk = new Float64Array(sonGun + 1)
  const etkinGun = new Int32Array(sonGun + 1)
  const askiGun = new Int32Array(sonGun + 1)
  let etkin = 0
  let askiSayisi = 0
  let toplamCevap = 0
  let acilan = 0

  const as = (i: number): void => {
    if (askida[i] || !kartlar[i]) return
    askida[i] = 1
    askiSayisi += 1
    etkin -= 1
  }

  const cevapla = (i: number, gun: number): number => {
    const simdi = new Date(BAS + gun * GUN)
    const onceki = kartlar[i] ?? null
    const kart: Card = onceki ?? createEmptyCard<Card>(simdi)
    const p = onceki ? f.get_retrievability(kart, simdi, false) : ayar.ilkBasari
    const bildi = zar() < p
    const z = zar()
    const not: Grade = !bildi
      ? Rating.Again
      : z < 0.15
        ? Rating.Hard
        : z < 0.9
          ? Rating.Good
          : Rating.Easy
    const sonraki = f.next(kart, simdi, not).card
    kartlar[i] = sonraki
    if (!onceki) etkin += 1
    if (bildi) basari[i] = (basari[i] ?? 0) + 1
    const hedef = gun + Math.max(1, Math.round(sonraki.scheduled_days))
    const liste = kova.get(hedef)
    if (liste) liste.push(i)
    else kova.set(hedef, [i])
    if (ayar.aski && i < merdivenli) {
      const yer = i % ayar.merdivenBoy
      const taban = i - yer
      if (yer === 0 && bildi) as(i)
      if (yer === ayar.merdivenBoy - 1 && (basari[i] ?? 0) >= 2)
        for (let j = taban; j < i; j += 1) as(j)
    }
    return bildi ? 1 : 2
  }

  for (let gun = 0; gun <= sonGun; gun += 1) {
    let cevap = 0
    for (const i of kova.get(gun) ?? []) if (!askida[i]) cevap += cevapla(i, gun)
    kova.delete(gun)
    for (let n = 0; n < ayar.yeni && acilan < ayar.toplam; n += 1) {
      cevap += cevapla(sira[acilan] ?? 0, gun)
      acilan += 1
    }
    gunluk[gun] = cevap
    etkinGun[gun] = etkin
    askiGun[gun] = askiSayisi
    toplamCevap += cevap
  }

  const nokta = (gun: number): YukNokta => {
    const g = Math.min(gun, sonGun)
    let t = 0
    let n = 0
    for (let d = Math.max(0, g - 14); d <= Math.min(sonGun, g + 15); d += 1) {
      t += gunluk[d] ?? 0
      n += 1
    }
    const tekrar = Math.round(t / n)
    return {
      gun: g,
      tekrar,
      dakika: Math.round((tekrar * ayar.saniye) / 60),
      etkin: etkinGun[g] ?? 0,
      askida: askiGun[g] ?? 0
    }
  }

  let tepe = nokta(15)
  for (let g = 15; g <= sonGun - 15; g += 15) {
    const n = nokta(g)
    if (n.tekrar > tepe.tekrar) tepe = n
  }
  const duraklar = [30, 90, 180, 365, 730, bitisGunu, sonGun - 15].filter(
    (g, i, d) => g <= sonGun && d.indexOf(g) === i
  )
  return { ayar, bitisGunu, toplamCevap, tepe, noktalar: duraklar.sort((a, b) => a - b).map(nokta) }
}
