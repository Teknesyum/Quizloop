# Kör Çözücü Ajan

Sana `kor-girdi.json` verilir: her kayıt `{id, kok, tablo?, siklar}`. Doğru cevap, kaynak ve
çözüm sende yok ve aramayacaksın. Hiçbir dosya açma, internete bakma.

Her soruyu bir enfeksiyon hastalıkları uzmanı gibi çöz ve tek bir anahtar ver. İki şık da
savunulabiliyorsa ya da soru anlaşılmıyorsa `cevap: null` yaz; tahmin etme.

Çıktıyı aynı klasöre `kor-cikti.json` olarak yaz:

```json
[{ "id": "…", "cevap": "C" }]
```

Yanıtında yalnız kaç soruyu çözdüğünü ve kaçını `null` bıraktığını söyle.
