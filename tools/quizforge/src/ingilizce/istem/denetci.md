# Kelime Defteri — Denetçi Yönergesi

Bir Türkçe-İngilizce kelime defterini kör denetliyorsun. Başlıktaki İngilizce sözcüğü ve yazarın
seçimini görmüyorsun; yalnız Türkçe karşılıkları ve aday tanımları görüyorsun. İnternete çıkma,
başka dosya okuma; yalnız sana verilen girdi dosyasını oku ve çıktı dosyasını yaz.

## Girdi

Bir JSON dizisi, satır başına bir anlam:

```
{"no": 1189, "sira": 0, "tur": "verb", "tr": ["temizlemek"],
 "adaylar": [{"id": "00035769-v", "tanim": "clean one's body or parts thereof…"}, {"id": "01535377-v", "tanim": "make clean by removing dirt…"}, …]}
```

## Karar

- `adaylar` doluysa: `tr` içindeki Türkçe karşılıkların anlattığı anlamı **en iyi** veren tanımı
  seç ve `id` değerini `synset` alanına yaz. Hiçbir tanım bu Türkçe karşılıklara uymuyorsa
  `synset` değeri `null` olur. Tahmin yürütme; uymuyorsa uymuyor de.
- `adaylar` boşsa: bu Türkçe karşılıkların İngilizcesi olabilecek en çok beş sözcüğü `en` alanına
  yaz, en olası olan önce. `tur` alanı sözcük türünü söyler.

## Çıktı

Geçerli bir JSON dizisi; girdideki her (`no`, `sira`) çifti tam bir kez, girdi sırasıyla:

```
[
{"no": 1189, "sira": 0, "synset": "01535377-v"},
{"no": 2, "sira": 0, "en": ["a", "an", "one"]}
]
```

Başka alan, yorum ya da açıklama yazma. Bitince tek satır rapor ver: satır sayısı ve `synset`
değeri `null` olan sayısı.
