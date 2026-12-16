# Danışma 010: İngilizce Modülü — Müfredat İskeleti Görüşü

claude-fable-5-1, 7.434 çıktı token, 160 sn. Girdi: [010-fable-ingilizce-mufredat-girdi.md](010-fable-ingilizce-mufredat-girdi.md). Cevap olduğu gibi:

---

# Danışma 010 — Yanıt

## 1. Kol Listesi

Eklediğim kollar kalın. Sayılar toplam soru (altı seviye birden), tümü **tahmin**.

| Kol | Başlar | Biter | Soru |
|---|---|---|---|
| Kelime (anlam tanıma) | A1 | C2 | 9.000 |
| **Kelime (bağlamda seçim: aynı anlam alanında doğru sözcük)** | A2 | C2 | 2.500 |
| Sözcük türetme (ek, kök, tür değişimi) | A2 | C2 | 1.400 |
| Edatlar (yer, zaman, soyut) | A1 | C1 | 500 |
| Bağımlı edat (depend on, accuse of) | A2 | C2 | 700 |
| Phrasal verb | A2 | C2 | 900 |
| Eşdizim (make/do, heavy rain) | A2 | C2 | 1.200 |
| Deyim, atasözü, **kalıp sözler (small talk)** | B1 | C2 | 700 |
| Cümle kalıpları (It's worth…, No sooner…) | A1 | C2 | 800 |
| Zamanlar ve görünüş | A1 | B2 | 900 |
| Kip ve kiplik (modals, hedging) | A1 | C2 | 500 |
| Edilgen, ettirgen (have sth done) | A2 | C1 | 300 |
| Şart ve dilek (if, wish, unless, mixed) | A2 | C1 | 350 |
| Dolaylı anlatım | A2 | B2 | 200 |
| Yan cümleler (ilgi, ad, zarf, kısaltılmış) | A2 | C2 | 600 |
| Devrik yapı, vurgu, ayrık cümle (cleft) | B2 | C2 | 250 |
| **Ad öbeği: tanımlık, sayılabilirlik, nicelik, iyelik** | A1 | B2 | 500 |
| **Sıfat/zarf: derece, sıra, karşılaştırma** | A1 | B2 | 300 |
| **Fiil tamlaması: gerund/infinitive seçimi** | A2 | C1 | 350 |
| Bağlaçlar ve söylem belirteçleri | A1 | C2 | 600 |
| Üslup ve kayıt (resmî/gündelik, akademik, İng./Amer.) | B1 | C2 | 500 |
| Noktalama | A1 | C1 | 250 |
| Yazım ve **büyük harf kuralları** | A1 | B2 | 400 |
| Karıştırılan sözcükler (affect/effect) | A2 | C2 | 500 |
| Yalancı eşdeğerler (sympathetic ≠ sempatik) | A1 | C1 | 200 |
| Edimbilim (nezaket, dolaylılık, ima) | B1 | C2 | 400 |
| **Metin dil bilgisi: gönderim, eksilti, özetleyici adlar (this issue)** | B1 | C2 | 350 |
| **Sözcük bilgisi: eşanlam farkı, çağrışım, aşamalılık** | B2 | C2 | 500 |
| Okuma alt becerileri (ana fikir, çıkarım, tutum, düzenleme, eksik cümle) | A2 | C2 | 2.400 |
| **Sayı, tarih, ölçü, kısaltma okuma** | A1 | B1 | 150 |
| **Kültürel bilgi sözcükleri (kurumlar, deyimleşmiş adlar)** | B2 | C2 | 200 |
| **Tr-girişim** ayrı kol değil, etiket; hedef toplamın %8'i | A1 | C2 | — |

Toplam ≈ **28.000** (tahmin). 009'daki 11.700 yalnız kelimeyi sayıyordu; "eksiksiz" isteği 2,4 katı ister.

## 2. Seviye Başına Bölümler

Kart ekranı için üst sınır **9 bölüm**. Küçük kollar bir bölümde birleşir; kol adı `tags` ile kalır, filtre ileride buradan çıkar.

| Bölüm | A1 | A2 | B1 | B2 | C1 | C2 |
|---|---|---|---|---|---|---|
| Kelime | 700 | 900 | 1.300 | 1.700 | 2.200 | 2.100 |
| Sözcük Yapısı Ve Karıştırılanlar | 100 | 250 | 400 | 550 | 650 | 600 |
| Zaman Ve Kip | 250 | 350 | 400 | 350 | 200 | 100 |
| Cümle Yapısı | 150 | 300 | 450 | 550 | 500 | 400 |
| Edat, Phrasal Verb Ve Eşdizim | 100 | 300 | 550 | 700 | 750 | 600 |
| Kalıp, Deyim Ve Kayıt | 100 | 150 | 350 | 500 | 650 | 650 |
| Bağlaç Ve Metin Düzeni | 50 | 100 | 200 | 300 | 350 | 300 |
| Okuma | — | 200 | 350 | 500 | 650 | 700 |
| Seviye Sonu Sınavı | 60 | 80 | 100 | 120 | 140 | 160 |
| **Toplam** | **1.510** | **2.630** | **4.100** | **5.270** | **6.090** | **5.610** |

A1'de "Okuma" yok; yerine "Kelime"nin sonunda 3–4 cümlelik mini parçalar. Noktalama ve yazım "Sözcük Yapısı"na; edimbilim ve üslup "Kalıp, Deyim Ve Kayıt"a girer. Her bölüm `source.chapter` düz liste; sıra yukarıdaki gibi, kullanıcı atlayabilir.

## 3. Soruyla Öğretme Düzeni

Ön ders yok; dersin yerini **ilk sorunun çözüm bloğu** tutar. Kullanıcı yanılabilir, bu beklenir; FSRS onu geri getirir.

**Merdiven (bir kural için 10–14 soru):**

1. **Tanıtan (2 soru).** Stem biçimi gösterir, şıklar kabaca yanlıştır, Türkçe ipucu vardır: "Ali has lived here since 2010. Ali hâlâ orada mı?" → Evet / Hayır / Belirsiz. Doğru ya da yanlış, çözüm bloğu kuralı anlatır. Buradaki amaç karşılaşmadır; soru `tags: ["tanitan"]` taşır.
2. **Biçim (2–3).** Boşluk, dört biçim şık: has lived / lived / is living / lives. Çeldirici karışma kümesinden.
3. **Ayırt ettiren (3–4).** Yakın kuralla karşı karşıya: past simple ve present perfect aynı stem'de, bağlam belirleyicisi (yesterday, since, ever) değişir.
4. **Karışık (2).** Üç kural bir arada, stem bağlamı uzun (2–3 cümle).
5. **Üretime yakın (1–2).** Açık uçlu dönüştürme ya da anahtar sözcükle yeniden yazma (Cambridge Part 4 biçimi): "I started working here in 2010. (since)". Kendi kendini değerlendirme, çözüm bloğunda kabul edilen iki biçim.

**Çözüm bloğu, her soruda aynı iskelet:**

- Kural tek cümle, Türkçe (A1–B1).
- Biçim tablosu (olumlu / olumsuz / soru).
- İki örnek: biri sorunun kendisi, biri yeni.
- Her yanlış şık için bir satır: neden yanlış, hangi bağlamda doğru olurdu.
- `tr-girisim` uyarısı varsa ayrı ipucu bloğu: "Türkçede 'dır' ile söylenen bu, İngilizcede…"
- "Bak:" satırı, bağlı kuralın bölüm/soru kimliği.

Kelime için merdiven kısa: tanıma (1) → bağlamda seçim (1, B1+) → eşdizim ya da türetme (1, B2+). Üç soru üç ayrı bölümde durur; aynı kelimeye üç kapıdan gelinir.

## 4. Sıfırdan Başlayan: A1'in İlk 100 Sorusu

Alfabe sese bağlı; ses yokken harf adı öğretilmez. Yerine **yazım okuma**: "c-a-t harfleri hangi kelimeyi yazar?" türü 5 soru yeter.

| Sıra | İçerik | Soru |
|---|---|---|
| 1–10 | Türkçeyle ortak ya da saydam kelimeler (taxi, hotel, bus, television, doctor) — güven kazandırma | 10 |
| 11–30 | İlk 20 somut ad ve 5 selam (hello, thanks, yes/no, please) | 20 |
| 31–40 | Zamirler I/you/he/she/it/we/they, Türkçe karşılık ve cinsiyet uyarısı (`tr-girisim`: o → he/she/it) | 10 |
| 41–55 | to be olumlu: am/is/are, kısaltmalar | 15 |
| 56–65 | a/an, çoğul -s/-es | 10 |
| 66–75 | to be olumsuz ve soru, kısa yanıt | 10 |
| 76–85 | this/that, sayılar 1–20 | 10 |
| 86–95 | İlk sıfatlar (big, small, good, hot) ve "It is cold" kalıbı | 10 |
| 96–100 | Karışık tekrar: 3 cümlelik mini parça, "Bu kim? Nerede?" | 5 |

İlk 30 soruda İngilizce şık, Türkçe stem; 31'den sonra stem İngilizce, çözüm Türkçe. Her beş soruda bir açık uçlu "Türkçesini söyle" kartı; gizli şık yoksa hatırlamayı en erken burada zorlar.

## 5. C2'yi Ölçmek

Seviye Sonu Sınavı dış biçimleri birebir taklit eder; biçim telif konusu değil, sorular bizim.

| Kaynak biçim | Alınan parça | C2 sınavında soru |
|---|---|---|
| Cambridge C2 Proficiency, Reading and Use of English | Part 1 çoktan seçmeli cloze, Part 2 açık cloze (açık uçlu), Part 3 sözcük türetme (açık uçlu), Part 4 anahtar sözcükle dönüştürme (açık uçlu), Part 5–7 okuma (çoktan seçmeli, boşluk paragraf, eşleştirme → çoktan seçmeliye indirgenir) | 100 |
| YDS/YÖKDİL | Kelime, dil bilgisi, cloze, cümle tamamlama, çeviri (EN→TR, TR→EN), paragraf, anlam bütünlüğünü bozan cümle, duruma uygun ifade | 60 |

Öneri: Cambridge biçimi omurga, YDS parçaları Türk kullanıcıya tanıdık ve çeviri kolunu tek ölçen biçim.

**Geçme ölçütü (tahmin):** sınav bölümünde ilk denemede **%70**, her alt biçimde en az **%55**; açık uçlu kartlarda kendi kendine değerlendirme olduğu için bu kartlar yüzdeye **yarım ağırlıkla** girer. Cambridge C2 geçer notu ham puanın kabaca %60'ı civarıdır (tahmin); %70 ile güvenli taraftayız. Sınav kartları FSRS'e girmez, tek sefer çözülür; modül istatistiği "sınav: %x" olarak yazılır.

## 6. Toplam Hacim Ve Süre

~28.000 soru, günde 25 yeni kart → **~1.120 gün, üç yıl** (tahmin). Günde 30 ile 2,5 yıl.

Tekrar yükü: FSRS, %90 hedef hatırlamayla kararlı durumda günlük tekrarı yeni kartın kabaca **7–9 katına** çıkarır (tahmin, Anki toplumu gözlemi). 25 yeni → 180–220 tekrar/gün → kart başına 15 sn ile **50–60 dakika**. Taşınmaz.

Kesme sırası:

1. **Tanıtan kartlar tekrar görmez.** `tanitan` etiketli kart ilk doğru cevaptan sonra askıya alınır; motor etiketi okur, şema değişmez. Yük %15 düşer.
2. **Merdiven basamakları emilir.** Aynı kuralın 5. basamağı iki kez doğru çözüldüyse 1–3. basamaklar askıya alınır. Bu motorda bir kural: `tags` içinde `kural:<id>` ve `basamak:<n>`. Yük %25 daha düşer.
3. Hedef hatırlama **%85**; kelime kolunda %80.
4. Hâlâ ağırsa kelime kolunun C2 yarısı "yalnız tanıma, tek geçiş" olur.

Bu dört adımla günlük tekrar 70–90'a, süre 20–25 dakikaya iner (tahmin). Yeni kart 25 + tekrar 25 dakika; ciddi öğrenci için taşınır.

## 7. Üretim Ölçeği

| Yöntem | Kollar | Denetim örneklemi |
|---|---|---|
| **Kurallı üretici** (liste → şablon) | Kelime tanıma, yazım, sayı/tarih, sözcük türetme (ek tablosu), karıştırılan sözcük ve yalancı eşdeğer (sabit liste), tanımlık ve çoğul biçim | %3 insan okuma; kör çözüm %100 |
| **Kurallı seçim + alt ajan cümle** | Edat, phrasal verb, eşdizim, bağımlı edat, zaman/kip biçim soruları | %8 |
| **Alt ajan yazar, kural dosyasına bağlı** | Ayırt ettiren ve karışık dil bilgisi, cümle kalıbı, deyim, bağlaç | %12 |
| **Alt ajan yazar, ikinci ajan gözden geçirir** | Üslup/kayıt, edimbilim, metin dil bilgisi, okuma (parça seçimi kurallı, soru model), sınav kartları | %20; sınav kartları %100 |

Kalite kuralları:

- **Kör çözüm zorunlu, her kolda.** İkinci model şıkları açıklamasız çözer; tek doğruya varamazsa ya da çeldiriciyi de savunabilirse soru düşer. Düşme oranı metriği bölüm başına yazılır; %15 üstü üreticiyi durdurur.
- **Çeldirici açıklaması olmayan şık yayınlanmaz.** `verify` her yanlış şıkta açıklama ister.
- **Kural dosyası önce.** `kaynak/dilbilgisi/<seviye>-<kural>.md` yazılmadan o kuralın sorusu üretilmez; dosya kuralı, karışma kümesini, tr-girişim notunu ve basamak sayısını tutar. Alt ajan yalnız bu dosyayı ve beş örnek soruyu görür.
- **Partiler küçük.** 200 soruluk parti; örneklemde iki hata partiyi tümden geri çevirir.
- **Kullanıcı bildirimi partiye bağlanır.** Bir soru "hatalı" işaretlenirse aynı partinin tamamı yeniden örneklenir.
- **Seviye sapması ölçülür.** Rastgele 100 kartın seviyesi ikinci ajana kör sorulur; iki seviye sapan kart %5'i geçerse etiket omurgası (CEFR-J/Octanove) Türk öğrenciye göre kaydırılır.

İlk somut adım değişmez: İ1 A1 pilotu, ama 300 yerine **500** soru, yedi bölümün hepsinden, merdiven ve askıya alma kuralını da deneyerek. Pilot hem düşme oranını hem günlük süreyi ölçer; 6. maddedeki tahminler burada rakama döner.
