# LetsCode Modülü Planı

Amaç: en az 2.000 özgün algoritma sorusu. Klasik mülakat ve yarışma problemlerine yakın,
metin bizim; site adı, numara, birebir alıntı yok. Kadro: Mustafa, Serkan, Furkan, Sabit,
Mustafa Enes, Ali Kemal.

## Yapı

- Taslaklar `scripts/letscode/NN-slug.json` (bölüm başı, `tell`) ve
  `NN-slug.K.json` (yalnızca `questions`, aynı bölüme eklenir). Biçim: `ORNEK.md`.
- Derleme: `npm run letscode` → `modules/letscode/` (git dışı). Her soru `kod` etiketi taşır;
  `source.quote` örnek koddur, uygulamada "Kodu Göster" olarak açılır.

## Aşamalar

1. 25 bölüm × 10 soru taban (ajanlar, sürüyor).
2. Her bölüme 3 ek dosya × 25 soru: 25 × 85 ≈ 2.125 soru. Bölüm başına bir ajan, 8'li dalgalar.
3. Derle, şemadan geçir, kopya problem ve "Abit" taraması, uygulamada oturum aç.
4. Gerekirse 4.000'e çıkmak için bölüm başına 2 dosya daha.
