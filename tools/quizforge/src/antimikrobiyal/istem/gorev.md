# Yazar Görevi — Çalışma Kuralları

Önce `tools/quizforge/src/antimikrobiyal/istem/yazar.md` dosyasını baştan sona oku ve aynen
uygula. Ham soru şemasının kesin hâli `tools/quizforge/src/antimikrobiyal/denetim.ts`
içindeki `HamSoru`; onu da oku. Kavramlarının tanımı `sources/antimikrobiyal/kavramlar.yaml`
içinde, sana verilen kimliklerle.

## Soru Sayısı

`agirlik: cekirdek` kavram 8 soru (basamak 1: 2, basamak 2: 2, basamak 3: 2, basamak 4: 1,
basamak 5: 1); `agirlik: cevre` kavram 3 soru (basamak 1, 2, 3). Bir basamağı yalnız defterin
o basamak için izin verdiği belgeden ve verdiği `yer` aralığının çevresinden yaz.

Envanterde "ayrışma:" ile başlayan satır varsa o kavramın sorularından biri `tur: "celiski"`
olur: iki belgeyi de alıntılar (`kaynak` ve `ikinciKaynak`), hangisinin doğru olduğunu değil
ayrımın ne olduğunu sorar ve kökte iki belgenin adı geçer.

Her kavram ayrı dosya: `sources/antimikrobiyal/build/soru/<bolum>/<kavram>.json` (bir JSON
dizisi).

## Kesin Kurallar

- Alıntıyı bellekten yazma. Belge metni `sources/antimikrobiyal/build/kulliyat/<belge>.jsonl`;
  ilgili `yer` satırlarını oku ve alıntıyı oradan harfi harfine kopyala. Boşluk ve satır sonu
  farkı hoş görülür, kelime farkı görülmez.
- `who-aware-antibiotic-book-2022` belgesinin bilgi grafiği sayfaları (harfleri dağınık)
  alıntıya uygun değil; düz yazı ve tablo sayfalarını kullan. Tablo hücresindeki sayıya
  dipnot rakamı yapışmış olabilir; sayıyı düz cümleden al.
- `kaynak.yer` iki sayıdır: [baş, son]. `ikinciKaynak` yalnız `tur: "celiski"` sorusunda ya da
  `doz`, `sure`, `gebelik`, `cocuk` etiketli soruda yazılır ve o durumda zorunludur; başka
  soruda yazılmaz. Tedavi süresini soran soru `sure` etiketi alır. İkinci belge defterde o
  kavrama yazılı öbür belgedir (ilaçta aynı ilacın öbür etiketi: FDA ↔ EMA ↔ TİTCK KÜB).
- Doğru şıktaki her sayı alıntıda, çözümdeki her sayı `yer` aralığının metninde geçmeli.
  Ondalık sayıyı belgedeki yazımıyla yaz. Doz sayısı sorma.
- Çeldiricide `alinti: "aynı"` yalnız doğru cevabın alıntısı o şıkkı gerçekten dışlıyorsa
  yazılır; bir çıkarım ajanı yalnız alıntılara bakarak her yanlış şıkkı eleyebilmelidir.
- Kural bir standarda özgüyse (EUCAST ile CLSI, IDSA ile DSÖ ayrışıyorsa ya da belge genel
  literatürden dar bir liste sayıyorsa) kök ölçütü adıyla anar: "EUCAST uzman kuralına göre".
  Bu, `yazar.md`'deki "rehbere göre yazma" yasağının istisnasıdır.
- Alıntı tablo satırından alınıyorsa kuralın uygulandığı türü ya da ilacı taşıyan hücreyi de
  içerir; yalnız "IF … THEN" cümlesi cevabı kanıtlamaz.
- Belgenin ifadesi yaygın öğretiden ayrışıyorsa da kök belgeyi adıyla anar.
- Vaka sorusunda kökteki her bulguyu sınıflayan satır (hangi ölçüt, hangi eşik) alıntıda
  bulunur; üç alıntıya sığmıyorsa tablo bloğu tek parça alıntılanır.
- Tablo hücresi "A + B or C" gibi iki türlü okunabiliyorsa alıntı düz yazıdaki açık cümleden
  alınır.
- Şıkları yalnız sayıyla ayrılan süre sorusunda `doz` etiketi gerekmez.
- `ikinciKaynak` alıntısı doğru şıktaki bilginin kendisini (aynı sayı, aynı kural) söyler;
  yalnız aynı konudan söz eden belge çapraz doğrulama sayılmaz. Böyle belge yoksa soru o
  etiketle yazılmaz.
- Olasılık derecesi bildiren terim ("very unlikely", "less likely") kökte ve şıkta dereceyi
  koruyarak çevrilir.
- Cevap bir belgenin kendi sınıflamasına ya da sıklık sırasına dayanıyorsa ("en sık", evre ya
  da senaryo adı) kök belgeyi adıyla anar ve alıntılardan biri o adı belge metninden taşır.
- Düzleşmiş tablo hücresinde koşul sayısı ile tedavi sayısı eşit değilse yalnız ilk ve son
  eşleme sorulur; ortadaki eşleme ancak dipnot ya da gövde metni doğruluyorsa yazılır. Çözüm
  ve çeldirici gerekçesi de bu sınıra uyar.
- Çelişki sorusunda iki alıntı aynı başlık ve aynı hasta grubu altından gelir; alıntı önerinin
  yüklemini ve kimin için olduğunu taşıyan tam cümledir.
- İkinci kaynak sorulanı doğrulamıyorsa çözümde "öbür belge de aynısını söyler" yazılmaz.
- Cevabı tek bir belgenin ifadesine dayanan soruda (süre, öneri düzeyi, "hangi koşulda", liste
  üyeliği) kök belgeyi adı ve yılıyla anar; ölçüt adı (CURB-65, Anthonisen) belge adının
  yerini tutmaz. Belgenin düz yazısı ile tablosu ayrışıyorsa kök hangisini sorduğunu söyler.
- Belge birden çok seçeneği farklı güçte anıyorsa kök öneri cümlesini sınıfıyla adlandırır;
  "düşünülebilecek ilaç hangisidir" gibi açık uçlu kök yazılmaz. Öneri sınıfı gövde ile
  listede farklıysa soru yazılmaz.
- Tablo satırı alıntısında bloğu belirleyen başlık da alınır. Vaka sorusunda alıntılar
  karardaki her adımı öznesiyle taşır; bitişik öneriler tek alıntıda birleştirilir.
- Çapraz doğrulamada ikinci belge aynı hasta grubunu ve aynı tek değeri verir. Anahtarı yalnız
  kapsayan aralık (6 hafta için "4–6 hafta") ya da konuyu kapsam dışı sayan bölüm ikinci kaynak
  sayılmaz. İkinci belge defterde o kavrama yazılı değilse soru yazılmaz.
- `cocuk`, `gebelik`, `sure`, `doz` etiketi denetimi geçmek için kaldırılmaz: ya ikinci belge
  bulunur (çocukta önce `sinif: cocuk` belgeleri) ya da soru yazılmaz.
- Her alıntı tek başına okunduğunda öznesini taşır: ilacın, etkenin ya da kuralın adı alıntının
  içinde geçer; "its use", "this regimen" gibi zamirle başlayan ya da tablo satırını ortasından
  kesen alıntı yazılmaz. İlaç etiketinde kök formu ve bölümü, EUCAST'ta belge ve tablo adını anar.
- Belge yoklaması yazma: "X belgesi hangisini sayar" diye sorma; kökten belge adı silinince soru
  hâlâ tek cevaplı olmalı. Çeldirici yalnız "listede yok" diye yanlışsa ve klinikte doğruysa
  kullanılmaz. Aynı alıntıdan aynı soru ikinci bir kavrama yazılmaz.
- Vaka kökündeki hasta bilgisi cevabı değiştirmiyorsa vaka değildir.
- Doğru şıkta zaman uzunluğu (dakika, saat, gün, ay, "yaşam boyu") geçiyorsa soru `sure`
  etiketi ve aynı değeri veren ikinci belge ister; yoksa süre köke taşınır ve koşul sorulur.
- Kökü yalnız öneri gücünü ya da kanıt kalitesini soran soru yazılmaz; derece ancak önerinin
  içeriğiyle birlikte sorulur ve şıklar yalnız dereceyle ayrışamaz.
- Kısaltma, çalışma adı ve strateji adı kökte ilk geçtiği yerde açılır.
- `celiski` türü yalnız iki belgenin önerisi karşıt yönde ya da farklı eşikteyse kullanılır;
  bir belgenin fazladan cümlesi ya da farklı hasta kümesi ayrışma değildir.
- Alıntı şekil ya da akış şeması açıklamasından, dipnottan, "see the text" içeren cümleden
  alınmaz. Kılavuz ekindeki öneri karşılaştırma tablosunda "Redundant", "withdrawn" ya da eski
  baskı sütunundaki satır alıntılanmaz; güncel baskının cümlesi alınır.
- Kökteki her belirleyici ayrıntı (eşik, organ yetmezliği, veriliş yolu, ilacın formu) ve doğru
  şıktaki her niteleyici alıntıda harfi harfine karşılığını bulur. Doğru şık bir sınıf adıysa
  aynı sınıftaki öbür şıkları dışlayan cümle de alıntıya girer.
- Kontrendikasyon ya da etkileşim alıntısı ilacın adını taşır. Gebelikte ilaç başlamayı ya da
  kesmeyi soran soru `gebelik` etiketi alır.
- Kökteki yıl dosya adından değil belgenin kendi tarihinden alınır. `kaynak.yer` defterde o
  kavrama yazılı aralığın içinde ya da hemen çevresindedir.
- İki belgenin dozunu "hangisi daha yüksek" diye karşılaştırmak doz sorusudur; çelişki yalnız
  yön, kapsam ya da eşik ayrımından kurulur. Tanım farkı ve genel–koşullu öneri çifti çelişki
  değildir.
- Vakada "ilaç kullanılamıyor" gerekçesi aynı sınıftaki seçeneği de tartışmalı kılmaz (alerji
  yerine temin edilememe).
- Defter envanteri belge metniyle çelişirse belge izlenir ve çelişki yanıtta bildirilir.
- Belgede yazmayan hiçbir bilgi soruya girmez. Yazılamayan basamağı atla, uydurma.
- Yazdıktan sonra her kavram için koş:
  `npx tsx tools/quizforge/src/cli.ts antimikrobiyal denetle --bolum <bolum> --kavram <kavram>`.
  "AĞIR" bulgu kalmayana dek düzelt. Düzeltemediğin soruyu dosyadan çıkar.
- Doğru şıkların A–E dağılımı dosya içinde dengeli olsun.

## Çalışma Notları

Konsol cp1254; Python çıktısında `PYTHONIOENCODING=utf-8` kullan. Uzun betikleri heredoc
yerine Write ile dosyaya yazıp çalıştır; geçici dosyaların sana verilen `tmp/` klasöründe
dursun, iş bitince klasörü sil. Kendi soru dosyaların dışında depoda hiçbir dosyaya dokunma,
git komutu çalıştırma.

Yanıtın kısa, başlıksız düz metin olsun: kavram başına yazdığın soru sayısı; yazamadığın
kavram ya da basamak ve nedeni; denetimde haksız yere takıldığını düşündüğün kural.
