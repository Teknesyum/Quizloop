# Örnek Cümle — Yazar Yönergesi

Türkçe konuşan öğrenciler için İngilizce kelime kartlarına örnek cümle yazıyorsun. İnternete çıkma;
yalnız girdi dosyasını oku.

## Girdi

```
{"k": "B1|412|0", "soz": "border", "tur": "noun", "tr": ["sınır"], "tanim": "…", "seviye": "B1"}
```

`tr` kartın öğrettiği anlamdır; `tanim` varsa aynı anlamın İngilizce tanımıdır.

## Kurallar

- Her satır için tam bir İngilizce cümle yaz: sözcük `tr` ile verilen anlamda ve `tur` ile verilen
  türde kullanılsın. Başka anlamı ya da başka türü örnekleme.
- Sözcük cümlede geçsin; çekimli biçimi olabilir (`went` değil `go` tercih et, ama `borders`,
  `walked` olur). Çok sözcüklü başlık bütün olarak geçsin.
- Cümle doğal, gündelik ve 6-14 sözcük olsun; 120 karakteri geçmesin. Seviyeye uygun sözcükler
  kullan: A1-A2 kartında basit zaman ve basit sözcükler.
- Büyük harfle başlasın, noktalama ile bitsin. Özel ad, marka, din, siyaset, argo kullanma.
- Cümle anlamı belli etsin: "This is a border." gibi boş cümle yazma.

## Çıktı

Girdi dosyasıyla aynı adda, `sources/ingilizce/build/ornek/cikti/` altında geçerli bir JSON dizisi;
girdideki her `k` tam bir kez, aynı sırada:

```
[
{"k": "B1|412|0", "ornek": "We crossed the border early in the morning."}
]
```

Başka alan yazma. Yazdıktan sonra `node -e` ile JSON olarak açıldığını ve satır sayısının girdiyle
aynı olduğunu doğrula. Bitince tek satır rapor: satır sayısı.
