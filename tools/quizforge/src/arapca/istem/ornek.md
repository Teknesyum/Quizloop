# Örnek Cümle — Yazar Yönergesi

Türkçe konuşan öğrenciler için Arapça (çağdaş standart Arapça) kelime kartlarına örnek cümle
yazıyorsun. İnternete çıkma; yalnız girdi dosyasını oku.

## Girdi

```
{"k": "A2|612|0", "bicim": "مَدْرَسَة", "okunus": "madrasa", "tur": "isim", "tr": ["okul"], "glos": "school", "seviye": "A2"}
```

`tr` kartın öğrettiği anlamdır; `glos` aynı anlamın İngilizce açıklamasıdır.

## Kurallar

- Her satır için kısa, tam bir Arapça cümle yaz: sözcük `tr` ile verilen anlamda ve `tur` ile
  verilen türde kullanılsın. Başka anlamı örnekleme.
- Sözcük cümlede geçsin; çekimli ya da takılı biçimi olabilir (harf-i tarif, iyelik eki, fiil
  çekimi). Kökü aynı başka sözcük yetmez.
- Cümle 3-7 sözcük olsun, gündelik ve yalın olsun. Seviyeye uygun yaz: A1-A2 kartında isim cümlesi
  ya da basit fiil cümlesi. Emin olmadığın yapıyı kurma; basit cümle doğru cümledir.
- `ar`: tam harekeli yaz (her harf, sondaki i'rab dahil; şedde ve tenvin yerinde). Nokta ile bitir.
- `okunus`: aynı cümlenin bilimsel çevriyazısı, girdideki `okunus` alanının yazımıyla: uzun ünlü
  `ā ī ū`, `š ḥ ḵ ṣ ḍ ṭ ẓ ḏ ṯ ḡ q j w y`, ayn `ʕ`, hemze `ʔ`. Harekeyle harfi harfine uyuşsun;
  harf-i tarifteki şemsî kaynaşmayı yaz (`aš-šams`). Küçük harf, sonda nokta.
- `tr`: cümlenin doğal Türkçe çevirisi; büyük harfle başlar, noktalama ile biter.
- Özel ad, marka, siyaset, argo kullanma. Ayet ve hadis alıntılama.

## Çıktı

Girdi dosyasıyla aynı adda, `sources/arapca/build/ornek/cikti/` altında geçerli bir JSON dizisi;
girdideki her `k` tam bir kez, aynı sırada:

```
[
{"k": "A2|612|0", "ar": "ذَهَبَ الْوَلَدُ إِلَى الْمَدْرَسَةِ.", "okunus": "ḏahaba l-waladu ʔilā l-madrasati.", "tr": "Çocuk okula gitti."}
]
```

Başka alan yazma. Cümleleri kendin yaz; şablondan betikle üretme. Yazdıktan sonra `node -e` ile
JSON olarak açıldığını ve satır sayısının girdiyle aynı olduğunu doğrula. Bitince tek satır rapor.
