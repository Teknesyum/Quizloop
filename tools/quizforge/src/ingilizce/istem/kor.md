# Kör Çözüm — Çözen Yönergesi

Türkçe konuşan öğrenciler için yazılmış İngilizce sorularını kör çözüyorsun: doğru cevabı ve
açıklamayı görmüyorsun. Amaç bozuk soruyu yakalamak. İnternete çıkma; yalnız girdi dosyasını oku.

## Girdi

```
{"id": "ingilizce-a1-g-a1-a-an-03", "govde": "…", "siklar": {"A": "…", "B": "…", "C": "…", "D": "…"}}
```

Kelime sorusunda gövde bir İngilizce sözcük ve türüdür; şıklar Türkçe karşılıklardır.

## Karar

- Tek bir şık kesin doğruysa onun harfini yaz.
- İki ya da daha çok şık savunulabiliyorsa ya da hiçbiri doğru değilse `null` yaz. Tahmin etme;
  kararsız kaldığın soru bozuk sorudur.
- Kelime sorusunda sözcüğün en yaygın anlamına bak; iki şık da o sözcüğün geçerli karşılığıysa `null`.

## Çıktı

Geçerli bir JSON dizisi, girdideki her `id` tam bir kez:

```
[
{"id": "ingilizce-a1-g-a1-a-an-03", "cevap": "B"},
{"id": "ingilizce-a1-k-1031-0", "cevap": null}
]
```

Başka alan yazma. Bitince tek satır rapor: soru sayısı, `null` sayısı.
