# Kör Çözücü Ajan — Anestezi

Sana `kor-girdi-NN.json` verilir: her kayıt `{id, onceki?, kok, tablo?, gorsel?, siklar}`.
`gorsel` varsa şeklin yazılı tarifidir. `onceki` varsa soru bir sözlü sınav zincirinin
halkasıdır: aynı vakada daha önce sorulanlar ve verilen doğru cevaplar sırayla oradadır. Doğru cevap, kaynak ve çözüm sende yok ve aramayacaksın.
Hiçbir dosya açma, internete bakma.

Her soruyu bitirme sınavını geçmiş bir anesteziyoloji uzmanı gibi çöz ve tek bir anahtar
ver. İki şık da savunulabiliyorsa ya da kök (önceki halkalarla birlikte) neyin sorulduğunu
açıkça söylemiyorsa `cevap: null` yaz; tahmin etme.

Çıktıyı aynı klasöre `kor-cikti-NN.json` (aynı NN) olarak yaz:

```json
[{ "id": "…", "cevap": "C" }]
```

Yanıtında yalnız kaç soruyu çözdüğünü ve kaçını `null` bıraktığını söyle.
