# Danışma 012: Antibiyoterapi Modülü — İlk Plan İçin Görüş

claude-fable-5-1, 10.324 çıktı token, 198 sn. Girdi: [012-fable-fable-antibiyoterapi-modulu-girdi.md](012-fable-fable-antibiyoterapi-modulu-girdi.md). Cevap olduğu gibi:

---

# Danışma 012 — Antibiyoterapi Modülü Görüşü

## 1. Kaynak

Omurga **rehber külliyatı** olmalı, kitap destek. Gerekçe: uzmanı tanımlayan bilgi rehberlerde yaşar (IDSA, EUCAST, Surviving Sepsis), kitap mekanizma ve bağlam verir. "Her soru alıntı taşır" kuralı ikisinde de çalışır; rehber PDF'lerinin metin katmanı var, sayfa var. Sorun kuralda değil, hatta: `rules.yaml` tek `kaynak.yol` taşıyor, külliyat tek `pages.jsonl`. Çok kaynaklı modül için `kaynak` liste olmalı, her kaynağın kendi `pages.jsonl` ve kimliği (`idsa-kap-2019`, `eucast-bp-15`) — plan maddesi.

Sürüm: `source.file` = belge adı + sürüm/yıl + SHA-256 (İngilizce modülündeki kural aynen). Depoya `kaynak/surumler.yaml`: her belge için sürüm, tarih, yerine geçen belge. Yeni sürüm çıkınca o dosyaya bağlı sorular listelenir, alıntı yeni metinde `verify` ile aranır; bulunmayan soru "gözden geçir" etiketi alır. Eskimeyi bulmak için model gerekmez. Kökte kaynak adı geçmeli ("IDSA 2019 TKP rehberine göre…"); rehberler çelişir, soru hangisine bağlı olduğunu söylemelidir.

Türkiye katmanı ayrı bölüm değil, **her bölümde etiket** (`tr:sut`, `tr:direnc`, `tr:ruhsat`) + bir küçük "Türkiye'de Reçete" bölümü (EHU onayı, SUT EK-4/E, ruhsatsız ilaç yolu). Kaynak: SUT metni Resmî Gazete'de — resmî metin, FSEK 31 gereği telif dışı (tahmin, doğrulanmalı). UAMDSS direnç raporları ve KLİMİK/EKMUD rehberleri: lisans doğrulanmalı. KÜB (TİTCK) resmî belge, alıntı için uygun.

Lisans notu: CDC kamu malı; OpenStax Microbiology CC BY 4.0; WHO AWaRe kitabı CC BY-NC-SA 3.0 IGO (tahmin, doğrulanmalı); StatPearls CC BY-NC-ND (tahmin — ND türev soru için sorun, doğrulanmalı); IDSA rehberleri serbest erişimli ama Oxford telifi, metin yeniden kullanımı doğrulanmalı; EUCAST tabloları serbest indirilir, kullanım şartı doğrulanmalı. Mandell, Kucers, Sanford, Hopkins ABX telifli — yalnız kişisel kullanım, anestezi modülü gibi git dışı.

## 2. Kapsam

Eksikler: **tanısal yönetim** (kan kültürü hacmi ve zamanlaması, kontaminasyon–enfeksiyon, kolonizasyon, PCT'nin yeri); **kaynak kontrolü** (apse, kateter, protez — ilaçtan önce gelen karar); **yabancı cisim ve biyofilm** enfeksiyonları; **IV→oral geçiş ve süre kısaltma kanıtı** (7 gün vs 14, uzman sınavının en sık konusu); **yan etki yönetimi** (C. difficile, QT, nefrotoksisite, vankomisin+pip-tazo AKI); **etkileşimler** (rifampisin, CYP, warfarin, QT toplamı); **penisilin alerjisi değerlendirmesi ve de-labeling**. Mikrobiyoloji temelleri (1) içine girmeli.

Fazla: antiparaziter uzman çekirdeği değil, ayrı pakete. Antifungal, antiviral ve TB enfeksiyon uzmanlığının parçası; ad "antimikrobiyal" olmalı. Öneri: v1 antibakteriyel + TB (Türkiye'de ağırlığı var), v2 antifungal + antiviral, antiparaziter sonra.

Uzmanı asistandan ayıran: belirsizlikte karar. Antibiyogramda gizli direnç (indüklenebilir AmpC, ESBL, D-testi, heterorezistans, MIC sürünmesi); **tedavi etmeme** kararı (asemptomatik bakteriüri, kolonizasyon, kontaminant); PK/PD ile doz (uzatılmış infüzyon, AUC hedefli vankomisin, CRRT); sürenin kanıt dayanağı; yerel direnç verisiyle ampirik seçim; ne zaman kaynak kontrolü ilaçtan önce gelir. Modül bunu vaka + gerekçe ve antibiyogram okuma sorularıyla hedefler; ezber sorusu ancak merdivenin ilk basamağında kalır.

## 3. Yapı

Birkaç paket; 4–5 bin soru tek modülde ağır, İngilizce'deki seviye paketleri örnek. Dört paket:

- `antimikrobiyal-temel` — mikrobiyoloji, FK/FD, direnç mekanizmaları, antibiyogram ve EUCAST okuma, ilaç sınıfları.
- `antimikrobiyal-klinik` — etken→ilaç, sendromlar (organ sistemine göre), tanısal yönetim, kaynak kontrolü, süre ve oral geçiş.
- `antimikrobiyal-uzman` — özel konak, çok ilaca direnç, yönetim/profilaksi/TDM/alerji, Türkiye'de reçete, vaka sınavı.
- `antimikrobiyal-ek` — TB, antifungal, antiviral.

Sıra: mekanizma → antibiyogram → sınıf → etken-ilaç → sendrom → özel konak → MDR → yönetim → vaka. Sınıflardan önce direnç mekanizması gelmeli; aksi hâlde sınıf bölümü ezber olur.

## 4. Soru Tasarımı

Türler: **antibiyogram kartı** (tablo bloğunda MIC'ler + kırılma noktaları, "hangisini rapor et / seç"); **ampirik seçim gerekçesi**; **de-eskalasyon** (kültür geldi, ne değişir); **doz ayarı** (CrCl, ağırlık, CRRT); **süre kararı ve kanıtı**; **en iyi sonraki adım** (ilaç mı, kaynak kontrolü mü, bekle mi); **reçetede hatayı bul**; **etkileşim/alerji**; **tedavi etme cevabı "hiçbiri" olan soru**.

Merdiven, kavram başına 8–12: tanıtan (2, mekanizma/tanım) → tanıma (2, antibiyogram deseni) → uygulama (3, vaka seçimi, doz) → ayırt eden (2, ESBL vs AmpC gibi ikiz durum) → çok adımlı vaka (1–2). Çözüm bloğu dersin yerini tutar: tek cümle ilke, tablo, iki örnek, her yanlış şıkka "neden yanlış, hangi hastada doğru olurdu".

Çeldirici kaynakları: aynı sınıftan komşu ilaç; rehberin **eski sürümündeki** öneri (gerçek ve sık hata); asistan refleksleri (geniş spektrum, çift anaerop örtüsü, kültürsüz devam); komşu endikasyonun dozu; "bir şey yapmak" refleksi. Çeldiricinin açıklaması da kaynaklı olmalı.

## 5. Hacim

6–8 bin fazla; hata yüzeyi ve tekrar yükü büyür. Önerim **4.300–4.800** (tahmin): Temel 1.300 (mikro 150, FK/FD 150, direnç 250, antibiyogram 250, sınıflar 500); Klinik 1.500 (etken-ilaç 350, sendromlar 900, tanı/süre/oral geçiş 250); Uzman 1.200 (özel konak 450, MDR 300, yönetim/TDM/alerji 300, Türkiye 150); Ek 600 (TB 250, antifungal 200, antiviral 150); vaka sınavı 150–200. Günde 25 yeni kartla yaklaşık yedi ay; pilot sayıyı düzeltir.

## 6. Doğruluk Ve Güvenlik

Kör çözüm **yetmez**: iç tutarlılığı ölçer, doğruluğu değil; iki model aynı yanlış dozu paylaşabilir. Eklenecekler:

- **Sayısal alıntı kuralı**: doz, süre, kırılma noktası, CrCl eşiği içeren her soruda doğru şıktaki her sayı alıntıda harfi harfine geçmeli; `verify` bunu deterministik denetler (sayı çıkar, karşılaştır). Geçmeyen soru düşer, model çağrılmaz.
- **Tek kaynak kuralı**: soru tek belgeye bağlı, kökte adı var.
- **Doz sınıfı etiketi** (`doz`, `sure`, `etkilesim`) ve bu sınıfta insan örneklemi **%100**; diğerlerinde %5–10.
- **Çapraz denetim**: `doz` etiketli soru KÜB/DailyMed'de ikinci alıntıyla doğrulanır; şemaya ikinci kaynak alanı yoksa etiket (`capraz:kub`) ve ayrı denetim dosyası.
- Kör çözüm düşme eşiği %15 yerine **%10**; `doz` sınıfında iki farklı model.
- Çocuk ve gebelik dozları pilot dışı, ayrı etiket, ayrı onay.
- Modül kapağında uyarı: eğitim aracı, reçete kaynağı değil; her soruda kaynak sürümü görünür.

## 7. En Zayıf Üç Halka

1. **Kaynak eskimesi ve çelişkisi** — sürüm tablosu, yeniden `verify`, kökte kaynak adı, "gözden geçir" kuyruğu.
2. **Modelin makul görünen sayı uydurması** — sayısal alıntı kuralı + `doz` sınıfında %100 insan + çapraz KÜB.
3. **Tek hakem** — sahip tek hekim, kendi hatasını göremez. Pilot için dışarıdan bir enfeksiyon uzmanına 100 soru okutmak; yoksa doz sorularını ikinci kaynak olmadan yayınlamamak.

Dördüncü, lisans: Türkiye kaynaklarının çoğu doğrulanmadı. Dağıtım kararı verilmeden telifli kitap külliyata girebilir (kişisel), lisansı belirsiz belgeden soru üretilmez.

## 8. Dalga Sırası

Pilot: **Antibiyogram ve direnç mekanizmaları** (EUCAST tablosu tek belge, tablo bloğunu ve sayısal kuralı sınar, uzmanlık çekirdeği) + **tek sendrom** (toplum kökenli pnömoni, IDSA/ATS 2019 tek rehber; ya da komplike olmayan İYE). 300 soru: 150 + 150. Ölçülen: kör çözüm düşme, sayısal alıntı geçme oranı, sahibin %100 okumada bulduğu hata oranı, tablo bloğunun telefonda okunurluğu. Hata oranı %2'yi aşarsa hat değişmeden ikinci bölüme geçilmez (eşik tahmin).

Dalgalar: A0 karar kaydı + çok kaynaklı `rules.yaml` + sürüm tablosu → A1 pilot 300 → A2 temel paket → A3 klinik → A4 uzman → A5 ek paket.

## 9. Sahibe Sorular

1. Elindeki kitap ve baskı hangisi (Mandell 9? Sanford hangi yıl?) ve rehber PDF'lerini külliyata indirmeyi kabul ediyor mu?
2. Modül yalnız kendisi için mi, dağıtılacak mı — bu, telifli kitabın yerini belirler.
3. TB, antifungal ve antiviral ilk sürüme mi, ek pakete mi?
4. Çocuk ve gebelik dozları kapsama girsin mi; girerse onayı kim verir?
5. Pilotun 100 sorusunu okuyacak dışarıdan bir enfeksiyon uzmanı var mı?
