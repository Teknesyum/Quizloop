# Danışma 012 girdi: Antibiyoterapi Modülü — İlk Plan İçin Görüş

Ajana giden metin:

---

[[danisma:012]]

# Antibiyoterapi Modülü — İlk Plan İçin Görüş

## Sahibin Cümlesi (Aynen)

"şimdi bir modül oluşturmanı istiyorum antibiyoterapiyi ileri seviyede enfeksiyon uzmanı seviyesinde öğrenmek için amaçlı bir modül yapıcaz quizloopa çok kapsamlı bir çalışma istiyorum testimizi bitiren uzman seviyesine kadar çıkmış olacak senin önerilerini alalım şuan sadece plan yapıcaz fable a da danış kaynak neresi olmalı vb vb"

## Olgular

Depo kökü: `C:\Users\Administrator\Desktop\Projeler\Quizloop`. İstersen oku:
`docs/PLAN.md` bölüm 2 (veri modeli), bölüm 4 (üretim hattı), bölüm 13 (İngilizce modülü planı —
soruyla öğretme, merdiven, kör çözüm); `docs/kararlar/0004-modul-uretim-kurallari.md`.

- Quizloop aralıklı tekrar yapan bir soru motorudur. Modül salt okunur JSON'dur; soru kaydı:
  kök, dört şık, doğru şık, her yanlış şıkka ayrı açıklama, çözüm blokları (metin, tablo, görsel,
  formül, ipucu), `source {file, pages, quote, chapter}`, zorluk, etiketler.
- Kural: her soru kaynağını taşır (dosya, sayfa, alıntı). `verify` adımı model çağırmaz, alıntıyı
  külliyatta harfi harfine arar.
- Var olan tıp modülü: `lange-anestezi-7` — tek telifli kitaptan (sahibin elindeki PDF), 322 birim,
  59 bölüm. PDF ve modül git'e girmez, kişisel kullanımdır. Üretim: `quizforge brief` birim
  istemini yazar → sonnet alt ajanı JSON üretir → `quizforge ingest` alıntıyı doğrular.
- İngilizce modülünde (bölüm 13) başka bir yol kuruldu: açık lisanslı veri kümeleri + depoda
  yazılmış kural dosyaları, "merdiven" (kural başına 10–14 soru), kör çözüm (ikinci ajan şıkları
  açıklamasız çözer, tek doğruya varamazsa soru düşer), parti başına insan örneklemi.
- Ders anlatımı yok; öğretim sorunun kendisi ve çözüm bloğuyla yapılır.
- Sahibin tıp geçmişi var (anestezi modülünü kendisi için yaptırdı); hedef kitle Türkiye'de hekim.
  Modül dili Türkçe.
- Sahibin elinde hangi enfeksiyon kitabının olduğu henüz bilinmiyor; modülün dağıtılıp
  dağıtılmayacağı da sorulmadı.

## Opus'un Ön Önerisi (Eleştir, Değiştir)

Kapsam iskeleti: (1) temel — FK/FD, direnç mekanizmaları, antibiyogram ve EUCAST okuma;
(2) ilaç sınıfları tek tek; (3) etken → ilaç eşlemesi; (4) sendromlar, organ sistemine göre;
(5) özel konak — nötropeni, nakil, gebelik, böbrek/karaciğer yetmezliği, yoğun bakım, çocuk;
(6) çok ilaca dirençli etkenler; (7) antifungal, antiviral, antimikobakteriyel, antiparaziter
(kapsama girip girmeyeceği açık); (8) antimikrobiyal yönetim, profilaksi, TDM, alerji, OPAT;
(9) vaka temelli son sınav. Kaba hacim tahmini 6.000–8.000 soru.

Kaynak adayları: Mandell-Douglas-Bennett, Kucers, Sanford, Johns Hopkins ABX (telifli);
IDSA, ESCMID, EUCAST kırılma noktaları ve uzman kuralları, WHO AWaRe kitabı, CDC, Surviving
Sepsis, KLİMİK / EKMUD rehberleri, Sağlık Bakanlığı rehberleri, SUT EK-4/E (EHU onayı kuralları),
ilaç prospektüsleri (KÜB, DailyMed), StatPearls, OpenStax Microbiology.

## Sorular

1. **Kaynak.** Uzman düzeyi için omurga ne olmalı: tek büyük kitap mı, rehber külliyatı mı,
   ikisinin karışımı mı? "Her soru alıntı taşır" kuralı altında hangisi çalışır? Rehberler
   güncellenir; soru hangi sürüme bağlandığını nasıl taşımalı, eskiyen soru nasıl bulunmalı?
   Türkiye'ye özgü katman (SUT, ulusal direnç verisi, ruhsatlı ilaçlar) nereye oturur?
2. **Kapsam.** Yukarıdaki iskelette eksik ya da fazla ne var? "Antibiyoterapi" sözü antifungal,
   antiviral, tüberküloz, parazit ilaçlarını kapsamalı mı? Enfeksiyon uzmanını asistandan ayıran
   bilgi hangisi — modül onu nasıl hedefler?
3. **Yapı.** Tek modül mü, birkaç paket mi (temel / ilaç / sendrom / uzman)? Bölüm sırası ne
   olmalı ki sıfırdan başlayan bir hekim uzman düzeyine çıksın?
4. **Soru tasarımı.** Uzman düzeyini ezber sorusundan ayıran soru türleri neler (vaka, antibiyogram
   yorumu, doz ayarı, de-eskalasyon, ilaç seçimi gerekçesi)? Merdiven burada nasıl kurulur?
   Çeldirici nereden gelir?
5. **Hacim.** Kaç soru gerçekçi ve yeterli? Bölüm başına kaba dağılım.
6. **Doğruluk ve güvenlik.** Doz, süre, etkileşim gibi hatası hastaya zarar verebilecek bilgide
   üretim hattına hangi denetimler eklenmeli? Kör çözüm yeter mi?
7. **En zayıf üç halka** ve her birinin önlemi.
8. **Dalga sırası.** Pilot hangi bölümle, kaç soruyla başlamalı?
9. Sahibe sorulması gereken kararlar (en çok beş, her biri tek cümle).

Yanıt Türkçe, en çok 1.400 kelime. Emin olmadığını "tahmin" diye işaretle; bilmediğin lisansı
uydurma, "doğrulanmalı" yaz.
