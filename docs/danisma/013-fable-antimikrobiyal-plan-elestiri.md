# Danışma 013: Antimikrobiyal Modül — Planın Eleştirisi

claude-fable-5-1, 27.515 çıktı token, 468 sn. Girdi: [013-fable-antimikrobiyal-plan-elestiri-girdi.md](013-fable-antimikrobiyal-plan-elestiri-girdi.md). Cevap olduğu gibi:

---

# Danışma 013 — Antimikrobiyal Plan Eleştirisi

Not: girdi "34 bölüm" diyor; PLAN.md §14 ve 0022 "39 bölüm" (vaka sınavıyla 40). Doğrusu 39.

## 1. Kapsam

**Eksik.** Envanter 10'un dört öbeği planda yok: (a) **8. yardımcı tedavi** — menenjit, PCP, ağır TKP'de steroid, IVIG, antitoksin (10 §C 147–149); uzman sınavının klasik konusu. (b) **9.1 tanısal yönetim** — kan kültürü hacmi ve zamanı, kontrol kültürü, kontaminasyon, hızlı tanı paneli (10 §C 193); planda yalnız Yönetim bölümünde bir kelime, 012 §2 bunu Paket 1'e istemişti. (c) **desensitizasyon ve de-labeling** (10 §C 30): Toksisite'de "çapraz tepkime" var, test dozu yok. (d) EUCAST antifungal duyarlılık (10 §C 126), lefamulin, sinerji testi, ısırık, HBV reaktivasyon profilaksisi.
**Düzeltme.** Paket 1'e "Tanı Ve Kültür Yorumu" (150; kolonizasyon/kontaminant buraya taşınır); Toksisite'ye desensitizasyon; Profilaksi'ye HBV reaktivasyonu ve ısırık; Antifungal'e AFST; Strateji'ye yardımcı steroid.

**Çakışan.** Böbrek-karaciğer-diyaliz-obezite hem FK/FD (Paket 1) hem "Böbrek, Karaciğer, Yoğun Bakım…" (Paket 4) satırında; karbapenemaz Direnç, Sefalosporinler, Etken–İlaç ve ÇİD'de — dört yer. Defter tekil değilse aynı soru dört kez yazılır.
**Düzeltme.** Kavram sahipliği: her kavramın tek ev bölümü, başka bölüm yalnız `basamak:5` vakayla dokunur; `verify` aynı `kavram:` kimliğini iki bölümde görürse düşürür.

**Fazla.** Antiretroviral 170 ve antiparaziter 120'yi sahibi istemedi (0022 "Ajanın Yorumu"); ARV yılda değişen ayrı uzmanlık, fırsatçı enfeksiyonlar zaten Konak'ta.
**Düzeltme.** ARV 170→80 (etkileşim, PEP/PrEP, gebelik), antiparaziter 120→70 (Türkiye: ithal sıtma, kist hidatik, toksoplazma, leishmania). Kazanılan 140 soru eksiklere gider.

## 2. Hacim

**Dağılım.** Şişkin: Toksisite 350 — her sınıf Paket 2'de toksisite basamağını yine taşır; Türkiye'de Reçete 100 — resmî metni doğrulanamayan, sık değişen SUT'a (10 §E) 100 soru çok. Az: Tedavi Stratejisi 250 — planın kendi "uzman tanımı" (süre, daraltma, kaynak kontrolü, başarısızlık) burada yaşıyor; Profilaksi 120.
**Düzeltme.** Toksisite 220, SUT 50, Strateji 350, Profilaksi 160.

**8–12 düz kural.** Fusidik asit, metenamin, kloramfenikol gibi çevre kavramlar 8 soruyla ezbere döner (PLAN §Soru Tasarımı).
**Düzeltme.** İki ağırlık: çekirdek 8–12, çevre 3–5 (tanıtan 1, tanıma 1, uygulama 1–2, ayırt 1); ağırlık defterde yazılır, toplam defterden çıkar. Tahmin: 211 satır → 800 kavram tutarlı; yarısı çevre olursa toplam 6.500–7.500. "En kapsamlı" kavram sayısıyla korunur, soru sayısıyla değil.

**Sayılmamış yük.** `doz`+`gebelik`+`cocuk` %100 okuma (Paket 2'nin özel durum basamakları dahil ≈1.000) + %5 (≈350) ≈ 1.350 soru, 2 dk/soru ile 45 saat; günlük 25 yeni + 150–250 tekrar ≈ 1–1,5 saat (tahmin). Taşınır ama plana yazılmalı; pilot ölçer.

## 3. Doz kuralı

**Okuma.** Plan okuması savunulur. Alternatif: cümle 4. soruya ("çocuk ve gebelik dozları girsin mi") cevaptır; "dozaj çok sormanı istemiyorum" yalnız çocuk/gebelik dozuna da işaret edebilir. İki okuma aynı tasarımı verir, yalnız %5 tavanı erişkin ilke soruları için gereksiz sıkı olabilir.
**Düzeltme.** `doz` tanımı daralt: doğru şık bir sayı ise ya da şıklar yalnız sayıyla ayrılıyorsa `doz`; "ayar gerekir mi", "yükleme gerekir mi", "uzatılmış infüzyon mu" `doz` değildir. Çocuk/gebelik mg/kg hiç yazılmaz.

**Eksik kalan yer.** KLİMİK uygulamalı sınavında "antibiyotik seçimi ve doz ayarlaması" istasyonu var (10 §B.3). Uzman böbrek ayarını ve AUC hedefini sayıyla bilir; modül bu refleksi kurmaz. Sahibin kararı; 0022'ye "doz refleksi bilinçli dışarıda" cümlesi eklensin.

## 4. Kitapsız omurga

**Taşır mı.** Direnç ve antibiyogram yarısı evet: EUCAST Expert Rules, beklenen fenotipler, saptama kılavuzu, CARD ARO (CC BY) açık ve uzman düzeyi (09 satır 7–9; 11 §1 satır 4). FK/FD ve sınıf derinliği hayır: StatPearls asistan yazımı, kalite değişken, captcha'lı (09 satır 30); etiket ruhsatlı kullanımı anlatır, uzman kullanımını (MSSA bakteriyemide sefazolin, dalbavansinle kemik, ertapenem OPAT) anlatmaz.
**Bulunamayacak.** Böbrek/karaciğer doz tablosu (11 §1 son not), etkileşim derinliği (Liverpool kapalı), yenidoğan rejimi (09 §3 son madde).
**Düzeltme.** (a) StatPearls yalnız `basamak:1–2`; uygulama ve ayırt eden basamakları rehber, etiket ya da hakemli derleme ister. (b) Yeni sınıf "Açık derleme": PMC OA CC BY alt kümesi (JAC-AMR, OFID, Antibiotics), sınıf başına 2–3 derleme; `quizforge indir` OAI ile çeker (11 §3 satır 23–24). (c) **WHO AWaRe Antibiotic Book 2022 tabloda yok**; iki rapor da en güçlü açık kaynak dedi (09 satır 11; 11 §3 satır 6): 30+ sendrom, erişkin ve çocuk, doz ve süre; kişisel modülde NC-SA engel değil. Sendrom ve Çocuk satırlarına ekle; IDSA'dan bağımsız olduğu için katman 5'te çapraz kaynak olur. (d) EMA SmPC (atıfla serbest, 09 satır 34): KÜB çoğu zaman SmPC çevirisidir, KÜB toplu indirme doğrulanamadı (10 §D). (e) Paket 2'nin "yeri" sütunu Paket 3–4 rehberlerine muhtaç; defter Paket 2 kavramını o belgelere de bağlasın.

## 5. Kaynak haritası

- **Eksik satır:** Zoonozlar (120 soru) hiçbir satıra bağlı değil; "defterde yoksa üretilmez" kuralıyla bölüm boş kalır. Ekle: Sağlık Bakanlığı zoonoz rehberleri (bruselloz, tularemi, şarbon — var sanıyorum, tahmin), CDC Q ateşi ve şarbon (kamu malı).
- **Eksik:** tanısal yönetim için IDSA 2024 laboratuvar kullanım rehberi (11 §3 satır 14); Yönetim için CDC Core Elements ve UKHSA Start Smart (11 §1 satır 17; 09 satır 23); Antifungal için EUCAST AFST ve WHO kriptokok 2022.
- **Eskimiş:** IDSA MRSA 2011, menenjit 2004, kateter 2009, karın içi 2010, SSTI 2014, kandidiyaz/aspergilloz 2016, AHA 2015 (09 satır 23 uyarıyor). **Yenisi çıkmış:** SSC 2021→2026 (09 satır 42; plan "sepsis rehberi" demiş, sürüm yazılsın), üriner 2011→cUTI 2025 (09 satır 23), EUCAST doğal direnç tablosu → "Expected Resistant Phenotypes" (tahmin), ECMM kandida 2025, EASL HBV 2025, nötropenik ateş güncellemesi (üçü tahmin).
  **Düzeltme.** `surumler.yaml`'a `yil`; 8 yaşı aşan rehberde kök "X 20YY'ye göre" zorunlu, bölüm kapağında not.
- **ESC 2023 endokardit:** metin yazılım ve yapay zekâ işlemesine açıkça kapalı (09 satır 48). Kişisel kullanım, metni modele vermeyi aklamaz. Ya AHA + sahibin okuması, ya 0022'de bilinçli risk — sahibin kararı.
- **EUCAST XLSX** karmaşık ve dipnotlu (11 §1 satır 2); AMR R paketinin `clinical_breakpoints` CSV'si aynı veriyi temiz taşır (satır 1), dağıtılmayan modülde GPL sorun değil. Antibiyogram kartı buradan üretilip PDF'le örneklem doğrulansın.
- **DailyMed** yerine Drugs@FDA (09 satır 33: DailyMed firma gönderimi, FDA doğrulaması yok).
- Mikobakteri, Virüs, Parazit, Konak satırları: sorun yok.

## 6. Dış hakem

**Kapatmadığı.** Katmanlar kökü ve doğru şıkkı denetler; **çözüm bloğunu** — dersin kendisi, çeldirici açıklamaları — hiçbir katman okumaz, katman 2 yalnız sayıyı. 012 §4 "çeldiricinin açıklaması da kaynaklı" demişti, plan düşürmüş. Kanıt: 11 §5 A4 — model yanlış şık açıklamalarını sıkça atlıyor, şık başına hata ölçen çalışma yok.
**Düzeltme.** Şemaya `celdirici_kaynak` (her yanlış şıkka alıntı ya da "aynı alıntı"); katman 4 her şık için "alıntı bu şıkkı dışlıyor mu" sorar; %5 örneklem çözümü de okur.

**Katman 4 kurulumu.** İşe yarar, üç koşulla: ajan yalnız alıntı + kök + şıklar görür, çözümü ve belge adını görmez; üç çıktı — çıkıyor / çıkmıyor / **alıntı yetersiz** (modelin bilgisiyle dolmuş soru, düşer); katman 3'ten farklı model ailesi (ortak kör nokta, tahmin). Tek alıntı ikiz-durum sorusuna yetmez: `kaynak.alintilar[]` 1–3 alıntı, aynı belge.

**Ucuz ek katman.** (1) **Çelişki taraması:** aynı `kavram:` + `sure`/`etkilesim` etiketli soruların doğru cevapları karşılaştırılır, birbirini yalanlayan çift kuyruğa; süzme kurallı, karşılaştırma kavram başına tek çağrı. (2) **Defter okuması:** sahibi paket öncesi 800 satırlık defteri okur; kapsam hatası en ucuz orada yakalanır. (3) Sahibin yanlış cevapladığı ama işaretlemediği soruların %20'si ikinci belgeyle yeniden doğrulanır.

## 7. Merdiven ve çok kaynak

**Sorun.** Kural uyumlu ama defter değil: PLAN "envanter satırı → kavram → kaynak belge" tekil yazıyor; basamaklar farklı belgelerden beslenmeli (tanıtan etiket, tanıma EUCAST, uygulama IDSA). "İki rehber nerede ayrılır" türü iki belge ister, "tek belge" kuralıyla çelişir.
**Düzeltme.** `kavramlar.yaml`: `belgeler: [{id, basamaklar}]`; `tur:celiski` için iki belgeli istisna, `verify` her alıntıyı kendi belgesinde arar.

## 8. Dalga ve pilot

**Pilot ayakları doğru** (EUCAST tablo bloğu ve kurallı üretim; TKP tek rehber). Sınamadığı: HTML kaynak hattı, etiket ayrıştırma, katman 5 (TKP'de doz az), çok belgeli merdiven.
**Düzeltme.** TKP 150→100, Florokinolonlar 50 (FDA etiketi + KÜB). A0 çok yüklü: indir+sürüm (A0a), hat+verify (A0b). Defter yalnız ilk iki bölüm için A0'da, sonrası yazılmamış: her paket dalgası "defter + sahibin okuması" ile başlasın. A8 yıllık değil olay güdümlü: EUCAST her 1 Ocak, rehber çıkınca. Sıra A2–A7 doğru; sahibi "tbc"yi ilk saydıysa Tüberküloz bölümü A4 sonrasına öne alınabilir (seçim).

## 9. En zayıf üç halka

1. **Kavram sahipliği yok** → aynı konu dört bölümde, 8.100'ün bir kısmı tekrar. Önlem: tek ev bölümü, `verify` çift kavramı düşürür, defter paket öncesi okunur.
2. **Çözüm bloğu denetimsiz** → ders olan metin hatalı kalır. Önlem: çeldirici alıntısı, katman 4 şık başına, örneklem çözümü okur.
3. **Eski rehber ve lisans** → 2004–2016 belgeler "güncel" sanılır; ESC metni modele verilemez. Önlem: `yil` alanı ve kök zorunluluğu, WHO AWaRe 2022 ve IDSA AMR 2026 öncelikli çapraz kaynak, ESC için sahibin açık kararı.
