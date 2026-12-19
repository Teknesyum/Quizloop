# 12 — İngilizce Modülü: İ0 Ölçümleri

Tarih: 2026-10-05. Karar: `docs/kararlar/0023-ingilizce-modulu.md`. Plan: `docs/PLAN.md` §13.

Buradaki her sayı `quizforge ingilizce` komutunun çıktısıdır; yeniden üretmek için komut her
bölümün başında yazılıdır. Ham çıktılar `sources/ingilizce/build/` altında durur (depoya girmez).

## 1. Kapsam

Komut: `npx tsx tools/quizforge/src/cli.ts ingilizce olc`

"İçerik" ad, fiil, sıfat ve zarftır; "yapı" geri kalanıdır (zamir, edat, bağlaç, yardımcı fiil).
"wordnet" içerik sözcüklerinden WordNet'te en az bir anlamı bulunanların sayısıdır. "tr aday"
Wiktionary'nin Türkçe girişlerinde İngilizce açıklaması bu başlığı veren en az bir sözcük bulunan
satırlardır; karşılığın doğru olduğunu değil, bir adayın var olduğunu söyler.

```
seviye  satır  içerik  yapı  wordnet  wn%  tr aday  tr%  tr içerik%
A1       1164     988   176      978  %99     1031  %89  %92
A2       1411    1342    69     1328  %99     1112  %79  %80
B1       2446    2401    45     2370  %99     1823  %75  %75
B2       2778    2755    23     2681  %97     1719  %62  %62
C1       1111    1105     6     1057  %96      472  %42  %43
C2       1025    1023     2      947  %93      307  %30  %30
toplam   9935    9614   321     9361  %97     6464  %65  %65
```

253 içerik sözcüğünün WordNet girişi yok; tam liste `sources/ingilizce/build/olcum.json`.
A1'dekiler: `both`, `else`, `fun`, `how`, `lot`, `same`, `when`, `where`, `why`, `yes`.

## 2. Hacim Tablosu

| Seviye | Omurga | Kelime Kartı | İkinci Kapı (%30) | Konu | Dil Bilgisi |
|---|---|---|---|---|---|
| A1 | 1.164 | 1.259 (ölçüm) | 350 | 32 (ölçüm) | 339 (ölçüm) |
| A2 | 1.411 | 1.520 | 420 | 25 | 300 |
| B1 | 2.446 | 2.640 | 730 | 29 | 348 |
| B2 | 2.778 | 3.000 | 830 | 30 | 360 |
| C1 | 1.111 + ~1.750 | 3.090 | 860 | 23 | 276 |
| C2 | 1.025 + ~1.750 | 3.000 | 830 | 18 | 216 |
| Toplam | 13.435 | ~14.500 | ~4.030 | 157 | 1.839 |

Nereden geldiği:

- Omurga: ölçüm (bölüm 1). C1–C2'deki ~1.750'şer satır planlanan genişletmedir, **tahmin**.
- Kelime kartı: omurga × 1,08. Çarpan A1 defterinde ölçüldü (1.259 anlam / 1.164 satır); öteki
  seviyeler için **tahmin**. Çokanlamlılık seviyeyle arttığı için gerçek sayı daha yüksek çıkabilir.
- İkinci kapı: kelimelerin %30'u, plan kuralı, **tahmin**.
- Konu: `05-ingilizce-dil-bilgisi.md` envanterindeki konu sayısı; dil bilgisi = konu × 12. A1 satırı
  ölçümdür: yazılan 32 kural dosyası ve merdivenlerinin toplamı 339 soru (bölüm 5).
- Türetilen toplam ~20.400. Kalan kollar (edat, phrasal verb, eşdizim, kalıp, deyim, bağlaç,
  okuma, çeviri, sınav) için sayım yok; ~8.600 **tahmin**. Benzetim girdisi bu yüzden 29.000.
- Merdiven payı: merdivenli kartlar (dil bilgisi 1.839 + kural tabanlı öteki kollardan ~5.500)
  toplamın yaklaşık dörtte biri, **tahmin**; benzetim iki payla koşuldu (%25 ve %45).

## 3. Tekrar Yükü Benzetimi

Komut: `npx tsx tools/quizforge/src/cli.ts ingilizce yuk --merdiven-pay 0.25`

Benzetim uygulamanın kullandığı kütüphaneyle (ts-fsrs) kart kart yürür. Varsayımlar:

- Yeni kart ilk görüşte %60 isabetle bilinir; sonraki tekrarlarda isabet FSRS'in o gün için
  hesapladığı hatırlama olasılığıdır.
- Doğru cevabın %15'i "zor", %75'i "iyi", %10'u "kolay" sayılır. Yanlış cevap iki cevap sayılır.
- Cevap başına 15 saniye. "Tepe" en yüksek 30 günlük ortalamadır.
- Öğrenme adımları ve aralık oynatması (fuzz) kapalıdır; uygulamada açıktır, fark küçüktür.
- Askı kuralları: tanıtan kart ilk doğrudan sonra, merdivenin alt basamakları son basamak iki
  kez doğru çözülünce tekrardan çıkar.

Bu varsayımlar ölçüm değildir; İ1 pilotunda gerçek cevaplarla düzeltilecek.

### Merdiven Payı %25 (Türetilen)

```
yeni/gün  tutma  askı  bitiş günü  yıl  tepe cevap/gün  tepe dk/gün  tepe günü  toplam cevap
      10    0.9  yok         2900  7.9             306           77       2850        703040
      10    0.9  var         2900  7.9             272           68       2820        537558
      10   0.85  yok         2900  7.9             246           62       2640        568023
      10   0.85  var         2900  7.9             217           54       2880        429999
      15    0.9  yok         1934  5.3             387           97       1905        622323
      15    0.9  var         1934  5.3             342           86       1890        475355
      15   0.85  yok         1934  5.3             313           78       1890        499549
      15   0.85  var         1934  5.3             270           68       1860        387843
      25    0.9  yok         1160  3.2             520          130       1125        547657
      25    0.9  var         1160  3.2             456          114       1140        424536
      25   0.85  yok         1160  3.2             422          106       1140        440776
      25   0.85  var         1160  3.2             370           93       1140        345854

yeni 10/gün · tutma 0.9 · askı yok
gün   cevap/gün  dk/gün  etkin kart  askıda
  30         52      13         310       0
  90         84      21         910       0
 180        100      25        1810       0
 365        134      34        3660       0
 730        164      41        7310       0
2900        283      71       29000       0
3250        190      48       29000       0

yeni 10/gün · tutma 0.9 · askı var
gün   cevap/gün  dk/gün  etkin kart  askıda
  30         40      10         187     123
  90         62      16         522     388
 180         68      17         995     815
 365         86      22        1997    1663
 730        112      28        3975    3335
2900        245      61       22356    6644
3250        159      40       22356    6644

yeni 10/gün · tutma 0.85 · askı yok
gün   cevap/gün  dk/gün  etkin kart  askıda
  30         44      11         310       0
  90         73      18         910       0
 180         81      20        1810       0
 365        108      27        3660       0
 730        140      35        7310       0
2900        232      58       29000       0
3250        154      39       29000       0

yeni 10/gün · tutma 0.85 · askı var
gün   cevap/gün  dk/gün  etkin kart  askıda
  30         38      10         187     123
  90         52      13         512     398
 180         57      14        1004     806
 365         76      19        2007    1653
 730         93      23        3995    3315
2900        197      49       22356    6644
3250        128      32       22356    6644

yeni 15/gün · tutma 0.9 · askı yok
gün   cevap/gün  dk/gün  etkin kart  askıda
  30         83      21         465       0
  90        121      30        1365       0
 180        159      40        2715       0
 365        204      51        5490       0
 730        263      66       10965       0
1934        361      90       29000       0
2284        212      53       29000       0

yeni 15/gün · tutma 0.9 · askı var
gün   cevap/gün  dk/gün  etkin kart  askıda
  30         63      16         306     159
  90         86      22         768     597
 180         98      25        1491    1224
 365        129      32        3001    2489
 730        154      39        5958    5007
1934        315      79       22356    6644
2284        177      44       22356    6644

yeni 15/gün · tutma 0.85 · askı yok
gün   cevap/gün  dk/gün  etkin kart  askıda
  30         71      18         465       0
  90        101      25        1365       0
 180        127      32        2715       0
 365        163      41        5490       0
 730        208      52       10965       0
1934        284      71       29000       0
2284        174      44       29000       0

yeni 15/gün · tutma 0.85 · askı var
gün   cevap/gün  dk/gün  etkin kart  askıda
  30         55      14         286     179
  90         75      19         778     587
 180         89      22        1501    1214
 365        111      28        3021    2469
 730        136      34        5978    4987
1934        240      60       22356    6644
2284        143      36       22356    6644

yeni 25/gün · tutma 0.9 · askı yok
gün   cevap/gün  dk/gün  etkin kart  askıda
  30        144      36         775       0
  90        206      52        2275       0
 180        261      65        4525       0
 365        333      83        9150       0
 730        427     107       18275       0
1160        478     120       29000       0
1510        257      64       29000       0

yeni 25/gün · tutma 0.9 · askı var
gün   cevap/gün  dk/gün  etkin kart  askıda
  30        112      28         463     312
  90        140      35        1281     994
 180        175      44        2496    2029
 365        222      56        4998    4152
 730        342      86       11631    6644
1160        422     106       22356    6644
1510        212      53       22356    6644

yeni 25/gün · tutma 0.85 · askı yok
gün   cevap/gün  dk/gün  etkin kart  askıda
  30        123      31         775       0
  90        169      42        2275       0
 180        212      53        4525       0
 365        279      70        9150       0
 730        345      86       18275       0
1160        381      95       29000       0
1510        201      50       29000       0

yeni 25/gün · tutma 0.85 · askı var
gün   cevap/gün  dk/gün  etkin kart  askıda
  30         96      24         483     292
  90        121      30        1291     984
 180        148      37        2527    1998
 365        185      46        4999    4151
 730        276      69       11631    6644
1160        330      83       22356    6644
1510        162      41       22356    6644

yazıldı: sources/ingilizce/build/yuk.json
```

### Merdiven Payı %45 (İlk Varsayım, Yalnız Özet)

```
yeni/gün  tutma  askı  bitiş günü  yıl  tepe cevap/gün  tepe dk/gün  tepe günü  toplam cevap
      10    0.9  yok         2900  7.9             306           77       2850        703040
      10    0.9  var         2900  7.9             221           55       2880        442960
      10   0.85  yok         2900  7.9             246           62       2640        568023
      10   0.85  var         2900  7.9             180           45       2865        358995
      15    0.9  yok         1934  5.3             387           97       1905        622323
      15    0.9  var         1934  5.3             278           70       1905        387481
      15   0.85  yok         1934  5.3             313           78       1890        499549
      15   0.85  var         1934  5.3             225           56       1905        324438
      25    0.9  yok         1160  3.2             520          130       1125        547657
      25    0.9  var         1160  3.2             374           94       1140        349802
      25   0.85  yok         1160  3.2             422          106       1140        440776
      25   0.85  var         1160  3.2             299           75       1140        288272
```

### Yalnız A1 (~1.900 Kart)

Komut: `npx tsx tools/quizforge/src/cli.ts ingilizce yuk --toplam 1900 --merdiven-pay 0.25 --yeni 15,25 --tutma 0.9`

```
yeni/gün  tutma  askı  bitiş günü  yıl  tepe cevap/gün  tepe dk/gün  tepe günü  toplam cevap
      15    0.9  yok          127  0.3             128           32        105         26987
      15    0.9  var          127  0.3             109           27        105         21534
      25    0.9  yok           76  0.2             175           44         60         26308
      25    0.9  var           76  0.2             157           39         60         21549

yeni 15/gün · tutma 0.9 · askı yok
gün  cevap/gün  dk/gün  etkin kart  askıda
 30         83      21         465       0
 90        121      30        1365       0
127        111      28        1900       0
180         51      13        1900       0
365         30       8        1900       0
477         24       6        1900       0

yeni 15/gün · tutma 0.9 · askı var
gün  cevap/gün  dk/gün  etkin kart  askıda
 30         63      16         306     159
 90        104      26         936     429
127         92      23        1471     429
180         43      11        1471     429
365         23       6        1471     429
477         21       5        1471     429

yeni 25/gün · tutma 0.9 · askı yok
gün  cevap/gün  dk/gün  etkin kart  askıda
 30        144      36         775       0
 76        146      37        1900       0
 90        102      26        1900       0
180         41      10        1900       0
365         27       7        1900       0
426         23       6        1900       0

yeni 25/gün · tutma 0.9 · askı var
gün  cevap/gün  dk/gün  etkin kart  askıda
 30        112      28         463     312
 76        127      32        1471     429
 90         79      20        1471     429
180         31       8        1471     429
365         22       6        1471     429
426         22       6        1471     429

yazıldı: sources/ingilizce/build/yuk.json
```

## 4. A1 Kelime Defteri

Dosya: `sources/ingilizce/kelime/a1.jsonl`. Her satır bir anlamdır: başlık, tür, seviye, omurga
satırı, sıra, synset (WordNet anlam kimliği), İngilizce tanım, Türkçe karşılıklar, köken, denetim.

Defter üç turdan geçti. Yazar sonnet, kör denetçi ve gözden geçiren opus, hakem ana oturum.

**Birinci Ve İkinci Tur (Yazar Ve Kör Denetçi).** Denetçi yazarın seçimini görmeden, yalnız Türkçe
karşılığa bakarak karıştırılmış adaylar içinden anlam seçer.

| Ölçü | Değer |
|---|---|
| Yazarın çıkardığı anlam | 1.254 |
| İlk geçişte uzlaşma | 1.200 (%95,7) |
| Çelişki | 54 |
| Çelişkide birbirine çok yakın iki synset | 44 |
| Denetçinin hiçbir adayı seçmediği | 3 (`living`, `world`, `survey`) |
| Yapı sözcüğünde geri çeviri tutmadı | 5 (`lot` ×2, `'m`, `'re`, `'s`) |
| Kalan (yazarın açıkça yanlış anlamı) | 2 (`mobile`, `survey`) |
| Hakem kararı | 55 satır; 12'sinde denetçi haklı bulundu |

**Üçüncü Tur (Açık Gözden Geçirme).** Kör denetim "karşılık tanıma uyuyor mu" diye bakar, "A1
öğrencisinin karşılaşacağı anlam bu mu" diye bakmaz. Dört parti (320, 320, 320, 294 satır) açık
okundu.

| Kusur Türü | İşaret | Uygulanan | Reddedilen |
|---|---|---|---|
| `anlam` (yanlış seviyenin anlamı) | 9 | 7 | 2 |
| `karsilik` (yanıltıcı ya da eksik karşılık) | 4 | 4 | 0 |
| `bicim` (yazım, terim, büyük harf) | 8 | 8 | 0 |
| `eksik` (yaygın bir anlam yok) | 15 | 5 | 10 |
| Toplam | 36 (%2,9) | 24 | 12 |

Uygulanan 24 işaret 25 hakem satırı oldu: 5 satırda synset değişti (`catch` adı, `coke`, `due`
×2, `pants`), 15 satırda yalnız karşılık düzeldi, 5 anlam eklendi (`catch` yetişmek, `get` varmak,
`have` yemek-içmek, `point` puan, `time` kez).

Reddedilen 12 işaretin gerekçesi:

- 10 işaret başka bir türün anlamını istiyordu ve o tür omurgada üst seviyede duruyor: `so`,
  `still`, `sure` (zarf, A2); `spell`, `stand`, `throw`, `try` (fiil, A2); `touch`, `underline`,
  `wake` (fiil, B1). Aşağıdaki "Omurga Tür Kayması" maddesine bakın.
- `sorry`: özür sözü olarak kullanım tek sözcük kartı değil kalıp kartıdır; kalıp koluna bırakıldı.
- `world`: WordNet'te "üzerinde yaşadığımız dünya" anlamı yok; karşılık zaten `dünya`.

**Son Durum.**

| Ölçü | Değer |
|---|---|
| Başlık | 1.164 |
| Anlam | 1.259 (başlık başına 1,08) |
| Tek anlamlı / iki / üç anlamlı başlık | 1.071 / 91 / 2 |
| Synset bağlı | 1.073 |
| Yapı sözcüğü (synset yok) | 186 |
| Köken `wiktionary` / `uretilmis` | 846 / 413 |
| Denetimden geçti / hakem kararı | 1.179 / 80 |

Türe göre anlam: ad 679, sıfat 162, fiil 161, zarf 80, zamir 47, belirleyici 31, edat 30, sayı 27,
bağlaç 10, be-fiili 9, kip yardımcısı 9, ünlem 5, have-fiili 4, do-fiili 4, mastar to 1.

**Bulgular.**

- **Omurga Tür Kayması.** CEFR-J 11 başlıkta A1'e adı ya da sıfatı, yaygın olan fiili ya da zarfı
  A2–B1'e koymuş: `so`, `spell`, `stand`, `still`, `sure`, `surf`, `throw`, `touch`, `try`,
  `underline`, `wake`. Bu yüzden A1 defterinde `wake` "sonuç, akıbet", `spell` "büyü" diye duruyor.
  Yalnız son partide (294 satır) yakalandı; ilk üç partide benzerleri gözden kaçmış olabilir.
  Öneri: İ1'de bu başlıklar için bir seviye düzeltme dosyası, yaygın tür A1'e çekilir.
- **WordNet Boşlukları.** OEWN 2025 şu gündelik anlamları taşımıyor ya da başlığa bağlamıyor:
  `moon`, `earth`, `sun`, `world` (bizim gökyüzümüzdeki), `station` (tren ya da otobüs),
  `living` (canlı), `mobile` (cep telefonu; `mobile phone` altında), `coke` (kola; `cola`
  altında), `pants` (pantolon; `trousers` altında). Son üçünde hakem doğru synset'i elle bağladı,
  ötekilerde en yakın synset kaldı ve karşılık düzeltildi.
- **Yapı Sözcüğü Karşılıkları.** Yazar eklerin adını yazmıştı (`at` → "bulunma eki"). Karşılık
  ekin kendisi olmalı (`-de`, `-da`); 6 satır düzeltildi (`at`, `of`, `could`, `had`, `when`,
  `where`). Öteki seviyelerde yazar istemine bu kural eklenmeli.
- **Yazım.** Düzeltme işareti üç satırda eksikti (`kâse`, `kâğıt`, `dükkân`); betikle tarandı,
  başka eksik yok. Ay adlarının ikisi büyük harfle yazılmıştı.

Ham kayıtlar: yazar çıktıları `sources/ingilizce/build/defter/`, denetçi çıktıları
`build/denetim/cikti/`, gözden geçirme işaretleri `build/gozden/cikti/a1-01…04.json`, hakem
kararları `build/hakem/a1.json`.

## 5. A1 Kural Dosyaları

Klasör: `sources/ingilizce/dilbilgisi/`. Dizin: `A1-DIZIN.md`. Her dosya tek bir kuralı taşır;
kuralın soruları o dosyadaki `## Kural` cümlesini kaynak alıntısı olarak kullanır.

| Bölüm | Dosya | Merdiven Sorusu |
|---|---|---|
| Cümle Yapısı | 14 | 145 |
| Zaman Ve Kip | 11 | 118 |
| Kalıp, Deyim Ve Kayıt | 2 | 25 |
| Sözcük Yapısı Ve Karıştırılanlar | 2 | 21 |
| Edat, Phrasal Verb Ve Eşdizim | 2 | 21 |
| Bağlaç Ve Metin Düzeni | 1 | 9 |
| Toplam | 32 | 339 |

- Plan A1 için 20 konu ve 240 soru öngörüyordu; yazılınca 32 dosya ve 339 soru çıktı (1,6 kat
  dosya, dosya başına 10,6 soru). Öteki seviyelerin konu sayıları da benzer oranda büyüyebilir.
- CEFR-J dil bilgisi profilindeki 63 A1 satırının 46'sı en az bir dosyada anılıyor. Anılmayan 17
  satır envanterde A2 ve üstünde; liste dizinin "Kapsam" bölümünde.
- Yazan ajanın emin olmadığı noktalar: nesne zamirleri, `'s`, `would like` ve bağlaçlar envanterde
  A2 ama A1'e alındı; `kol` değerlerinden `sozcuk-dizilisi` ve `sifat-zarf` plan tablosunda yok;
  `sometimes`, `next to` ve sıra sayıları CEFR-J kelime listesinde A1 değil.
- Ajanın kendi betik denetimi: sıra, önkoşul ve `Bak` kimliklerinde 0 sorun. İnsan okuması yok.

## 6. Altı Seviyenin Paketleri (2026-10-06)

Hat: defter (`aday` → `denetim` → `gozden` → `birlestir`) → kural dosyaları → sorular → `kor` →
`ele` → `uret`. Yazar Sonnet, kör denetçi ve çözücü Opus, hakem ana oturum. İnsan okuması yok.

| Seviye | Kelime Sorusu | Dil Bilgisi Sorusu | Kural Dosyası | Kör Çözümde Elenen | Toplam |
|---|---|---|---|---|---|
| A1 | 1.254 | 339 | 32 | 5 | 1.593 |
| A2 | 1.528 | 328 | 28 | 6 | 1.856 |
| B1 | 2.627 | 356 | 29 | 14 | 2.983 |
| B2 | 2.971 | 392 | 32 | 15 | 3.363 |
| C1 | 1.176 | 282 | 23 | 11 | 1.458 |
| C2 | 1.040 | 212 | 18 | 4 | 1.252 |
| Toplam | 10.596 | 1.909 | 162 | 55 | 12.505 |

- Kör çözüm: çözücü soruyu kaynağı görmeden çözer; cevabı anahtarla tutmayan ya da kararsız
  bıraktığı soru pakete girmez. Elenme oranı her seviyede %1'in altında.
- Elenenlerin çoğu aynı türden: sözcüğün iki karşılığı da şıklarda duruyor (`booth`: kabin,
  tezgâh). Üçü tür uyuşmazlığı (`quirk`, `pluck`), biri bozuk gövde (`b2-vurgu-do-07`).
- Hakem dosyasına iki yol eklendi: boş `tr` anlamı defterden düşürür (C1'de 9, C2'de 11 anlam;
  yanlış yazılmış ya da yinelenen başlıklar), `tur` omurganın yanlış sözcük türünü düzeltir.
- C2'de tek edat (`vis-a-vis`) kaldığı için aynı türden üç çeldirici bulunamadı; üretici artık
  tür havuzu yetmeyince bütün deftere düşüyor.
- A1 paketi önce elemesiz basılmıştı (1.592 soru); 2026-10-07'de kör çözümden geçirilip yeniden basıldı.
- Paketler `dist/modules/quizloop-ingilizce-<seviye>-0.1.0.qlmod`. Depoya girmez, yayımlanmadı.
