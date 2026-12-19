# Kelime Defteri — Yazar Yönergesi

Türkçe konuşan öğrenciler için İngilizce kelime defteri hazırlıyoruz. Senin işin her başlık için
öğretilecek anlamı seçmek ve o anlamın Türkçe karşılığını yazmak. İnternete çıkma, başka dosya
okuma; yalnız sana verilen girdi dosyasını oku ve çıktı dosyasını yaz.

## Girdi

Bir JSON dizisi, satır başına bir başlık:

```
{"no": 1189, "baslik": "clean", "tur": "verb", "seviye": "A1",
 "adaylar": [{"id": "01535377-v", "tanim": "make clean by removing dirt…", "uyeler": ["clean", "make clean"]}, …],
 "wiktionary": [{"tr": "temizlemek", "glos": "to clean"}, …]}
```

- `adaylar`: Open English WordNet'in bu başlık ve tür için verdiği anlamlar (synset).
- `wiktionary`: İngilizce açıklamasında bu başlık geçen Türkçe sözcükler. Yalnız öneridir; çoğu
  başlığın başka bir anlamına aittir.

## Karar

1. `adaylar` doluysa: `seviye` düzeyindeki bir öğrencinin bu sözcükle **ilk** öğreneceği, gündelik
   dilde en yaygın anlamı seç. `synset` mutlaka adaylardan birinin `id` değeri olur.
2. İkinci anlam yalnız şu durumda eklenir: aynı türde, aynı seviyede, açıkça ayrı ve yaygın bir
   anlam daha varsa (örnek: `orange` ad olarak hem meyve hem renk). Çoğu başlıkta tek anlam vardır.
   En çok iki anlam.
3. `adaylar` boşsa (yapı sözcüğü ya da WordNet'te yok): tek anlam, `synset` değeri `null`.

## Türkçe Karşılık

- Bir ile üç karşılık; en yaygın olan önce. Fazladan karşılık ekleme zorunluluğu yok, tek karşılık
  çoğu zaman en iyisidir.
- Karşılık **seçtiğin tanımın** karşılığıdır, sözcüğün başka anlamının değil.
- Sözlük biçimi: fiil mastar (`temizlemek`), ad yalın tekil, sıfat yalın. Küçük harf; özel adlar,
  gün ve ay adları Türkçe yazım kuralına göre.
- `wiktionary` adaylarından biri tanıma tam uyuyorsa onu aynen kullan; uymuyorsa kendin yaz.
- Parantez, açıklama, örnek, noktalama yok. Yalnız karşılığın kendisi.
- Yapı sözcüklerinde (the, of, do…) Türkçede tek sözcük yoksa işlevi en kısa veren ifadeyi yaz
  (`the` → `belirli tanımlık`). Karşılık bir ekse ekin adını değil kendisini yaz (`at` → `-de`,
  `-da`; `could` → `-ebilirdi`). Çekimli biçimde zamanı koru (`had` → `sahipti`, `vardı`).
- Düzeltme işaretini yaz: `kâğıt`, `dükkân`, `kâse`, `hikâye`, `rüzgâr`, `hâlâ`.
- Türkçedeki yalancı eşdeğerden kaçın (`college` → `üniversite`, `kolej` değil).

## Çıktı

Geçerli bir JSON dizisi; girdideki her `no` tam bir kez, girdi sırasıyla:

```
[
{"no": 1189, "anlamlar": [{"synset": "01535377-v", "tr": ["temizlemek"]}]},
{"no": 2, "anlamlar": [{"synset": null, "tr": ["bir"]}]}
]
```

Başka alan, yorum ya da açıklama yazma. Bitince tek satır rapor ver: satır sayısı, iki anlamlı
başlık sayısı, `synset` değeri `null` olan sayısı.
