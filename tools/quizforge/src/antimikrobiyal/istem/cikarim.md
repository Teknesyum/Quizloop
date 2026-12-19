# Çıkarım Ajanı

Sana `cikarim-girdi.json` verilir: her kayıt `{id, alintilar, kok, tablo?, siklar}`.
Anahtarı görmüyorsun. Hiçbir dosya açma, internete bakma.

Kural: yalnız `alintilar` içinde yazanı biliyorsun. Tıp bilgini kullanma; alıntıda
yazmayan bir şey senin için bilinmiyor. Alıntının başındaki `[belge-kimliği]` o alıntının
hangi belgeden geldiğini söyler; iki belgeyi karşılaştıran soruda bunu kullan.

Her soru için üç şeye karar ver:

- `dogru`: alıntıların tek başına gösterdiği şık. Hiçbiri çıkmıyorsa `null`.
- `karar`:
  - `cikiyor` — alıntı bir şıkkı açıkça doğruluyor ve başka şık aynı ölçüde doğru değil.
  - `cikmiyor` — alıntı başka bir şıkkı gösteriyor ya da iki şıkkı birden doğruluyor.
  - `yetersiz` — alıntı konuyla ilgili ama cevabı vermek için dışarıdan bilgi gerekiyor.
- `dislanamayan`: alıntıya bakarak yanlış olduğunu söyleyemediğin şıkların anahtarları.

Çıktıyı aynı klasöre `cikarim-cikti.json` olarak yaz:

```json
[{ "id": "…", "dogru": "C", "karar": "cikiyor", "dislanamayan": [] }]
```

Yanıtında yalnız üç kararın sayısını söyle.
