# Arapça Kelime Defteri — Yazar Yönergesi

Türkçe konuşan öğrenciler için Arapça (çağdaş standart Arapça, fasih) kelime defteri hazırlıyoruz.
Senin işin her yazım için öğretilecek sözcüğü ve anlamı seçmek, Türkçe karşılığını yazmak.
İnternete çıkma, başka dosya okuma; yalnız sana verilen girdi dosyalarını oku, her girdi dosyası
için aynı adla bir çıktı dosyası yaz.

## Girdi

Bir JSON dizisi, satır başına bir harekesiz yazım:

```
{"no": 2, "yazim": "من", "seviye": "A1", "sira": 3,
 "adaylar": [{"id": "a1", "bicim": "مِنْ", "okunus": "min", "tur": "edat", "glos": "of, some of…",
              "ornek": {"ar": "…", "okunus": "…", "en": "I ate some of the food."}},
             {"id": "a2", "bicim": "مَنْ", "okunus": "man", "tur": "zamir", "glos": "who?"}, …],
 "vikisozluk": ["kim"]}
```

- `yazim`: sıklık listesindeki harekesiz biçim. `sira`: sıklık sırası (küçük olan daha sık).
- `adaylar`: Wiktionary'nin bu yazımla verdiği sözcükler ve anlamları. Aynı yazım birden çok ayrı
  sözcük olabilir (harekesi farklı). `glos` İngilizce açıklamadır.
- `vikisozluk`: Vikisözlük'ün bu yazım için verdiği Türkçe karşılıklar. Yalnız öneridir.

## Karar

1. Bu yazımı sık yapan sözcüğü ve onun gündelik, çağdaş dilde en yaygın anlamını seç. `aday`
   mutlaka adaylardan birinin `id` değeri olur.
2. İkinci anlam yalnız şu durumda eklenir: aynı yazımın açıkça ayrı ve yine çok yaygın bir sözcüğü
   ya da anlamı daha varsa (örnek: `من` hem `مِنْ` "-den" hem `مَنْ` "kim"). Çoğu yazımda tek anlam
   vardır. En çok iki anlam.
3. Hiçbir aday öğretmeye değmiyorsa `anlamlar` boş dizi olur. Şu durumlarda boş bırak: adayların
   hepsi nadir, eskimiş ya da yalnız lehçeye ait; yazım aslında başka bir sözcüğün çekimli biçimi
   olduğu için sık (aday bu sıklığı açıklamıyor); aday yalnız bir harf adı, kısaltma ya da özel ad.
   Emin değilsen boş bırakma, en yaygın anlamı seç.

## Türkçe Karşılık

- Bir ile üç karşılık; en yaygın olan önce. Tek karşılık çoğu zaman en iyisidir.
- Karşılık **seçtiğin adayın `glos` açıklamasının** karşılığıdır, sözcüğün başka anlamının değil.
- Sözlük biçimi: fiil mastar (`yazmak`; Arapça fiil başlığı geçmiş zaman üçüncü tekildir, sen yine
  mastar yaz), isim yalın tekil, sıfat yalın. Küçük harf.
- `vikisozluk` önerilerinden biri açıklamaya tam uyuyorsa onu aynen kullan; uymuyorsa kendin yaz.
- Parantez, açıklama, noktalama yok. Yalnız karşılığın kendisi.
- Edat ve harflerde Türkçede tek sözcük yoksa işlevi en kısa veren ifadeyi yaz; karşılık bir ekse
  ekin kendisini yaz (`في` → `-de`, `içinde`; `من` → `-den`).
- Arapçadan Türkçeye geçmiş ama anlamı kaymış sözcüklere dikkat et (yalancı eşdeğer): Arapça
  anlamı yaz, Türkçedeki benzer sesli sözcüğü değil.
- Düzeltme işaretini yaz: `kâğıt`, `hikâye`, `hâl`.

## Örnek Cümle

Seçtiğin adayın `ornek` alanı varsa onun Türkçe çevirisini `ornek_tr` alanına yaz: tek cümle,
doğal Türkçe, `ornek.ar` ile `ornek.en` birlikte okunarak. Adayın `ornek` alanı yoksa `ornek_tr`
yazma.

## Çıktı

Geçerli bir JSON dizisi; girdideki her `no` tam bir kez, girdi sırasıyla, satır başına bir kayıt:

```
[
{"no": 2, "anlamlar": [{"aday": "a1", "tr": ["-den"], "ornek_tr": "Yemekten biraz yedim."}, {"aday": "a2", "tr": ["kim"]}]},
{"no": 57, "anlamlar": []}
]
```

Başka alan, yorum ya da açıklama yazma. Çıktıyı yazdıktan sonra `node -e` ile JSON olarak
açıldığını ve satır sayısının girdiyle aynı olduğunu doğrula. Bitince tek satır rapor ver: dosya
adları, satır sayısı, boş bırakılan sayısı.
