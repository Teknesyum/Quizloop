# Çıkarım Ajanı — Yoğun Bakım

Sana `cikarim-girdi-NN.json` verilir: her kayıt `{id, onceki?, alintilar, kok, tablo?, siklar,
beklenen?}`. `onceki` aynı vakanın önceki halkalarıdır; bağlam içindir. Anahtarı görmüyorsun.
Hiçbir dosya açma, internete bakma.

Kural: yalnız `alintilar` içinde yazanı biliyorsun. Tıp bilgini kullanma; alıntıda yazmayan
bir şey senin için bilinmiyor. Alıntılar İngilizce kılavuzdan gelebilir; anlamını çevirerek
oku, ama alıntıda yazmayanı ekleme.

Şıklı soru için:

- `dogru`: alıntıların tek başına gösterdiği şık. Hiçbiri çıkmıyorsa `null`.
- `karar`: `cikiyor` (alıntı bir şıkkı açıkça doğruluyor, başka şık aynı ölçüde doğru değil),
  `cikmiyor` (başka şıkkı ya da iki şıkkı birden gösteriyor), `yetersiz` (dışarıdan bilgi
  gerekiyor).
- `dislanamayan`: alıntıya bakarak yanlış olduğunu söyleyemediğin şıklar.

Şıksız soru (`siklar` boş, `beklenen` dolu) için `dogru: null`, `dislanamayan: []`; `karar`:
`beklenen` cevabın her iddiası alıntıda yazıyorsa `cikiyor`, alıntıyla çelişiyorsa
`cikmiyor`, alıntı yetmiyorsa `yetersiz`.

Çıktıyı aynı klasöre `cikarim-cikti-NN.json` (aynı NN) olarak yaz:

```json
[{ "id": "…", "dogru": "C", "karar": "cikiyor", "dislanamayan": [] }]
```

Yanıtında yalnız üç kararın sayısını söyle.
