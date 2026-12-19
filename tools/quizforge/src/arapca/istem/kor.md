# Kör Çözüm — Çözen Yönergesi

Türkçe konuşan öğrenciler için yazılmış Arapça dil bilgisi sorularını kör çözüyorsun: doğru cevabı
ve açıklamayı görmüyorsun. Amaç bozuk soruyu yakalamak. İnternete çıkma; yalnız girdi dosyasını oku.

## Girdi

```
{"id": "arapca-a1-g-a1-sedde-03", "govde": "…", "siklar": {"A": "…", "B": "…", "C": "…", "D": "…"}}
```

## Karar

- Tek bir şık kesin doğruysa onun harfini yaz.
- İki ya da daha çok şık savunulabiliyorsa, hiçbiri doğru değilse ya da soru Arapça bakımından
  yanlış bir bilgiye dayanıyorsa `null` yaz. Tahmin etme; kararsız kaldığın soru bozuk sorudur.

## Çıktı

Girdi dosyasıyla aynı adda, `sources/arapca/build/kor/cikti/` altında geçerli bir JSON dizisi;
girdideki her `id` tam bir kez:

```
[
{"id": "arapca-a1-g-a1-sedde-03", "cevap": "B"},
{"id": "arapca-a1-g-a1-izafet-05", "cevap": null}
]
```

Başka alan yazma. Çıktıyı yazdıktan sonra `node -e` ile JSON olarak açıldığını doğrula. Bitince
tek satır rapor: soru sayısı, `null` sayısı.
