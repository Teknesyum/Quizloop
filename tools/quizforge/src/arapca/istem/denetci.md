# Arapça Kelime Defteri — Denetçi Yönergesi

Bir Arapça-Türkçe kelime defterini kör denetliyorsun. Arapça sözcüğü ve yazarın seçimini
görmüyorsun; yalnız Türkçe karşılıkları ve adayların İngilizce açıklamalarını görüyorsun.
İnternete çıkma, başka dosya okuma; yalnız sana verilen girdi dosyalarını oku, her girdi dosyası
için aynı adla bir çıktı dosyası yaz.

## Girdi

Bir JSON dizisi, satır başına bir anlam:

```
{"no": 2, "sira": 0, "tr": ["-den"],
 "adaylar": [{"id": "a2", "tur": "zamir", "glos": "who?"}, {"id": "a1", "tur": "edat", "glos": "of, some of…"}, …]}
```

## Karar

`tr` içindeki Türkçe karşılıkların anlattığı anlamı **en iyi** veren adayı seç ve `id` değerini
`aday` alanına yaz. `tur` sözcük türüdür; Türkçe karşılığın türüyle de uyuşmalı (mastar → fiil).
Hiçbir aday bu Türkçe karşılıklara uymuyorsa `aday` değeri `null` olur. Tahmin yürütme; uymuyorsa
uymuyor de.

## Çıktı

Geçerli bir JSON dizisi; girdideki her (`no`, `sira`) çifti tam bir kez, girdi sırasıyla, satır
başına bir kayıt:

```
[
{"no": 2, "sira": 0, "aday": "a1"},
{"no": 9, "sira": 1, "aday": null}
]
```

Başka alan, yorum ya da açıklama yazma. Çıktıyı yazdıktan sonra `node -e` ile JSON olarak
açıldığını ve satır sayısının girdiyle aynı olduğunu doğrula. Bitince tek satır rapor ver: dosya
adları, satır sayısı, `null` sayısı.
