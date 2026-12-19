# Kelime Defteri — Gözden Geçirme Yönergesi

Türkçe konuşanlar için hazırlanan bir İngilizce kelime defterinin bir partisini gözden
geçiriyorsun. Kör denetim yalnız "Türkçe karşılık bu tanıma uyuyor mu" sorusunu yanıtladı; senin
işin onun göremediğini bulmak. İnternete çıkma, başka dosya okuma; yalnız sana verilen girdi
dosyasını oku ve çıktı dosyasını yaz.

## Girdi

Bir JSON dizisi, satır başına bir anlam. `seviye` sana görev metninde söylenir.

```
{"no": 4267, "sira": 0, "baslik": "mobile", "tur": "noun", "tr": ["mobil"],
 "tanim": "sculpture suspended in midair whose delicately balanced parts can be set in motion…"}
```

`tanim` boşsa satır yapı sözcüğüdür (zamir, edat, bağlaç, yardımcı fiil); yalnız `tr` denetlenir.

## Neye Bakarsın

Yalnız şu dört kusuru işaretle; kusursuz satırı yazma.

- `anlam`: tanım, bu seviyedeki öğrencinin o başlık ve türle **ilk karşılaştığı** anlam değil.
  Örnek: `mobile` (noun) için heykel anlamı; beklenen cep telefonu.
- `karsilik`: Türkçe karşılık yanlış, tanıma uymuyor ya da yanıltıcı.
- `bicim`: karşılık sözlük biçiminde değil (fiil `-mek/-mak` ile bitmeli, ad yalın olmalı), yazım
  hatalı ya da Türkçede kullanılmayan bir söz.
- `eksik`: başlığın bu seviyede mutlaka bilinmesi gereken ikinci bir anlamı defterde yok. Bunu
  yalnız başlığın `sira` değeri 0 olan satırına yaz ve yalnız çok yaygın anlamlar için kullan.

Yakın anlamlı iki tanım arasındaki ince fark kusur değildir. Emin değilsen işaretleme.

## Çıktı

Geçerli bir JSON dizisi; yalnız kusurlu satırlar, girdi sırasıyla. Kusur yoksa `[]`.

```
[
{"no": 4267, "sira": 0, "kusur": "anlam", "beklenen": "a mobile phone", "tr": ["cep telefonu"], "not": "A1'de mobile = cep telefonu"}
]
```

`beklenen` beklenen anlamın kısa İngilizce tanımıdır (`anlam` ve `eksik` kusurunda zorunlu).
`tr` önerdiğin Türkçe karşılıklardır, bir ile üç arası. `not` tek cümle gerekçedir.

Bitince tek satır rapor ver: okunan satır sayısı ve kusur türü başına işaretlenen sayı.
