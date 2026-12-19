export interface Bolum {
  id: string
  paket: 1 | 2 | 3 | 4 | 5 | 6
  ad: string
  hedef: number
}

export const PAKETLER: Record<Bolum['paket'], string> = {
  1: 'antimikrobiyal-1-temel',
  2: 'antimikrobiyal-2-ilaclar',
  3: 'antimikrobiyal-3-sendromlar',
  4: 'antimikrobiyal-4-uzman',
  5: 'antimikrobiyal-5-ozel-etkenler',
  6: 'antimikrobiyal-6-vaka-sinavi'
}

export const BOLUMLER: Bolum[] = [
  { id: 'etkenler-flora', paket: 1, ad: 'Etkenler Ve Flora', hedef: 150 },
  { id: 'tani-kultur', paket: 1, ad: 'Tanı Ve Kültür Yorumu', hedef: 150 },
  { id: 'fk-fd', paket: 1, ad: 'Farmakokinetik Ve Farmakodinamik', hedef: 250 },
  { id: 'toksisite-etkilesim-alerji', paket: 1, ad: 'Toksisite, Etkileşim Ve Alerji', hedef: 220 },
  { id: 'direnc', paket: 1, ad: 'Direnç Mekanizmaları', hedef: 350 },
  { id: 'antibiyogram', paket: 1, ad: 'Duyarlılık Testi Ve Antibiyogram Okuma', hedef: 350 },
  { id: 'penisilinler', paket: 2, ad: 'Penisilinler Ve Beta-Laktamaz İnhibitörleri', hedef: 160 },
  {
    id: 'sefalosporinler',
    paket: 2,
    ad: 'Sefalosporinler Ve Yeni Beta-Laktam Kombinasyonları',
    hedef: 180
  },
  { id: 'karbapenemler', paket: 2, ad: 'Karbapenemler Ve Monobaktamlar', hedef: 110 },
  { id: 'aminoglikozidler', paket: 2, ad: 'Aminoglikozidler', hedef: 80 },
  {
    id: 'glikopeptidler',
    paket: 2,
    ad: 'Glikopeptid, Lipopeptid Ve Oksazolidinonlar',
    hedef: 160
  },
  { id: 'makrolidler', paket: 2, ad: 'Makrolid, Linkozamid Ve Tetrasiklinler', hedef: 150 },
  { id: 'florokinolonlar', paket: 2, ad: 'Florokinolonlar', hedef: 90 },
  { id: 'polimiksinler', paket: 2, ad: 'Polimiksinler', hedef: 60 },
  { id: 'tmp-smx', paket: 2, ad: 'TMP-SMX, Nitroimidazol Ve Rifamisinler', hedef: 130 },
  { id: 'uriner-ajanlar', paket: 2, ad: 'Üriner Ajanlar Ve Diğerleri', hedef: 100 },
  { id: 'siniflar-arasi', paket: 2, ad: 'Sınıflar Arası Karşılaştırma', hedef: 80 },
  { id: 'etken-ilac', paket: 3, ad: 'Etken–İlaç Eşlemesi', hedef: 400 },
  { id: 'sepsis-kan', paket: 3, ad: 'Sepsis Ve Kan Dolaşımı', hedef: 220 },
  { id: 'solunum', paket: 3, ad: 'Solunum', hedef: 220 },
  { id: 'uriner', paket: 3, ad: 'Üriner', hedef: 160 },
  { id: 'deri-kemik', paket: 3, ad: 'Deri, Yumuşak Doku, Kemik Ve Eklem', hedef: 260 },
  { id: 'karin-ici', paket: 3, ad: 'Karın İçi Ve Sindirim', hedef: 200 },
  { id: 'mss', paket: 3, ad: 'Merkezî Sinir Sistemi', hedef: 150 },
  { id: 'kalp-damar', paket: 3, ad: 'Kalp Ve Damar', hedef: 170 },
  { id: 'cybe', paket: 3, ad: 'Cinsel Yolla Bulaşan Ve Genital', hedef: 100 },
  { id: 'zoonozlar', paket: 3, ad: "Zoonozlar Ve Türkiye'de Sık Görülenler", hedef: 120 },
  { id: 'direncli-etkenler', paket: 4, ad: 'Çok İlaca Dirençli Etkenler', hedef: 380 },
  { id: 'baskilanmis-konak', paket: 4, ad: 'Bağışıklığı Baskılanmış Konak', hedef: 320 },
  { id: 'gebelik-cocuk', paket: 4, ad: 'Gebelik, Emzirme, Çocuk Ve Yenidoğan', hedef: 200 },
  {
    id: 'organ-yetmezligi',
    paket: 4,
    ad: 'Böbrek, Karaciğer, Yoğun Bakım, Yaşlı Ve Obez',
    hedef: 150
  },
  { id: 'strateji', paket: 4, ad: 'Tedavi Stratejisi', hedef: 350 },
  { id: 'profilaksi', paket: 4, ad: 'Profilaksi', hedef: 160 },
  {
    id: 'yonetim-apat',
    paket: 4,
    ad: 'Antimikrobiyal Yönetim Ve Ayaktan Damar İçi Tedavi',
    hedef: 130
  },
  { id: 'turkiye-recete', paket: 4, ad: "Türkiye'de Reçete", hedef: 50 },
  {
    id: 'tuberkuloz',
    paket: 5,
    ad: 'Tüberküloz Ve Tüberküloz Dışı Mikobakteriler',
    hedef: 380
  },
  { id: 'antifungal', paket: 5, ad: 'Antifungal Tedavi', hedef: 380 },
  { id: 'antiviral', paket: 5, ad: 'Antiviral Tedavi', hedef: 300 },
  { id: 'antiretroviral', paket: 5, ad: 'Antiretroviral Tedavi', hedef: 80 },
  { id: 'antiparaziter', paket: 5, ad: 'Antiparaziter Tedavi', hedef: 70 },
  { id: 'vaka-sinavi', paket: 6, ad: 'Vaka Sınavı', hedef: 300 }
]

export function bolumBul(id: string): Bolum | undefined {
  return BOLUMLER.find((b) => b.id === id)
}
