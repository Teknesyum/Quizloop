# 11 — Antibiyoterapi: Açık Depolar, Soru Kümeleri Ve Kanıt

Tarih: 2026-10-05. Beş alt ajanın (sonnet, web araması) raporu, değiştirilmeden art arda.
"Doğrulanamadı" ve "arama özeti" işaretleri ajanlarındır.

---

## Bölüm 1 — Antimikrobiyal Veri Depoları

Aşağıdaki tablo 25 satır içeriyor. "Birincil" işareti, sayfayı WebFetch ile açıp okuduğum anlamına geliyor. Açılamayan sayfalar "doğrulanamadı", yalnızca arama özetinden gelenler "arama özeti" diye işaretli. Tüm bağlantılar gerçekten açtığım ya da arama sonucunda gördüğüm sayfalardan alındı.

| # | Ad | Bağlantı | Lisans | İçerik ve büyüklük | Bizim için kullanımı | Tuzak |
|---|---|---|---|---|---|---|
| 1 | AMR R paketi (msberends) | https://github.com/msberends/AMR | Birincil: GPL-2 (DESCRIPTION "GPL-2 \| file LICENSE"; LICENSE metninde veriye özel ek şart yok). Siteye göre tüm veri setleri "open source". | ~620 antimikrobiyal (site tablosunda 625), ~97 bin takson, CLSI ve EUCAST 2011-2026 kırılma noktaları (`clinical_breakpoints`, 60.173 satır, 15 sütun; sayfa eski sürümden olabilir), `intrinsic_resistant`, `dosage` (EUCAST dozları) | Kurallı soru üretimi (doğal direnç, MIC'ten S/I/R yorumu), çeldirici kaynağı (ilaç sınıfı ve ATC) | GPL-2 bulaşıcıdır. Veri GPL'li paketin içinde olduğundan alt telifi (CLSI, EUCAST, WHOCC) ortadan kaldırmaz. Belgeye göre CLSI CEO'su ve EUCAST başkanı paketin kamusal kullanımını onaylamış (Haziran 2023). Bu yazılı bir lisans değil, sadece beyan. Projemiz AGPL-3.0-or-later, GPL-2 "only" ise uyumsuz olabilir. Hukuki doğrulama gerekir. |
| 2 | EUCAST kırılma noktası tabloları (v16.1, 24 Haz-31 Ara 2026) | https://www.eucast.org/clinical_breakpoints | Birincil: "© EUCAST 2026. All rights reserved". Ana sayfa alt bilgisi: telif EUCAST'ta, kaynak gösterilirse ve yeniden satılmazsa serbestçe yeniden kullanılabilir. Aynı ana sayfada, ikincil yayınlarda ECDC sözleşmesi beyanı şart. | PDF ve XLSX (makine okur olan XLSX, ama biçimi karmaşık ve dipnotlu). Ayrı doz belgesi v16.0. | Kurallı soru üretimi (kırılma noktası ve doz sorusu), kalibrasyon. Yönerge olarak en temiz kaynak. | "All rights reserved" ile "serbestçe yeniden kullanım" birlikte duruyor. Bu CC lisansı değil. Beyan metnini harfiyen eklemek gerekir. Kırılma noktaları yılda en az bir kez değişir, soru sürümü ve tarihi taşımalı. |
| 3 | CLSI M100 (36. baskı, 26 Oca 2026) | https://clsi.org/shop/standards/m100/ | Birincil: "© 2026 CLSI. All rights reserved." Telifli, ücretli. Üyelere ücretsiz. Liste fiyatı sayfada yok. | 436 sayfa, PDF veya basılı | Yalnızca fikir. Soru sürümü ve kaynak göstermek için kullanılabilir, tablo kopyalanamaz. | Kırılma noktası tablosunu çoğaltmak telif ihlali. Yeniden kullanım izni aramadım, bu konuda doğrulanamadı. AMR paketindeki CLSI verisi (satır 1) bu yüzden riskli. Risk gideren yol: CLSI'a yazılı izin sormak. |
| 4 | CARD (McMaster) | https://card.mcmaster.ca/download | Birincil: ARO ontolojisi CC BY 4.0. CARD verisi ve modelleri akademik, kâr amacı gütmeyen, değiştirilmemiş kullanım için ücretsiz. Ticari kullanım yazılı izin ve ücret gerektiriyor (about sayfası). | Ontoloji OBO/OWL/TSV/JSON, CARD verisi JSON/TAB/FASTA (v4.0.2), prevalans verisi 413 patojen | Direnç mekanizması ve gen sorularında kurallı üretim (yalnızca CC BY ARO kısmı). | Lisansı iki parçalı: ARO serbest, CARD verisi kısıtlı. Bir modül ticari olabilirse CARD verisi (ARO dışı) alınmamalı. |
| 5 | ResFinder / CGE | https://github.com/genomicepidemiology/resfinder | Birincil: yazılım Apache-2.0. Veritabanı (resfinder_db) lisansı doğrulanamadı: Bitbucket sayfası boş döndü, GitHub resfinder_db 404. | Edinilmiş direnç genleri, PointFinder (kromozomal mutasyonlar), DisinFinder; genotipten fenotip tahmin tabloları | Yalnız fikir (gen-ilaç sınıfı eşlemesi). | Lisans belirsizken veri çekilmemeli. Atıf: Bortolaia 2020. |
| 6 | WHOCC ATC/DDD indeksi | https://atcddd.fhi.no/copyright_disclaimer/ | Birincil: "Copying and distribution for commercial purposes is not allowed." Alıntıda WHOCC'ye atıf şart. "Changing or manipulating the material is not allowed." Veritabanı kullanımı için ayrı bir hüküm yok. Ücretli Excel (200 EUR) ve API: arama özeti. | ~5.600 ATC5 maddesi (2026), DDD'ler | Çeldirici kaynağı (aynı sınıftan ilaçlar), kalibrasyon. ATC kodu, bir olgu değil telifli listenin parçası olduğundan dikkatli kullanılmalı. | "Değiştirme yasağı" ile soru üretimi ve çeldirici türetme çelişebilir. Ticari dağıtım yasak. Özet: kodun kendisini alıntı tutarak kullan, listeyi paketleme. |
| 7 | WHO AWaRe sınıflaması 2025 | https://www.who.int/publications/i/item/B09489 | Birincil: CC BY-NC-SA 3.0 IGO | 5 Eylül 2025 belgesi, Access/Watch/Reserve sınıflaması, 2 yılda bir güncellenir. İlaç sayısı sayfada yok, PDF'i açmadım. | Kurallı soru üretimi ("Hangisi Reserve?"), kalibrasyon | NC (ticari değil) ve SA (aynı lisansla paylaş). Türev eser olan soru bankası da CC BY-NC-SA olmak zorunda olabilir ve AGPL ile çakışabilir. |
| 8 | WHO AWaRe Antibiotic Book | https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10042089/ | Arama özeti: CC BY-NC-SA 3.0 IGO (birincil WHO sayfasını açmadım). | 2022 baskısı, 34-35 yaygın enfeksiyon için ampirik tedavi önerisi. Sayı kaynaklarda değişiyor. | Kurallı soru üretimi (ampirik seçim), yalnız fikir | Yalnız bir makale sayfası, kitabın WHO sayfası doğrulanamadı. Birincil sayfadan teyit gerek. |
| 9 | DrugBank | https://go.drugbank.com/releases/latest | Birincil: Open Data alt kümesi (Vocabulary CSV, Structures SDF) CC0, ticari dahil. Diğer veri setleri CC BY-NC 4.0. Akademik indirmeler şu an duraklatılmış. Kullanım şartları sayfası 403 verdi. | Vocabulary (isimler, kimlikler), yapılar | Çeldirici kaynağı (isim eşanlamları, ID eşleme) yalnızca Open Data kısmıyla | Etkileşim, farmakoloji ve endikasyon alanları Open Data'da yok. Asıl işe yarayan kısım ücretli. Eski CC BY-NC bilgisi yalnızca geri kalan veri için geçerli. |
| 10 | RxNorm | https://www.nlm.nih.gov/research/umls/rxnorm/docs/termsofservice.html | Birincil: NLM'nin kendi ad ve kodları (RXCUI) kamu malı. Tam sürüm indirme için ücretsiz UMLS lisansı şart. Üçüncü taraf kaynakların ayrı kısıtları var. API sayfası (lhncbc) 403 verdi, API lisansı doğrulanamadı. | ABD ilaç adı normalizasyonu, ilaç-bileşen-doz formu bağlantıları | Çeldirici kaynağı (ilaç adı varyantları), ilaç adı eşleme | Tam dosya UMLS kabulü ister. Üçüncü taraf kısıtı pakete geçer. |
| 11 | openFDA (drug label) | https://open.fda.gov/terms/ | Birincil: çoğu veri CC0 1.0. Üçüncü taraf telifli çalışmalar uyarılı olabilir. İstek sınırı var. | SPL etiketlerinden; Haziran 2009 sonrası, haftalık güncellenir. Endikasyon, advers reaksiyon vb. serbest metin bölümleri. | Çeldirici (advers etki, endikasyon metni), kalibrasyon | Alanlar ürüne göre çok değişken. Serbest metin, yapılandırılmış değil. ABD etiketi, Türk uygulamasıyla birebir uyuşmayabilir. |
| 12 | DailyMed | https://dailymed.nlm.nih.gov/dailymed/app-support-web-services.cfm | Birincil: web servisi sayfasında lisans ifadesi yok, doğrulanamadı. Hakkında sayfasında 159.390 etiket yazıyor. Tam liste olmadığı uyarısı var. | REST (XML/JSON), ZIP ve PDF olarak SPL | Kurallı soru (etiket dozu, kontrendikasyon), çeldirici | Lisansı belirtilmemiş. ABD devlet verisi olduğu bilinse de sayfadan doğrulanamadı. Tam liste değil. |
| 13 | DDInter 2.0 | https://ddinter2.scbdd.com/terms/ | Birincil: CC BY-NC-SA 4.0 | 302.516 ilaç-ilaç etkileşimi, 2.290 onaylı ilaç. İndirme biçimi doğrulanamadı. | Kurallı soru üretimi (etkileşim ve risk düzeyi) | NC + SA. Ticari kullanım ayrı izin ister. İndirme seçeneği belirsiz. |
| 14 | Liverpool HIV/Hep/COVID etkileşimleri | https://www.hiv-druginteractions.org/terms | Birincil: içerik Liverpool Üniversitesi'nin. Yalnızca kişisel, ticari olmayan erişim. Çoğaltma ve türev eser yazılı izin ister. | Web sitesi, indirilebilir tablo yok | Yalnız fikir | Kopyalanamaz. API ya da toplu veri için izin gerekir (sayfada yok). |
| 15 | WHO Bacterial Priority Pathogens List 2024 | https://www.who.int/publications/i/item/9789240093461 | Birincil: CC BY-NC-SA 3.0 IGO | 17 Mayıs 2024, 72 sayfa, 24 direnç-patojen çifti, kritik/yüksek/orta öncelik | Kurallı soru ("Kritik öncelikli patojen hangisi?") | NC+SA. Öncelik düzeyleri güncellenecek, soru tarihi taşımalı. |
| 16 | WHO Fungal Priority Pathogens List | https://www.who.int/publications/i/item/9789240060241 | Birincil: CC BY-NC-SA 3.0 IGO | 25 Ekim 2022, 48 sayfa, kritik/yüksek/orta | Kurallı soru, çeldirici | NC+SA. Tek sürüm (2022). |
| 17 | CDC Core Elements ve NHSN AUR modülü | https://www.cdc.gov/nhsn/psc/aur/index.html | Çekirdek öğeler sayfası: ABD devlet sitesi, kamu malı beyanı birincil sayfadan okundu (cdc.gov/antibiotic-use/hcp/core-elements/hospital.html). NHSN sayfasında telif ifadesi yok. | 7 çekirdek unsur, AUR kapsam listesi (XLSX, Ocak 2026, ~500 KB), sentetik AUR veri seti | Yalnız fikir (stewardship konuları). Soru çerçevesi. | NHSN gerçek verisi kapalı (giriş gerektirir). Yalnızca sentetik veri açık. |
| 18 | ECDC Surveillance Atlas (EARS-Net) | https://atlas.ecdc.europa.eu/public/index.aspx | Birincil: ECDC içeriği CC BY 4.0 (https://www.ecdc.europa.eu/en/copyright). Veri atıf metniyle ticari ya da değil yeniden kullanılabilir. | CSV dışa aktarma, Avrupa ülke ve patojen düzeyinde direnç oranları. Satır sayısı doğrulanamadı. | Kalibrasyon (gerçekçi direnç oranı), çeldirici zorluğu ayarı | MIC değil, S/I/R oranı. Üçüncü taraf içerik hariç. Değişiklik varsa belirtmek şart. |
| 19 | Vivli AMR Register (ATLAS, GEARS, SIDERO-WT, KEYSTONE, DREAM, SOAR) | https://amr.vivli.org/resources/data-request-process-overview/ | Birincil: kullanım şartları kabulü, amaç beyanı ve veri sahibi atfı gerekir. Yeniden dağıtım şartı doğrulanamadı. Altı program adı arama özeti. atlas-surveillance.com yüklenmedi. | İlaç firmalarının merkezi MIC verisi (Pfizer ATLAS vb.), büyüklük doğrulanamadı | Kalibrasyon (MIC dağılımı, gerçek antibiyogram) | Başvuru ve onay gerekir. Ham veri yeniden dağıtılmaz varsayılmalı. Sadece türetilmiş özetler kullanılmalı. |
| 20 | PubMLST | https://pubmlst.org/ | Lisans ifadesi ana sayfada doğrulanamadı. Atıf: Jolley 2018. 31 Aralık 2024 sonrası veri için kayıt gerekir. | 2.080.012 izolat, 1.481.933 genom, 49,7 milyon allel | Yalnız fikir | AMR değil, tür/tip verisi ağırlıklı. Soru modülümüze doğrudan katkısı sınırlı. |
| 21 | BV-BRC (AMR fenotipleri) | https://www.bv-brc.org/docs/data_protocols/antimicrobial_resistance.html | Doğrulanamadı: BV-BRC sayfaları 403 verdi. Arama özeti: veri herkese ücretsiz (web, API, FTP), yazılım açık kaynak. | Genomlara bağlı AMR fenotip tablosu (FTP'de) | Kalibrasyon, yalnız fikir | Lisans metni okunamadı. Kullanım koşulu birincil sayfadan teyit edilmeli. |
| 22 | Uli-Z/dataset-antibiotic-resistance | https://github.com/Uli-Z/dataset-antibiotic-resistance | Birincil: depoda lisans belirtilmemiş. Kaynak RKI ARS (Almanya). | `antibiotics.csv`, `antibiotic_classes.csv`, `organisms.csv`, 2023 direnç CSV'leri | Kalibrasyon (antibiyotik sınıfı, direnç oranı), çeldirici | Lisans yok, varsayılan "tüm hakları saklıdır". Kullanmadan önce sahibine sorulmalı. |
| 23 | alexgoodell/antibiogram | https://github.com/alexgoodell/antibiogram | Birincil: lisans doğrulanamadı. Kaynak: Sanford Guide vb. (telifli). | JPG, PDF, XLSX spektrum şeması, DOI 10.5281/zenodo.10842457 | Yalnız fikir | Telifli Sanford Guide'dan türetilmiş, kopyalanamaz. |
| 24 | DRIAMS (Dryad) | https://datadryad.org/dataset/doi:10.5061/dryad.bzkh1899q | Birincil: sayfada lisans türü açık değil. Arama özeti Kaggle'da CC0 diyor, doğrulanamadı. | 144,84 GB, 300 binden fazla MALDI-TOF spektrumu, 750 binden fazla AMR fenotipi (4 İsviçre merkezi) | Yalnız fikir (uygulama değil, makine öğrenmesi verisi) | Boyutu aşırı. Soru modülü için gereksiz. |
| 25 | WHONET + JelleDM/who-atc-ddd-index (ATC kazıma) | https://whonet.org/ , https://github.com/JelleDM/who-atc-ddd-index | WHONET: "free desktop Windows application", lisans doğrulanamadı. JelleDM: MIT (birincil), ama veri WHOCC'nin. | WHONET 2026 CLSI/EUCAST insan ve hayvan kırılma noktaları, ECV. JelleDM: ~5.600 ATC5, 845 ATC4, 248 ATC3 (2026 anlık). | Kalibrasyon (ATC hiyerarşisi). Yalnız fikir. | MIT, WHOCC'nin telifini aklamaz. WHOCC şartı satır 6'daki gibi geçerli. |

**Böbrek doz ayarı:** Açık, makine okur, lisanslı bir veri seti bulamadım. Arama yalnızca PDF'ler döndürdü: UNMC (https://www.unmc.edu/intmed/_documents/id/asp/dose-nm-anti-infective-renal-dosing-guidelines.pdf), Wake Forest (https://school.wakehealth.edu/-/media/wakeforest/school/files/centers-and-institutes/cause/antimicrobial-dosing.pdf?la=en). İkisinin de lisansını açmadım, doğrulanamadı. Pratik çıkış yolu, FDA etiketlerinden (satır 11 ve 12) böbrek bölümünü çekmek veya AMR `dosage` tablosuna (satır 1) bakmak.

**Genel değerlendirme:**
- Güvenli çekirdek: openFDA (CC0), ECDC (CC BY), DrugBank Open Data (CC0), RxNorm'un kamu malı kısmı.
- Kullanılabilir ama şartlı: EUCAST (atıf, yeniden satma yok), AMR paketi (GPL-2, uyum ve alt telif sorusu).
- Ticari olmayan şartlı (CC BY-NC-SA): WHO'nun tüm listeleri, DDInter. ShareAlike nedeniyle türev sorular da aynı lisansı taşımak zorunda kalabilir. Bu, AGPL proje politikasıyla çakışabilir.
- Kapalı veya izinli: CLSI, Liverpool, WHOCC (değiştirme ve ticari yasak), Vivli (başvuru gerekir).
- Hukuki risk noktası: AMR paketinin içindeki CLSI verisi. Paketin CLSI'dan yazılı lisansı birincil sayfada görünmüyor, yalnızca onay beyanı var.

**Yöntem notları:** Sayfaları WebFetch ile açtım, içerikleri onun özetinden okudum. Bu yüzden "birincil" işaretli lisans ifadelerini de ham sayfadan değil, özetlenmiş metinden aldım. Bu ifadeler önemli lisans kararlarından önce ham sayfadan bir kez daha doğrulanmalı. Doğrulanamayan yerler tabloda belirtildi.
---

## Bölüm 2 — Tıp Soru Veri Kümeleri

Aşağıdaki lisanslar, açabildiğim birincil sayfalardan (Hugging Face veri kartı veya GitHub) alındı. Sayfa özetini küçük bir model çıkardığı için "lisans" sütunu kartın söylediğidir, tek tek LICENSE dosyası okumadım. Doğrulayamadıklarım ve arama özetinden gelenler ayrıca işaretli.

| # | Ad | Bağlantı | Lisans | İçerik ve büyüklük | Bizim için kullanımı | Tuzak |
|---|---|---|---|---|---|---|
| 1 | MedQA-USMLE (4 şık) | https://huggingface.co/datasets/GBaker/MedQA-USMLE-4-options | CC-BY-4.0 (HF kartı) | 11.451 satır (10,2 bin eğitim, 1,27 bin test); 4 şık; **açıklama yok** | Yalnız fikir ve kalibrasyon: vaka sorusunun biçimi, zorluk | Sorular USMLE sınav sorusu. Kartın CC-BY demesi içeriğin telifini temizlemez. Aynı verinin GitHub sürümü MIT (https://github.com/jind11/MedQA, README'den). İki lisans da USMLE telifini kapsamaz. |
| 2 | MedMCQA | https://huggingface.co/datasets/openlifescienceai/medmcqa | Apache-2.0 (HF kartı) | 194 bin üzeri soru (182.822 eğitim, 6.150 test, 4.183 doğrulama); 4 şık; `exp` alanı "uzman açıklaması"; 21 branş, 2,4 bin konu | Yalnız fikir ve kalibrasyon; `exp` sadece doğru cevap için olduğundan çeldirici gerekçesi kaynağı olarak zayıf | Kaynak AIIMS ve NEET-PG çıkmış soruları ile "açık web sitelerinden" derlenmiş test serileri. Apache lisansı bu soruların telifini aşmaz. Gürültülü soru ve açıklama olabilir (bu çıkarım benim, kart söylemiyor). |
| 3 | PubMedQA | https://huggingface.co/datasets/qiaojin/PubMedQA | MIT (HF kartı) | 273.518 satır: 1 bin etiketli, 61,2 bin etiketsiz, 211 bin yapay; evet/hayır/belki; bağlam ve uzun cevap var | Yalnız fikir. Şıklı değil, özet temelli. | MCQ değil. Çeldirici veya şık üretimine yaramaz. PubMed özetleri yayıncı telifli olabilir (çıkarım). |
| 4 | MMLU (tıp alt kümeleri) | https://huggingface.co/datasets/cais/mmlu | MIT (HF kartı) | 14.042 test, 57 konu; tıp: clinical_knowledge, college_medicine, professional_medicine, virology, medical_genetics. Tıp alt kümeleri küçük (arama özeti: klinik bilgi 265, profesyonel tıp 272 soru). 4 şık, açıklama yok | Kalibrasyon, kısa bilgi sorusu biçimi | Kart içerik telifi hakkında bir şey söylemiyor. Çok küçük ve enfeksiyona özgü değil. |
| 5 | HEAD-QA | https://huggingface.co/datasets/dvilares/head_qa | MIT (HF kartı) | Kart: 1K–10K; İspanyolca ve İngilizce; Sağlık Bakanlığı sınavları (tıp, hemşirelik, eczacılık vb.); dil başına yaklaşık 2.657 eğitim sorusu; açıklama yok | Yalnız fikir, çeviri çifti | Kaynak devlet sınavı sorusu. Lisans etiketi ile soru telifi ayrı konu. Başlangıçta denediğim `head_qa` adresi 404 verdi, yukarıdaki adres çalıştı. |
| 6 | MedXpertQA | https://huggingface.co/datasets/TsinghuaC3I/MedXpertQA | MIT (HF kartı) | 4.460 soru; metin alt kümesi 10 şık, çok kipli alt kümesi 5 şık; kartta **açıklama görünmüyor** | Kalibrasyon (zor soru), 10 şıklı çeldirici yapısı fikri | Kaynak "uzman düzeyi" ve kurul soruları. Telif durumu kartta belirtilmemiş. Açıklama yok. |
| 7 | Medbullets (ChallengeClinicalQA) ve JAMA Clinical Challenge | https://github.com/HanjieChen/ChallengeClinicalQA | **Doğrulanamadı** (README lisans söylemiyor, LICENSE dosyası 404) | Medbullets: USMLE Step 2/3 tarzı; uzman yazımı açıklamalı; 308 soru (arama özeti). JAMA: telif nedeniyle veri **verilmiyor**, yalnız makale bağlantısı ve kazıyıcı betik | Medbullets: yalnız fikir. JAMA: kullanılamaz | JAMA verisini kazımak telif ve kurumsal erişim sorunudur. Medbullets Twitter'dan toplanmış ticari soru kaynağı. |
| 8 | Medbullets-5 yansıması | https://huggingface.co/datasets/LangAGI-Lab/medbullets_op5 | **Doğrulanamadı** (kartta lisans yok) | 308 soru, 5 şık, tek `explanation` alanı (1,4–5,5 bin karakter); patofizyoloji, tanı ve tedaviyi anlatıyor; enfeksiyon soruları içeriyor | Yalnız fikir: iyi bir açıklama nasıl yazılır | Lisanssız üçüncü taraf yansıması. Açıklama tek metin, şık başına ayrılmamış (kart alan listesine göre). |
| 9 | MedExQA | https://huggingface.co/datasets/bluesky333/MedExQA | **CC-BY-NC-SA-4.0** (HF kartı) | 965 soru, 5 branş (biyomedikal mühendislik, klinik laboratuvar bilimi, klinik psikoloji, iş uğraşı terapisi, konuşma ve dil patolojisi); 4 şık; her kayıtta iki açıklama | Yalnız fikir (lisans engeli) | "Multiple explanations" doğru cevap için iki alternatif açıklama anlamına geliyor. Her yanlış şık için ayrı açıklama olduğunu kart göstermiyor. Enfeksiyon branşı yok (klinik laboratuvar bilimi mikrobiyolojiye yakın olabilir, doğrulamadım). NC ve SA, AGPL'li depo için engel. |
| 10 | MedExpQA | https://huggingface.co/datasets/HiTZ/MedExpQA | **CC-BY-4.0** (HF kartı) | 2.488 satır: 4 dil (EN/ES/FR/IT), dil başına 622 vaka (434 eğitim, 63 doğrulama, 125 test); 5 şık; doktor yazımı açıklama; kartta "her şık için açıklama var mı" elle etiketlenmiş | **Çeldirici gerekçesi için en yakın örnek**, kalibrasyon, çok dilli vaka stili | Çoğu kayıtta tam kapsam yok: makaleye göre kayıtların yaklaşık %26,7'si tüm şıkları açıklıyor, %20,5'inde doğru cevap açıklaması bile yok. Kaynak İspanyol MIR sınavı ve CasiMedicos gönüllü doktor yorumları, ikinci düzey inceleme yok. Enfeksiyona özgü değil. |
| 11 | CasiMedicos-Arg | https://arxiv.org/html/2410.05235v1 (makale; veri GitHub'da) | CC BY 4.0 (makale sayfası) | 558 vaka, 4 dil; doğru ve yanlış tanıların doktor açıklaması + argüman yapısı etiketi | Yalnız fikir (MedExpQA'nın kaynak ailesi) | Veri bağlantısına inmedim, veri sayfası doğrulanmadı. MIR kaynaklı. |
| 12 | MedConceptsQA | https://huggingface.co/datasets/ofir408/MedConceptsQA | Apache-2.0 (HF kartı) | Yaklaşık 820 bin test sorusu; ICD-9/10-CM, ICD-9/10-PROC, ATC kodları; kolay, orta, zor; açıklama yok | Kurallı soru üretimi fikri (ATC ilaç sınıfı sorusu) | Kod eşleştirme sorusu, klinik muhakeme değil. ICD ve ATC kodlarının kendi kullanım koşulu ayrı (doğrulamadım). |
| 13 | MedQA-CS | https://github.com/bio-nlp/MedQA-CS | CC-BY-NC-4.0 (**arama özeti**; repo'da LICENSE.md var, türünü sayfa göstermedi) | 1.667 yönerge tabanlı OSCE örneği; MCQ değil, konuşma ve değerlendirme | Yalnız fikir | MCQ ve şık açıklaması yok. NC. |
| 14 | EpiInfDisQA | https://huggingface.co/datasets/miguellong/EpiInfDisQA | CC-BY-4.0 (HF kartı) | 71.725 kayıt: MedQA 2.428, MedMCQA 37.256, PubMedQA 32.041; anahtar kelime ile süzülmüş enfeksiyon alt kümesi; soru + şıklar + doğru cevap | **Hazır enfeksiyon süzgeci**; çeldirici havuzu ve konu haritası | Süzgeç yüksek geri çağırmalı, çok yanlış pozitif içerir (kart de uyarıyor). Aynı üç kaynağın telif sorunlarını taşır. Açıklama alanı yok. Bu kümede `exp` korunmamış görünüyor. |
| 15 | AfriMed-QA v2 | https://huggingface.co/datasets/intronhealth/afrimedqa_v2 | CC BY-SA 4.0 (HF kartı) | 15.275 satır; 4.039 MCQ; 2–5 şık; `answer_rationale`; enfeksiyon hastalıkları 539 soru (4. büyük branş); indirmeden önce veri paylaşım şartı kabulü gerekiyor | Kalibrasyon (Afrika bağlamlı enfeksiyon: sıtma, TB, HIV), fikir | SA (aynı lisansla paylaş) AGPL ile ilişkisi hukuken ayrıca bakılmalı. Gerekçe yanlış şıkları kapsıyor mu, belgelenmemiş. 539 sorunun hepsi MCQ olmayabilir. |
| 16 | PubHealthBench | https://huggingface.co/datasets/Joshua-Harris/PubHealthBench | CC-BY-4.0 + Crown telifli kısımlar OGL v3.0 (HF kartı) | 8.850 satır; **7 şık** (1 doğru, 6 çeldirici); UKHSA belgelerinden türetilmiş; kaynak metin parçası var; enfeksiyon kontrolü dahil 10 konu | **Kurallı soru üretimi örneği** (belgeden soru + çeldirici), çeldirici sayısı fikri | Kart "devlet bilgisi kaynağı olarak kullanmayın, eski veya hatalı olabilir" diyor. Açıklama yok, yalnız kaynak parça. |
| 17 | HIVMedQA | https://zenodo.org/records/15868085 | CC-BY-4.0 (Zenodo) | İki CSV (soru, altın cevap, kaynak; LLM cevapları ve puanlar); açık uçlu, MCQ değil; bir enfeksiyon hekimi doğruladı | Yalnız fikir ve cevap kaynağı (HIV vakaları) | MCQ değil. Soru sayısını sayfa vermedi. |
| 18 | AMEGA-LLM | https://github.com/DATEXIS/AMEGA-benchmark/ | Apache-2.0 (GitHub sayfası) | 24 senaryo, 13 branş, 163 soru, 1.497 ölçüt; enfeksiyon: "HIV/AIDS yönetimi" (7 soru, 67 ölçüt); açık uçlu, rubrik tabanlı | Yalnız fikir: rubrik tarzı kılavuz uyumu | MCQ değil, uydurma vakalar, klinik karar için kullanılmaz diyor. |
| 19 | IDQuAD | https://pmc.ncbi.nlm.nih.gov/articles/PMC12510504/ | CC-BY 4.0 (makale) | 5.439 soru-cevap; çıkarımsal (extractive) QA; 104 enfeksiyon hastalığı; PubMed/arXiv, WHO haberleri, patentler | Yalnız fikir | MCQ değil, COVID-19 ağırlıklı, antibiyotik tedavisi odaklı değil. |
| 20 | CMExam (Çin ulusal tıp lisans sınavı) | https://github.com/williamliujl/CMExam | Apache-2.0 (GitHub) | 68.119 soru (54.497 / 6.811 / 6.811); soru + cevap + açıklama; ICD-11 27 hastalık grubu | Yalnız fikir (yapı) | "Yalnız akademik, ticari kötüye kullanım yasak" notu var. Çince, resmî sınav sorusu. |
| 21 | Turkish MMLU | https://huggingface.co/datasets/alibayram/turkish_mmlu | **CC BY-NC 4.0** (HF kartı) | 293.468 soru, 67 bölüm, 800 üzeri konu; TUS ve KPSS içeriyor; soru, cevap, açıklama | **Kullanma.** Yalnız TUS tarzı Türkçe soru dilini görmek için fikir | Kart: "İnternetten derlendi, telifli sorular olabilir." Hem NC hem telif sorunu. |
| 22 | Turkish Exam Instructions | https://huggingface.co/datasets/bezir/turkish_exam_instructions | **Doğrulanamadı** (kart özetinde lisans yok) | 41.377 soru-cevap; TUS dahil; kaynak Turkish MMLU; **cevapları gemini-1.5-flash üretmiş** | Kullanma | Yapay cevaplar halüsinasyon içerebilir (kart kendisi uyarıyor). Kaynağı telif şüpheli. |
| 23 | Turkish Medical Reasoning | https://huggingface.co/datasets/ituperceptron/turkish_medical_reasoning | **Doğrulanamadı** (kartta açık lisans yok) | 7.208 satır; medical-o1-verifiable-problem'in GPT-4o-mini çevirisi; DeepSeek-R1 cevap ve akıl yürütmesi; MCQ değil | Yalnız fikir (Türkçe tıp terimi) | Yapay üretim ve çeviri, lisanssız. |

Türkçe tarafta, TUS çıkmış sorularını açıkça lisanslı biçimde sunan bir depo bulamadım. Bulduğum iki Türkçe küme (21 ve 22) ya NC lisanslı ve telif uyarılı, ya da cevapları yapay üretilmiş. Türkçe MedQA veya MMLU tıp çevirisi için arama sonuç vermedi. Bulduğum yalnız TurkMedNLI (PeerJ) ve Turkish MMLU çeşitleriydi. Bunların soru kümesi olmadığını makale özetinden anladım, kendi sayfalarını açmadım. Open Medical-LLM Leaderboard ayrı bir veri kümesi değil. Blog yazısına göre MedQA, MedMCQA, PubMedQA ve MMLU tıp/biyoloji alt kümelerini kullanıyor, yani 1–4 numaralı satırlarla aynı kaynaklar.

**Her yanlış şıkka ayrı açıklama yazan açık bir enfeksiyon soru kümesi var mı?** Bulamadım, yok diyebilecek kanıtım da yok. Gördüğüm en yakını MedExpQA (CC-BY-4.0): doktorlar doğru ve yanlış şıkları anlatıyor ve her şık için açıklama olup olmadığı elle etiketlenmiş. Ama makaleye göre kayıtların yalnızca yaklaşık %26,7'sinde tüm şıklar açıklanıyor, %20,5'inde doğru cevap açıklaması bile yok. Ayrıca enfeksiyona özgü değil, genel MIR sorusu. CasiMedicos-Arg de doğru ve yanlış tanıları açıklıyor ama o da genel. MedMCQA'nın `exp` alanı, Medbullets'in `explanation` alanı ve MedExQA'nın iki açıklaması doğru cevaba odaklı görünüyor. Bunu veri kartlarının alan listesinden çıkardım, kayıtların içine bakmadım. AfriMed-QA'nın (539 enfeksiyon sorusu) gerekçe alanı yanlış şıkları kapsıyor mu, belgesi bunu söylemiyor. Enfeksiyon odaklı kümeler (EpiInfDisQA, IDQuAD, HIVMedQA, AMEGA) ya gerekçesiz MCQ ya da açık uçlu. Özet: açık, enfeksiyona özgü, şık başına gerekçeli bir MCQ kümesi bulmadım. Kapsamı ve lisansı doğrulayarak kanıtlamak için MedExpQA'nın kayıtlarını ve AfriMed-QA'nın rationale alanını doğrudan açıp saymak gerekir.
---

## Bölüm 3 — Anki Desteleri, Araçlar Ve Vaka Kaynakları

Aşağıdaki bulguların hepsi bu oturumda açılan sayfalardan geliyor. Açılamayan ya da yalnızca arama özetinden gelen bilgileri lisans sütununda işaretledim. Hiçbir dosya yazılmadı.

**Lisans sütunu etiketleri**
- **[B]**: birincil sayfa açıldı ve doğrulandı.
- **[Ö]**: yalnızca arama özetinden geldi.
- **[D-yok]**: doğrulanamadı.

### 3. Anki Desteleri

| # | Ad | Bağlantı | Lisans | İçerik ve büyüklük | Bizim için kullanımı | Tuzak |
|---|---|---|---|---|---|---|
| 1 | AnkiHub paylaşılan deste şartları | https://community.ankihub.net/tos | [B] Deste "yalnızca kişisel çalışma" için lisanslı. Yeniden dağıtım, yeniden yükleme ve yayımlama açık izin olmadan yasak. Paylaşan kişi içeriğin tamamen kendi işi olduğunu ya da hak sahibinden lisans aldığını beyan ediyor. | AnKing ve diğer AnkiHub destelerinin ortak şartı. | Yalnız fikir. Kart metnini veya medyasını modüle koymayız. | AnKing'in kendi lisans metni (CC vb.) bulunamadı. Paylaşan kişinin beyanı, Sketchy gibi üçüncü taraf içeriğin hukuken temiz olduğunu göstermiyor. |
| 2 | AnKing / Zanki / Lightyear / Pepper (Sketchy tabanlı) | https://ankiweb.net/shared/info/1322529746 (AnkiHub eklentisi) | [D-yok]: AnkiWeb sayfası boş döndü. [Ö]: AnKing, AnkiHub üzerinden abonelikle dağıtılıyor. Eski statik sürümler ücretsiz ama güncellenmiyor. Zanki, AnKing içinde birleşmiş. Pepper (yaklaşık 1.300 farmakoloji ve 950 mikrobiyoloji kartı) AnKing'in içinde de var. | Yaklaşık 26.000 kartlık Zanki ve diğerleri [Ö]. AnkiHub sayfasında Sketchy görselleri için resmî izin belgesi görmedim. | Yalnız fikir. Konu ağırlığı ve "hangi bakteri-ilaç çifti sorulur" için bakılabilir. | Sketchy'nin kendi şartlarına ulaşamadım (sketchy.com/terms-of-service 404). AnkiHub forum başlığında Sketchy izni tartışılmıyor. Telifli Sketchy görselleri ve metni içerdiği için dağıtım hukuki durumu belirsiz ve riskli. |
| 3 | AnkiWeb "Sketchy Pharm Antimicrobials" | https://ankiweb.net/shared/info/88978896 | [D-yok]: sayfa açılmadı. [Ö]: AnkiWeb şartı kişisel kullanım ve yeniden dağıtım yasağı. | [Ö] 812 not, 970 görsel, 80,98 MB (2022). | Yalnız fikir. | Telifli Sketchy içeriğinden türetilmiş. Tek tek kart değil, deste bütünüyle dışarıda tutulmalı. |
| 4 | sladem-tox/Pharmacology-ANKI | https://github.com/sladem-tox/Pharmacology-ANKI | [B] Sayfada lisans görünmüyor. Lisansı olmayan kod ve içerik, yeniden kullanım izni vermez. | .apkg dosyaları. Enfeksiyon bölümü "Infection MOA". 17 commit, 1 yıldız. Kart sayısı belirtilmemiş. | Yalnız fikir (etki mekanizması soru kalıpları). | Lisans yok demek, kullanılamaz demek. Sahibine yazılmadıkça içerik alınamaz. |
| 5 | yycnetlab/ankidecks | https://github.com/yycnetlab/ankidecks | [B] MIT | Yalnızca ağ ve BT sertifikası desteleri. Mikrobiyoloji veya farmakoloji yok. | Yok. | Arama sonucu yanıltıcı. Tıp içeriği olmadığı için alakasız. |

**Bulgu:** CC BY, CC BY-SA veya CC0 lisanslı bir mikrobiyoloji-farmakoloji Anki desteyi hiç bulamadım. Aramalarda bunu doğrulayan bir sonuç çıkmadı. Anki destelerini ham madde olarak alma ihtimali pratikte yok. Yalnızca konu başlığı ve kart kalıbı fikri için incelenebilirler.

### 4. Antibiyotik Öğretim Araçları ve Rehberler

| # | Ad | Bağlantı | Lisans | İçerik ve büyüklük | Bizim için kullanımı | Tuzak |
|---|---|---|---|---|---|---|
| 6 | WHO AWaRe Antibiotic Book | https://www.who.int/publications/i/item/9789240062382 | [B] CC BY-NC-SA 3.0 IGO | 697 sayfa, Aralık 2022. 30'dan fazla yaygın enfeksiyonda ampirik tedavi, doz, süre. | Kurallı soru üretimi. AWaRe sınıflaması ve ilk seçenek soruları için en güçlü adaylardan. | Ticari kullanım yasak. Uyarlama aynı lisansla (SA) yayımlanmalı. Lisans NC içerdiği için, ürünün ticari olup olmayacağına göre kullanım yeniden değerlendirilmeli. WHO logosu kullanılamaz. Kitaptan sonra WHO pediatri, CYBE ve menenjit rehberleri çıkmış, kitap bazı noktalarda güncel değil. |
| 7 | CDC Adult Outpatient Treatment Recommendations (2024) | https://www.cdc.gov/antibiotic-use/hcp/clinical-care/adult-outpatient.html | [B] Federal hükümet içeriği, olağan telif kısıtı yok. CDC'nin kendi sayfası: çoğu içerik kamu malı, atıf ve "CDC onayı değildir" uyarısı gerekir, logo yasak. | Sinüzit, bronşit, soğuk algınlığı, farenjit, komplike olmayan sistit. Küçük kapsamlı. | Kurallı soru üretimi (doz ve ilk seçenek, "antibiyotik gerekmez" soruları). | Yüklenici veya üçüncü taraf lisanslı materyal istisna. İçerik değiştirilince "CDC içeriği" olarak sunulmamalı. Sayfa belirli aralıklarla güncellenir. |
| 8 | CDC Core Elements of Outpatient Antibiotic Stewardship (MMWR 2016) | https://www.cdc.gov/mmwr/volumes/65/rr/rr6506a1.htm | [B] Federal çalışma, genelde kamu malı | Stewardship çerçevesi, dört çekirdek öğe. | Yalnız fikir ve stewardship kavram soruları. | Klinik tedavi değil, politika içeriği. |
| 9 | CDC şemsiye telif sayfası | https://www.cdc.gov/other/agencymaterials.html | [B] "Çoğu bilgi telif kapsamında değil" | Yukarıdaki iki satırın hukuki dayanağı. | Dayanak. | Bazı içerikler üçüncü taraf lisanslı veya yüklenici işi. |
| 10 | UKHSA/PHE Managing Common Infections (PHE+NICE ortak) | https://www.gov.uk/government/publications/managing-common-infections-guidance-for-primary-care | [B] Open Government Licence v3.0 | 14 Haziran 2023'te geri çekildi. Yerine TARGET toolkit öneriliyor. PDF ve ODF özet tablo. | Kurallı soru üretimi (OGL sayesinde en rahat lisanslı İngiliz kaynak). | Geri çekilmiş içerik güncel değil. "Her yerde kullanılabilir" varsayma. Sayfada "except where otherwise stated" istisnası var. |
| 11 | gov.uk birinci basamak enfeksiyon rehberi koleksiyonu | https://www.gov.uk/government/collections/primary-care-guidance-diagnosing-and-managing-infections | [B] OGL v3.0 ("except where otherwise stated") | H. pylori ve İYE tanı araçları (2025). | Kurallı soru üretimi (dar kapsam). | Dar. Her belge için ayrı lisans notu kontrol edilmeli. |
| 12 | SAPG raporu (data.gov.uk) | https://www.data.gov.uk/dataset/7f7d1b0f-0704-4093-9341-b4e842e592a0/scottish-antimicrobial-prescribing-group-sapg-report-on-antimicrobial-resistance-and-use-in-humans | [B] OGL v3.0 | 2008-2012 yıllık raporlar, HTML. Son güncelleme 2014. | Kalibrasyon (İskoçya antibiyotik tüketim verisi). | Klinik rehber değil, istatistik raporu. SAPG'nin klinik rehberleri için lisans sayfası bulunamadı. |
| 13 | NICE antimicrobial prescribing (NG84, NG109, NG15) | https://www.nice.org.uk/guidance/ng109/resources/urinary-tract-infection-lower-antimicrobial-prescribing-pdf-66141546350533 | [D-yok]: NICE sayfaları 403 verdi, Notice of Rights metnini göremedim. [Ö]: PDF'lerde "Notice of rights" bağlantısı var. | Sorun bazlı ampirik tedavi rehberleri. | Yalnız fikir. Doğrudan metin kullanılmadan önce lisans metni okunmalı. | NICE içeriği genelde ticari kullanıma kapalı olarak bilinir. Burada doğrulayamadım. Varsayım yapma. |
| 14 | IDSA kılavuzları | https://www.idsociety.org/globalassets/idsa/practice-guidelines/ciae104.pdf | [B] IDSA 2024 mikrobiyoloji laboratuvarı rehberinin başlığında: IDSA'nın tescilli telifi. Çoğaltma, dağıtım ve türev eser için önceden yazılı izin gerekli. Karar destek yazılımı dahil herhangi bir ürüne katmak yasak. | Örnek: mikrobiyoloji laboratuvarı kullanım rehberi. | Yalnız fikir. Modüle metin koyamayız. | Açıkça "clinical decision support software" yasaklanmış. Bu belge dışındaki IDSA rehberleri aynı kalıbı taşıyor olabilir, tek tek doğrulanmadı. |
| 15 | EUCAST kırılma noktası tabloları | https://www.eucast.org/ | [B] "Telif EUCAST'ta. Atıf verilirse ve yeniden satılmazsa yeniden kullanıma serbest." Ayrıca ECDC sözleşme beyanı gerekiyor. | Bakteri, mantar ve mikobakteri kırılma noktası tabloları. | Kurallı soru üretimi (MİK yorumu, duyarlılık). | Serbest ama CC değil. "Yeniden satılmaz" şartı ticari modülle çelişebilir. Tablolar her yıl güncellenir. |
| 16 | Sağlık Bakanlığı "Erişkin Hastada Antibiyotik Kullanımına Akılcı Yaklaşım" (2020) | https://titck.gov.tr/storage/Archive/2021/news/ErikinHastadaAntibiyotikKullanmnaAklcYaklamKitab_59e8dde2-295e-4d4e-b069-336da21f126d.pdf | [B] Künyede: "Her türlü yayın hakkı TİTCK'ya aittir. Kaynak gösterilmeksizin alıntı yapılamaz; kısmen dahi olsa alınamaz, çoğaltılamaz, yayımlanamaz." | Ankara 2020, ISBN 978-975-590-796-3, Yayın No 1188. Türkiye'ye özgü, editör Prof. Dr. Serhat Ünal. | Yalnız fikir. Türkçe klinik bağlam için içerik değerli. | Çoğaltma izni yok. Metni modüle alamayız. Alıntı için kurumdan yazılı izin gerekir. |
| 17 | EKMUD rehberleri | https://www.ekmud.org.tr/index.php/rehberler/ekmud-rehberleri | [B] "Telif Hakkı © 2026 Tüm Hakları Saklıdır" (devamı kesik geldi) | Toplum kökenli pnömoni, hastane kökenli pnömoni, intraabdominal enfeksiyon, CMV ve toksoplazmoz uzlaşı raporları, erişkin bağışıklama, PrEP. | Yalnız fikir. | Tam telif. Hastalık bazlı uzlaşı raporları kullanışlı ama kullanım izni gerekir. |
| 18 | Bugs & Drugs (Alberta Health Services) | https://www.bugsanddrugs.org/terms-of-use | [B] Kişisel, ticari olmayan kullanım için sınırlı ve geri alınabilir lisans. Çoğaltma, indirme ve yeniden dağıtım yasak. | Kanada klinik antimikrobiyal referansı. | Yalnız fikir. | Kapalı. İçerik alınamaz. |
| 19 | Johns Hopkins ABX Guide | https://www.hopkinsguides.com/hopkins/view/Johns_Hopkins_ABX_Guide/540602/all/__About__ | [B] Abonelik, yaklaşık 39,95 USD/yıl (sayfada). [Ö]: Johns Hopkins ve Unbound Medicine telifli, yeniden üretme veya alt lisans yasak. | Klinik referans. | Yalnız fikir. | Kapalı, abonelik gerekir. Sanford Guide da aynı kategoride: https://www.sanfordguide.com/stewardship-assist/ ([B] lisanslı ürün, kurum aboneliği). |
| 20 | ABX Steward (shivesh2334-ai/antibiotic_app) | https://github.com/shivesh2334-ai/antibiotic_app | [B] MIT (kod). İçerik, ICMR 2019 rehberinin parafrazı. | Statik web uygulaması, 14 commit. "Dated baseline" uyarısı var. | Yalnız fikir (yapı ve kullanıcı arayüzü). | MIT yalnız yazarın kodu için geçerli. İçerik ICMR rehberinden türetilmiş, ICMR'nin lisansını doğrulamadım. Eski, Hindistan odaklı. |
| 21 | AntiBiotix | https://github.com/karaditya392-hub/AntiBiotix | [D-yok]: sayfada lisans görünmedi. | 23 klinik kural, 237 test. ICMR, WHO AWaRe, IDSA'ya göre uyum denetimi. | Yalnız fikir (kural motoru tasarımı). | Lisansı yok. Hasta verisiyle çalışan bir CDSS, bizim modülle amaç farkı büyük. |
| 22 | Tameside & Glossop antibiyotik web uygulaması | https://gmicb-tameside-nhs-abx-guidelines.github.io/ | [D-yok]: sayfada lisans yok. | Yerel NHS rehberi, PWA, sürüm 1.1.25. | Yalnız fikir. | Yerel İngiliz rehberi, NHS Trust telifi olabilir. Lisans belirtilmemiş. |

**Doğrulanamayanlar (4. grup).** MicroGuide, Firstline ve Antimicrobe için yalnızca arama özeti var, birincil sayfa açmadım. Firstline için özet: ücretsiz topluluk platformu, WHO AWaRe kitabıyla entegre. Antimicrobe için özet: kısa süreli ücretsiz erişim, kurumsal abonelik. İkisinin de lisans metni doğrulanamadı. Ayrıca açık kaynak antibiyogram projelerini (RadaR, QAAPT, OSAMS) yalnız arama özetinden gördüm. OSAMS sitesi sertifika hatası verdi (https://opensourceams.com/). Lisansları doğrulanamadı.

### 5. Açık Klinik Vaka Kaynakları

| # | Ad | Bağlantı | Lisans | İçerik ve büyüklük | Bizim için kullanımı | Tuzak |
|---|---|---|---|---|---|---|
| 23 | PMC Open Access Subset | https://pmc.ncbi.nlm.nih.gov/tools/textmining/ | [B] Üç grup: ticari kullanıma açık (CC0, CC BY, CC BY-SA, CC BY-ND), yalnız ticari olmayan (CC BY-NC, NC-SA, NC-ND), diğer. Toplu indirme yalnız bulut hizmeti, OAI-PMH, E-Utilities ve BioC API ile. | Milyonlarca tam metin makale. Arama özeti: 3,4 milyondan fazla makale [Ö]. Case report alt kümesinin boyutunu doğrulayamadım. | Ham madde (vaka metni), CC BY alt kümesinden. | Toplu çekim başka yolla yasak. Makale başına lisans kontrolü zorunlu. Görsel ve tablo için ayrı telif olabilir. |
| 24 | Europe PMC (REST, FTP) | https://europepmc.org/downloads/openaccess | [B] Makaleler telifli kalır, "CC veya benzeri" lisansla dağıtılır. Lisans makaleye göre değişir. | REST, SOAP, OAI; FTP'de tam metin XML (haftalık) ve PDF (aylık). Boyut sayfada yok. | Ham madde. Lisans alanıyla CC BY filtresi mümkün olmalı. | REST belge sayfası (europepmc.org/RestfulWebService) 403 verdi. Lisans filtresi sözdizimini birincil kaynaktan doğrulayamadım. |
| 25 | MultiCaRe | https://zenodo.org/records/10079370/latest | [B] Kayıt lisansı CC BY-NC-SA 4.0. Görseller karışık: yaklaşık 72 bin CC BY, 33 bin CC BY-NC, 32 bin CC BY-NC-SA, 20 CC0. | Sürüm 3.0.1, 3,0 GB. 76 binden fazla vaka raporu, 139 binden fazla görsel. | Ham madde. Vaka metni ve görsel. Parquet ve CSV. | GitHub sayfası "CC0" diyor, Zenodo kaydı CC BY-NC-SA. İkisi çelişiyor. Zenodo kaydı bağlayıcı kabul edilmeli. İçerik "enfeksiyon" diye süzülmüyor. Sınıflandırma görüntü etiketlerine dayanıyor. |
| 26 | PMC-Patients | https://huggingface.co/datasets/zhengyun21/PMC-Patients | [B] CC BY-NC-SA 4.0 | 167 bin hasta özeti, 1,38 GB. V2 (2024): 250 binden fazla hasta [B, kart]. | Kalibrasyon ve ham madde. Enfeksiyon filtresi için metinde arama gerekir. | GitHub sayfasında lisans belirtilmemiş, HF kartında var. NC-SA: ticari kullanımda sorun, türevler aynı lisansla yayımlanmalı. |
| 27 | IDCases | https://www.sciencedirect.com/science/journal/22142509/publish/guide-for-authors | [D-yok]: sayfa 403 verdi. [Ö]: CC BY ve CC BY-NC-ND seçenekleri. | Genel enfeksiyon hastalıkları vaka raporları. | Ham madde (yalnız CC BY olanlar). | Makale başına lisans değişiyor. CC BY-NC-ND türev ve ticari kullanımı engeller. |
| 28 | Open Forum Infectious Diseases (OFID) | https://academic.oup.com/ofid/pages/About | [D-yok]: "tamamen açık erişim" yazıyor ama lisans seçenekleri sayfada yok. [Ö]: CC BY ve CC BY-NC-ND. | IDSA/HIVMA dergisi, OUP. | Ham madde (CC BY olanlar). | Makale başına lisans kontrolü. "Infectious Disease Images" serisi aynı dergide yayımlanıyor. |
| 29 | Cureus | https://www.cureus.com/author_guide | [D-yok]: 403. [Ö]: tüm makaleler CC BY, CC BY-NC veya CC0. | Çok sayıda vaka raporu, enfeksiyon dahil. | Ham madde. | Lisans doğrulanamadı. Kalite değişken, hakem denetimi hafif. |
| 30 | Journal of Medical Case Reports / BMC Infectious Diseases | https://link.springer.com/journal/13256/aims-and-scope | [D-yok]: Springer yönlendirme verdi. [Ö]: CC BY veya CC BY-NC-ND. | Vaka raporu dergisi (JMCR). BMC Infect Dis'in lisansını doğrulamadım. | Ham madde. | Her iki lisans seçeneği var, makale başına bakılmalı. |
| 31 | Partners Infectious Disease Images | https://www.idimages.org/about/permissions/ | [B] Kişisel, ticari olmayan kullanım. Kaynak belirtilmeli. | Görsel arşivi. Görsel sayısı sayfada yok. | Yalnız fikir. | Yeniden dağıtım izni yok. Görselleri modüle koyamayız. |
| 32 | MedPix (NLM) | https://lhncbc.nlm.nih.gov/medpix.html | [D-yok]: sayfa "teknik sorunlar" nedeniyle erişilemez durumda. [Ö]: katkıcı içerikleri, kişisel ve yerel öğretim kullanımı için serbest. Başka kullanım için katkıcıdan izin gerekir. Bir kaynak "CC lisansı yok" diyor. | Görsel, vaka ve klinik konu veri tabanı. | Yalnız fikir. | Lisans çelişkili. Katkıcı telifi saklı. |
| 33 | NEJM Image Challenge | https://www.nejmgroup.org/legal/copyright-information.htm | [B] Kopyalama, dağıtım, türev ve yapay zekâ eğitimi açıkça yasak. | Görsel tabanlı soru. | Yok. | Tamamen kapalı. Yapay zekâ ve metin madenciliği açıkça yasaklı. |
| 34 | MMWR vaka ve salgın raporları | https://www.cdc.gov/mmwr/index.html | [B] Sayfada telif ifadesi görünmedi. CDC şemsiye sayfası (satır 9) kamu malı diyor. | "Notes from the Field" vaka bildirimleri, salgın raporları. | Ham madde. Salgın vakası soruları için en rahat lisanslı kaynak. | MMWR içindeki üçüncü taraf görsel veya tablo istisna olabilir. |
| 35 | IDSA/IDWeek vaka arşivi | doğrulanamadı | [D-yok]: bu oturumda bu arşive ait bir sayfa bulunamadı. | Yok. | Yok. | Arşiv bulunamadı, uydurmadım. |

### Özet Tavsiye

1. **Hukuken temiz ve kullanıma hazır:** CDC (satır 7-9), OGL kaynakları (10-12), MMWR (34). Metin doğrudan kurallı soru üretimine girebilir.
2. **Şartlı ama güçlü:** WHO AWaRe (6), EUCAST (15). WHO için NC-SA, EUCAST için "yeniden satılmaz" şartı ticari model kararını etkiler.
3. **Vaka ham maddesi:** PMC OA CC BY alt kümesi (23), Europe PMC (24). MultiCaRe (25) ve PMC-Patients (26) NC-SA olduğu için ticari modülde kısıtlı.
4. **Kapalı, yalnız fikir:** Sketchy tabanlı Anki desteleri, IDSA, Hopkins, Sanford, Bugs & Drugs, TİTCK kitabı, EKMUD, NEJM, Partners ID Images. Metin alınmaz.
5. **Doğrulanamayanlar:** NICE Notice of Rights, IDCases, OFID, Cureus, JMCR, MedPix, MicroGuide, Firstline, Antimicrobe, Sketchy kendi şartları ve AnkiWeb şartları. Bunlar kullanılmadan önce birincil sayfadan okunmalı.
---

## Bölüm 4 — Madde Yazımı Ve Test Etkisi Kanıtı

### Araştırma Raporu: Madde Yazımı, Klinik Akıl Yürütme Formatları, Aralıklı Tekrar ve Test Etkisi

**Etiketler.** Kaynak etiketlerinin anlamı şöyle:
- **(birincil)** tam metni açtım.
- **(özet kaydı)** makalenin kendi özetini Europe PMC üzerinden okudum, tam metni açmadım.
- **(arama özeti)** yalnız arama sonucundan geldi.
- **doğrulanamadı** teyit edemedim.

Wiley, PubMed ve bazı PDF sayfaları 403 verdi veya çerez duvarına takıldı. Bu yüzden birçok makalede yalnız özet düzeyine inebildim.

### 1. NBME Item-Writing Guide

**Güncel sürüm.**
- Sürüm "NBME Item-Writing Guide: Constructing Written Test Questions for the Health Sciences", Ekim 2024. Eski adı "…for the Basic and Clinical Sciences".
- Yazar listesinde artık NBME katkıcıları var (Billings, DeRuchie, Go, Hussie, Kulesher, Merrell, Morales, Paniagua, Sherlock, Swygert, Tyson). Case, Haist ve Swanson önceki sürümlerin yazarları olarak anılıyor. (birincil)
- Holtzman'ın yazarlığı doğrulanamadı.
- Ücretsiz PDF: https://www.nbme.org/sites/default/files/2021-02/NBME_Item%20Writing%20Guide_R_6.pdf. Bu adres 301 ile https://info.nbme.org/rs/552-QHC-046/images/NBME_Item-Writing-Guide.pdf?version=0 adresine yönleniyor.
- Kasım 2020 sürümü de açık: https://cmsru.rowan.edu/documents/education-documents/assessment-forms-documents/faculty-and-staff/nbme-item-writing-guide-2020.pdf. Kontrol ettiğim kısımlar 2024 ile aynı. (birincil)

**Vaka kökü ve "cover the options".** (birincil, Bölüm 2 ve Ek A)
- Kök, vaka (vignette) ile kapalı ve odaklı bir soru cümlesinden (lead-in) oluşur.
- Kural: soru cümlesi doğru kurulduysa okuyan kişi vakayı ve soru cümlesini okuyup şıkları kapatarak cevabı tahmin edebilmelidir. Kılavuz bunu kontrol yöntemi olarak da öneriyor.
- Kök tüm gerekli bilgiyi içermeli, şıklara ek veri konmamalı.
- Soru cümlesi olumsuz olmamalı ("EXCEPT", "not" kaçınılır).
- Şıklar homojen ve makul olmalı, tek bir boyutta sıralanabilmeli. Yanlış şıklar kısmen doğru olabilir.
- Kılavuzun beş kuralından biri, maddenin izole bilgi hatırlatmak yerine bilginin uygulanmasını ölçmesidir. Zebra ve ezoterik konulardan kaçınılması, sık veya felaket getirebilecek sorunlara odaklanılması ve klinik akıl yürütme hatalarının sık olduğu alanların seçilmesi de önerilir.
- Önerilen vaka sırası: yaş-cinsiyet, bakım yeri, yakınma, süre, öykü, fizik bulgu, tetkik, ilk tedavi.

**Kusurlu madde türleri.** (birincil, Bölüm 3 özet tablosu)

| Grup | Kılavuzdaki kusur |
|---|---|
| Gereksiz zorluk | Uzun veya karmaşık şıklar |
| | Hileli veya gereksiz karmaşık kök |
| | Tutarsız sayısal veri |
| | Belirsiz sıklık terimleri ("usually", "often") |
| | "None of the above" |
| | Paralel olmayan şıklar |
| | Olumsuz kök |
| Test-wiseness ipuçları | Dilbilgisi ipuçları |
| | Kolektif olarak kapsayıcı şıklar |
| | Mutlak terimler ("always", "never") |
| | Doğru şık öne çıkıyor (daha uzun, çift bileşenli) |
| | Kök ile doğru şık arasında kelime tekrarı ("clang") |
| | Yakınsama (convergence) |

- **Yakınsama:** doğru şık, diğer şıklarla en çok ortak öğeyi taşıyan şıktır. Yazar yanlışları doğru şıkkın permütasyonu olarak yazdığında olur.
- **"All of the above"** 2020 ve 2024 metinlerinde hiç geçmiyor (metinde aradım). Kılavuz yalnız "None of the above"ı kusur sayıyor ve yerine "No intervention is indicated" gibi somut bir seçenek öneriyor.
- **"Mantıksal ipucu"** ayrı başlık değil. Dilbilgisi ipucu örneğinde "grammatically or logically" ifadesi geçiyor.
- **Uzun doğru şık:** kılavuz bunu "Correct Option Stands Out" adıyla yazıyor. Nedeni, yazarın doğru şıkka öğretici açıklama eklemesi.
- **Şık sayısı:** kılavuz tek en iyi cevap (one-best-answer) formatını "mümkün olduğunda" öneriyor ve NBME'nin yalnız bu formatı kullandığını söylüyor. (birincil)
  - Format tanımında "anywhere from three to seven distractors" yani 4 ile 8 şık geçiyor.
  - Kılavuzda Rodriguez 2005'e atıf bulamadım, yalnız Rodriguez 2015 bölümü kaynakçada var.
  - Beş şıkka tamamlamak için değersiz şık eklemenin maddeyi iyileştirmediği belirtiliyor.
- **Retired formatlar:** R-tipi (extended matching) NBME'nin emekli ettiği formatlar arasında. Kılavuz bu formatın okuma yükünü artırabileceğini ve her madde için en az üç makul çeldirici gerektirdiğini yazıyor. (birincil, Ek C)

**Şık sayısı kanıtı.**
- **Rodriguez 2005.** Educational Measurement: Issues and Practice 24(2):3-13. (Wiley 403 verdi, özet Experts@Minnesota kaydından geldi.)
  - Kaynak: https://experts.umn.edu/en/publications/three-options-are-optimal-for-multiple-choice-items-a-meta-analys/
  - Özet: aynı sürede daha fazla 3 şıklı madde uygulanabilir, içerik kapsamı artar, puanların psikometrik kalitesi bozulmaz. 80 yıllık çalışma sentezlenmiş.
  - Beşten üçe inince zorluk, ayırt edicilik ve güvenirlikte ortalamada az veya hiç fark çıkmadığı bilgisi (arama özeti). "27 çalışma" rakamı da arama özeti, birincil sayfada doğrulanamadı.
- **Tarrant, Ware & Mohammed 2009.** BMC Med Educ, PMID 19580681. (özet kaydı)
  - 514 madde ve 2056 şık, 7 hemşirelik sınavı.
  - Çeldiricilerin %52,2'si işlev gördü. Madde başına ortalama 1,54 işlevsel çeldirici vardı.
  - Maddelerin yalnız %13,8'inde üç işlevsel çeldirici bulundu.
- **Sridharan & Sivaramakrishnan 2025.** BMC Med Educ, PMID 41102708. (özet kaydı)
  - Ağ meta-analizi: 46 çalışma, 33.437 öğrenci, 7.535 madde.
  - 3 şıklıda puan daha yüksek, süre daha kısa, işlevsiz çeldirici riski daha düşük. Ayırt edicilik ve güvenirlik benzer.
  - Yazarlar kanıt kesinliğini "çok düşük" olarak değerlendiriyor.
- **Sunsundegui ve ark. 2026.** Perspect Med Educ, PMID 42039672. (özet kaydı)
  - 198 madde, 2 ve 3 çeldirici karşılaştırması. Zorluk, ayırt edicilik ve genel kalitede fark yok.
  - Madde yazım kusuru oranı 2 çeldiricili maddelerde %46, 3 çeldiricili maddelerde %60,2 (p=0,045).
- **Karşı görüş: Tweed 2019.** BMC Med Educ, PMID 31521151. (özet kaydı)
  - Beşten üç veya dörde inmenin kaliteyi bozmadığını kabul ediyor.
  - Ama klinik özgünlük için şık sayısının değişken, çoğu zaman 3-5'ten fazla olması gerektiğini savunuyor.

**"Tek en iyi cevap" biçimi.** NBME gerekçesi: yazarın niyetini tahmin zorunluluğunu ortadan kaldırır. Yanlış şıkların tamamen yanlış olması gerekmez, yazması daha kolaydır. Aynı vaka kökü farklı soru cümleleriyle madde setine dönüştürülebilir. (birincil)

**Kusurlu maddelerin etkisi: Tarrant & Ware 2008.** Med Educ, PMID 18230093. (özet kaydı)
- 10 hemşirelik sınavında maddelerin %47,3'ü kusurluydu.
- Yüksek başarılı öğrenciler sınırdaki öğrencilere göre kusurlu maddelerden daha çok zarar gördü.

### 2. Uzmanlık Düzeyi Klinik Akıl Yürütmeyi Ölçen Formatlar

### Script concordance test (SCT)

**Kaynaklar.**
- **Charlin ve ark. 2000.** "The script concordance test: a tool to assess the reflective clinician". Teaching and Learning in Medicine. (arama özeti)
- **Lubarsky, Charlin, Cook, Chalk, van der Vleuten 2011.** Med Educ, PMID 21401680. (özet kaydı)
  - Yayınlanmış çalışmalar SCT'yi belirsizlik altında klinik veriyi yorumlamayı ölçmek için destekliyor.
  - Geçerlik kanıtı bağlama göre değişiyor, her testte doğrulanmalı.
- **Lubarsky, Dory, Duggan, Gagnon, Charlin 2013.** AMEE Guide No. 75, Med Teach 35(3):184-93, PMID 23360487. (özet kaydı)
  - Üç özellik: kötü tanımlı klinik durum, gerçekçi seçenekler, uzman yanıt değişkenliğini hesaba katan puanlama.
  - Performans madde geliştirme kalitesine ve panel seçimine bağlı.
- **Dory, Gagnon, Vanpee, Charlin 2012.** Med Educ, PMID 22626047. (özet kaydı)
  - Güvenilir puan için yaklaşık 100 madde (25-30 vaka), madde analizinde %25'i atılarak.
  - Uzman paneli 10-20 kişi olmalı.
  - Yüksek riskli geçti-kaldı kararı için kanıt yetersiz.
- **Lubarsky ve ark. 2018.** "Examining the effects of gaming and guessing on SCT scores". Perspect Med Educ, PMID 29904900. (özet kaydı)
  - Rastgele tahmin gerçek katılımcılardan çok düşük puan veriyor (Z −3,6 ile −2,1).
  - "Hep 0 (orta) seç" stratejisi puanı şişiriyor (Z −2,2 ile −0,7).
  - Hangi 2018 makalesini kastettiğiniz kesin değil, en uygun eşleşme bu.
- **See, Tan, Lim 2014.** Med Educ, PMID 25307634. (özet kaydı)
  - 16 fellow ve 10 asistan, 16 uzmanla karşılaştırıldı. Cronbach alfa 0,79-0,89.
  - SCT bilgi puanıyla zayıf ilişkili.
  - Uç yanıtlardan kaçınmak, en düşük 10 puanlının z-skorunu en az 1 SD yükseltti.
- **Lineberry ve ark. 2019.** Med Educ, PMID 30779204. (özet kaydı)
  - 30/150 durumda (%20) uzmanlar önerilen eylemi normalde hiç düşünmeyeceğini söyledi.
  - Zaman içi tutarlılık düşüktü (kappa 0,33).
  - Uzmanlar başkalarının gerekçesini görünce %20 oranında yanıtını değiştirdi.
- **Custers 2018.** Perspect Med Educ, PMID 29904901. Başlık "The script concordance test: an adequate tool to assess clinical reasoning?". Bu bir editoryal, içeriği doğrulanamadı.

**Sonuç.** SCT'nin dayandığı ilke, yanıtın uzman panelinin dağılımına göre kısmi puanlanmasıdır. Tek doğru anahtarlı bir formatla doğrudan örtüşmez.

### Key-feature problems (KFP)

- **Page, Bordage, Allen 1995.** Acad Med, PMID 7873006. (özet kaydı)
  - "Key feature", klinik sorunun çözümünde kritik adımdır. KFP, hedefli sorular içeren klinik vakalardan oluşur.
- **Farmer & Page 2005.** Med Educ 39(12):1188-94. (arama özeti)
  - Pratik yazım rehberi: panel kurma, key feature tanımlama, yanıt formatı seçme, puanlama anahtarı, madde kalite incelemesi.
- **Bordage & Page 2018.** Adv Health Sci Educ, PMID 29777464. (özet kaydı)
  - 1984-Ekim 2017 arasında 457 yayın bulundu, 164'ü incelendi.
  - Birikmiş geçerlik kanıtı, yaklaşımın karar verme yapısını ve her eğitim düzeyinde kullanımını destekliyor.

### Extended matching questions (EMQ)

- **Case & Swanson 1993.** "Extended-matching items: a practical alternative to free-response questions". Teaching and Learning in Medicine. (arama özeti, ERIC kaydı EJ476067)
- **Case, Swanson, Ripkey 1994.** Acad Med, PMID 7916811. Beş şıklı ve EMQ formatlarının karşılaştırması. Özet alınamadı, sonuç rakamları doğrulanamadı.
- **Beullens ve ark. 2002.** Med Teach, PMID 12193322. (özet kaydı)
  - 100 EMQ yarım günde (4 saat) cevaplanabildi. Cronbach alfa 0,80.
  - Test puanı ile her yıl sınav toplamı arasında anlamlı ilişki var.
- **Taha ve ark. 2024.** Med Educ Online, PMID 39445670. (özet kaydı)
  - 19 çalışmalık sistematik derleme: EMQ geçerlik kanıtı raporlaması yetersiz.

### Seçmeli yanıt biçimlerine yakın kanıt

- **Cerutti ve ark. 2019.** BMC Med Educ, PMID 31215430. (özet kaydı)
  - Aynı kök için long-menu ile Type A (tek en iyi cevap) karşılaştırıldı.
  - Ayırt edicilik aynı. Long-menu daha zor: %71,45'e karşı %77,80 (p=0,0001).
  - Long-menu'de seçilen şıkların %54,4'ü Type A'da çeldirici olarak önerilmemişti.
- Schuwirth ve ark. 1996, Med Educ, long-menu'nün ilk bilgisayarlı kullanımı. (arama özeti)

### Dört şıklı biçime uyarlama: YAZARIN ÖNERİSİ (kaynak yok)

Bu bölümde kaynağa dayanan bir şey yok. Yukarıdaki bulgulardan çıkarılmış fikirler:
1. **KFP'den.** Her key feature için kapalı soru cümleli, 4 şıklı bir madde yaz. Şıklar aynı boyutta ("sonraki adım") ve homojen olsun.
2. **EMQ'dan.** Ortak şık listesini 4 şıka indir ve 2-3 kökü ona bağla. NBME'nin "en az üç makul çeldirici" uyarısı geçerli.
3. **SCT'den.** Kök "Bu yeni bulgu hipotezi nasıl etkiler?" biçimini alabilir. Yanıt panelle anahtarlanır. Uzmanlar uyuşmuyorsa madde atılır (Lineberry 2019 uzman değişkenliğini gösteriyor).
4. **Kaçınılacak tuzak.** Lubarsky 2018 ve See 2014'e göre "değişmez / orta" şıkkı tahmin stratejisine açıktır. Bu şık her maddede bulunmamalı.
5. **Kısıt.** Tek en iyi cevap formatı kısmi puanlamayı kaybettirir, SCT'nin ayırt edici özelliği budur.

### 3. Aralıklı Tekrar ve Test Etkisi

### Test etkisi

- **Larsen, Butler, Roediger 2009.** Med Educ, PMID 19930508. (özet kaydı)
  - 40 asistan (19 + 21), randomize. Test + geri bildirim, tekrarlı çalışmayla (review sheet) karşılaştırıldı.
  - 6. ayda doğru oranı %39'a karşı %26. Fark 13 puan, d=0,91, p<0,001.
  - Testler kısa yanıtlıydı.
- **Larsen, Butler, Roediger 2008.** "Test-enhanced learning in medical education". Med Educ, PMID 18823514. (özet kaydı)
  - Kısa yanıtlı testler çoktan seçmeliden daha etkili, geri bildirim etkiyi artırıyor.
- **Larsen, Butler, Roediger 2013.** Med Educ, PMID 23746156. (özet kaydı)
  - 47 birinci sınıf öğrencisi, 6. ay. Test, tekrarlı çalışmadan ve kendi kendine açıklamadan (self-explanation) daha etkili.
  - Rakamlar özet kaydında yok.
- **Larsen ve ark. 2013.** Adv Health Sci Educ, PMID 22618856. (özet kaydı)
  - 41 öğrenci. Standardize hastayla ve yazılı testle öğrenme, çalışmadan üstün. Klinik uygulamaya aktarım gösterildi.
- "Larsen 2013 (EM)" ile kastedilen makaleyi doğrulayamadım. Larsen 2015 AAN kurslarındaki çalışmanın (Neurology) yalnız başlığını gördüm, rakamları doğrulanamadı.
- **Roediger & Karpicke 2006.** Psychol Sci 17(3):249-55, PMID 16507066. (arama özeti)
  - 1 hafta sonra test grubu %61, tekrar okuma grubu %40. Kaynak, ikincil web sayfaları.
- **Rowland 2014.** Psychol Bull, PMID 25150680. Özet kaydı: ilk testin hatırlama olması tanımaya göre daha büyük fayda veriyor.
  - Genel etki g=0,50 (GA 0,42-0,58), 159 etki büyüklüğü, 61 çalışma. (arama özeti)
- **Adesope, Trevisan, Sundararajan 2017.** Rev Educ Res. (arama özeti)
  - 188 makale, 272 etki büyüklüğü. Test, yeniden çalışmaya göre g=0,51. Doldurucu veya hiç etkinlik karşısında g=0,93.
  - Çoktan seçmeli test +0,70, kısa yanıtlı +0,48. Bu, Larsen 2008'in "hatırlatma testi daha iyi" önerisinin tersi görünüyor.
- **Green, Moeller, Spak 2018.** BEME Guide 48, Med Teach, PMID 29390949. (özet kaydı)
  - 19 çalışma, 41 sonuç. Anlık öğrenme: 6 sonuçtan 5'i testi destekledi (SMD 0,09-0,44).
  - Kalıcılık: 23 sonuçtan 21'i destekledi (SMD 0,12-2,5). Aktarım: 7 sonucun tamamı destekledi (SMD 0,33-1,1).
- **Schmidmaier ve ark. 2011.** Med Educ, PMID 21988625. (özet kaydı) Karşı kanıt:
  - 80 tıp öğrencisi, 30 nefroloji kartı. 1 haftada tekrar testi, tekrar çalışmadan üstün (p<0,001).
  - 6 ayda genel hatırlama zayıf ve iki grup arasında fark yok.

### Aralıklı tekrar

- **Cepeda ve ark. 2006.** Psychol Bull, PMID 16719566. (özet kaydı)
  - 839 değerlendirme, 317 deney, 184 makale. En iyi aralık, tutma süresi uzadıkça uzuyor.
  - Tek bir "ideal aralık" rakamı çıkarmadım, doğrulanamadı.
- **Kerfoot ve ark. 2007, Med Educ.** PMID 17209889. (özet kaydı)
  - 133 öğrenciden 95'i bitirdi. Yıl sonu testinde aralıklı eğitim anlamlı üstünlük sağladı (p<0,001).
  - Etki büyüklüğü 6-8 ay önceki konularda 1,01, 9-11 ay önceki konularda 0,73.
- **Kerfoot ve ark. 2007, J Urol.** PMID 17382760. (özet kaydı)
  - 537 üroloji asistanı. Aralıklı grupta çevrimiçi test puanları daha yüksek (ANOVA p<0,001). Bolus grubunda zamanla doğrusal düşüş var (p=0,007).
  - Önemli sınır: kazanç, Üroloji Uzmanlık Eğitimi Sınavı (In-Service) puanlarına yansımadı.
- **Kerfoot 2010, J Urol.** PMID 20022032. (özet kaydı)
  - 62 üçüncü sınıf öğrencisi. Uyarlamalı sistem öğrenme verimliliğini %38 artırdı, sınav puanı benzer (p=0,37).
- **Kerfoot ve ark. 2010, J Am Coll Surg.** PMID 20800189. (özet kaydı)
  - 724 asistan. Aralıklı eğitimde uzun süreli puan artışı %15,2, web modüllerinde %3,4 (p<0,01). Verimlilik 4 kat.
- "2010 Ann Surg" tam eşleşmesini bulamadım. En yakınları: Kerfoot ve ark. 2009 Ann Surg, PMID 19387336 (rehber bilgisi, rakam alınmadı) ve Kerfoot & Baker 2012 Ann Surg, PMID 22664558. Sonuncusunda 63 ülkeden 1.470 katılımcı vardı, medyan başlangıç %48 ve bitiş %98 (özet kaydı).
- **Price ve ark. 2025.** Acad Med. (özet kaydı)
  - 26.258 aile hekimi ve asistan. 6. çeyrekte öğrenme %58,03'e karşı %43,20 (p<0,001). d=0,62 (arama özeti).
- **Maye & Hurley 2026.** Clin Teach 23(2). (özet kaydı)
  - 13 çalışma, 21.415 öğrenci. SMD 0,78 (GA 0,56-0,99).
- **Martinengo ve ark. 2024.** JMIR, PMID 39388234. (özet kaydı)
  - 23 çalışma. Aralıklı çevrimiçi eğitim, kitlesel eğitimden bilgide üstün.
  - Birleşik SMD 0,32 (GA 0,13-0,51, I²=%66) (arama özeti).

### Anki gözlemsel kanıt

- **Deng, Gluckstein, Larsen 2015.** Perspect Med Educ, PMID 26498443. (özet kaydı)
  - 72 öğrenci, regresyon. Her ek 445 tahta tarzı soru veya 1700 benzersiz Anki kartı, Step 1'de +1 puanla ilişkili.
  - Firecracker kartları öngörücü değil. Sınav kaygısı negatif öngörücü.
  - Nedensellik kurulmuyor.
- **Lu, Farhat, Beck Dallaghan 2021.** Med Sci Educ, PMID 34956708. (özet kaydı)
  - Anki kullanımı daha yüksek Step 1 ile ilişkili, tutarlı kullanım daha da yüksek.
  - Özette sayı yok, anket temelli.
- "Gandhi" adlı çalışmayı doğrulayamadım.

### Geri bildirim ve çeldirici okuma

- **Roediger & Marsh 2005.** JEP:LMC, PMID 16248758. (özet kaydı, tam metin açılamadı: sertifika hatası)
  - Çoktan seçmeli testin olumlu etkisi var, ama çeldirici sayısı arttıkça olumlu etki azalıyor ve yanlış cevap olarak lure üretimi artıyor. Yazarlar yanlış bilgi oluşabileceğini söylüyor.
  - Rakamlar Marsh, Roediger, Bjork & Bjork 2007 (Psychon Bull Rev 14(2):194-9) derlemesinden: test edilen maddede doğru oranı %63, edilmeyen maddede %40. Lure ile cevaplama %5'ten %12'ye çıktı. Geri bildirim yoktu, son test 5 dakika sonraydı. (birincil, derlemenin tam metni)
- **Fazio ve ark. 2010.** Mem Cognit, PMID 20516221. (özet kaydı)
  - Hem olumlu hem olumsuz test etkisi 1 hafta sonra da sürüyor.
- **Butler & Roediger 2008.** Mem Cognit 36(3):604-16, PMID 18491500. (birincil, tam metin)
  - 72 üniversite öğrencisi, 12 tarih metni, son test 1 hafta sonra, kısa yanıtlı (cued recall, zorunlu yanıt).
  - Doğru oranı: test yok %14, testli ama geri bildirimsiz %31, anında geri bildirim %45, gecikmeli geri bildirim %56.
  - Lure ile yanlış cevap (intrusion): test yok %16, geri bildirimsiz %24, anında %15, gecikmeli %14.
  - Geri bildirim, yanlış cevap üretimini testsiz taban çizgisine indirdi. Şık sayısı arttıkça intrusion doğrusal artıyordu (F(1,69)=5,30).
  - Doğru oran düşüşü anlamlı değildi (p=0,11, güç düşük).
- **Yanlış şık açıklaması.** Yalnız yanlış şıkları açıklamanın etkisini ölçen bir tıp çalışması bulamadım, doğrulanamadı. Elde olan, Butler & Roediger'in genel geri bildirim bulgusu.

### Uyarılar

- Test etkisi kanıtının büyük kısmı kısa yanıtlı testlerle. Çoktan seçmeli için Adesope daha büyük etki bildiriyor, Larsen 2008 ise tersini savunuyor.
- Tıp çalışmalarının çoğu tek merkezli, küçük örneklemli ve bilgiyi ölçüyor. Kerfoot J Urol 2007 ve Schmidmaier 2011 bulgularının "uzun vadede genellenmedi" yönünde olduğunu not edin.
- Rakamların çoğu özet kaydından. Karar vermeden önce tam metinden teyit gerekir.
---

## Bölüm 5 — Üretilmiş Soruların Kalitesi Ve Sık Reçete Hataları

### LLM ile Üretilen Tıp MCQ'leri ve Antibiyotik Hataları: Literatür Taraması

Not: Bağlantıları WebFetch ile açtım, ama sayfa metni küçük bir özetleyici modelden geçti. Bu yüzden "birincil sayfa" demek, makale özetinin sayfadan okunduğu anlamına gelir. Birçok yayıncı sayfası 403 verdi veya çerez duvarına takıldı. Bunlar "(arama özeti)" olarak işaretlendi.

### A. LLM ile MCQ Üretiminin Kalitesi

### A1. Hata ve kusur oranları

- **Cheung ve ark. 2023, PLoS ONE.** ChatGPT-3.5 ile üretilen 50 soru, 50 insan sorusuyla karşılaştırıldı. Beş uzman değerlendirdi. Fark yalnızca "relevans" puanında çıktı (7,56 ile 7,88, p=0,04). 50 soru 20 dakikada üretildi, insanlar 211 dakikada yazdı. Sınırlılıklar: öğrenci verisi yok, yinelemeli düzeltme yok. Yayına 27 Haziran 2025 tarihli bir düzeltme eklenmiş, içeriğine ulaşamadım. [PLoS ONE](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0290691) (birincil sayfa). Düzeltme: doğrulanamadı.
- **Klang ve Artsi, 2023, BMC Med Educ.** GPT-4 ile 210 soruluk sınav üretildi, uzmanlar kör değerlendirdi. 1 soru (%0,5) yanlış, %15 soru revizyon gerektirdi. Hatalar: eski terminoloji, yaşa, cinsiyete ve coğrafyaya duyarsızlık, eleme tabanlı sorular. [BMC Med Educ](https://bmcmededuc.biomedcentral.com/articles/10.1186/s12909-023-04752-w) (arama özeti).
- **Artsi ve ark. 2024, BMC Med Educ 24:354.** Sistematik derleme, 8 çalışma. Beşi LLM'lerin sınava uygun soru üretebildiğini gösterdi. [Springer](https://link.springer.com/article/10.1186/s12909-024-05239-y) (arama özeti).
- **Ngo ve ark. 2024, Academic Pathology 11:100099.** ChatGPT-3.5 ile immünoloji dersi için 60 soru üretildi. Soru, doğru cevap ve açıklama birlikte doğru olanlar yalnızca %32 (19/60). %25'inde cevap yanlış veya yanıltıcıydı. Yanlış şıklar için açıklama çoğu zaman hiç verilmedi. Kıyak bir mektupta bunun zayıf prompttan (tek satırlık komut) kaynaklandığını savundu, rakam vermedi. [Ngo arama özeti](https://www.academicpathologyjournal.org/article/S2374-2895(23)00031-3/fulltext), [Kıyak mektubu, PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11178968/) (birincil sayfa).
- **Kıyak ve Emekli 2024, Postgrad Med J 100:858.** 23 çalışmalık hızlı derleme. Bildirilen kullanılamaz veya yanlış madde oranları: %60 (Ayub, dermatoloji), %37 (Doggett, son sınıf), %21 (Doggett, preklinik), %16 (Laupichler, kısmen veya tamamen yanlış şık), %15 ve %1 (Klang ile örtüşüyor). Yazarlar sınavlarda doğrudan kullanılmamasını ve titiz uzman incelemesini öneriyor. [PMJ](https://academic.oup.com/pmj/article/100/1189/858/7688383) (birincil sayfa). Oranlar çalışmadan çalışmaya çok oynuyor. Prompt ve konu farkı bunu açıklıyor olabilir.
- **Law ve ark. 2025, BMC Med Educ (JAMA Netw Open değil).** ChatGPT-4o ile 100 soru, 100 uzman sorusuyla yüksek riskli bir lisans sınavında karşılaştırıldı. 24 hekim sınava girdi. Uzman incelemesinde yapay zekâ soruları şunlarda daha kötüydü:
  - Olgusal yanlış: %6 ve %4.
  - Alakasızlık: %6 ve %0.
  - Uygunsuz zorluk: %14 ve %1.
  - Tekrarlanan soru: %14 ve %7.
  - Madde yazım kusuru: %37 ve %35 (fark yok).
  - Optimal ayırt edicilik: %38 ve %51.
  - Yapay zekâ soruları çoğunlukla "hatırla/anla" düzeyindeydi.
  - Üretim süresi 24,5 ve 96 kişi-saat. Yazarlar "insan incelemesi şart" diyor.
  [PMC11806894](https://pmc.ncbi.nlm.nih.gov/articles/PMC11806894/) (birincil sayfa).
- **Lopiano ve ark. 2026, Cureus.** ChatGPT-4 ile 510 soru üretildi. İlk 10 prompt için doğruluk %80 (240/300), değiştirilmiş 7 prompt için %70,5 (148/210). Üst düzey soru oranı %7,7 iken %41'e çıktı. Stem ile şıklar arasında kelime tekrarı %15 (ipucu riski). Dil bilgisi >%99. [PMC13189216](https://pmc.ncbi.nlm.nih.gov/articles/PMC13189216/) (birincil sayfa).
- **Riehm ve ark. 2026, PLoS ONE 21(1):e0340277.** 15 çalışmalık ağ meta-analizi. GPT-4, insanla relevans, açıklık ve çeldirici kalitesinde fark göstermedi (örn. çeldirici MD −0,10; GA −0,24 ile 0,04). Llama 2 belirgin kötüydü (çeldirici MD −1,50), GPT-3.5 de GPT-4'ten kötüydü. Birleşik doğruluk %73. Kanıt kesinliği "çok düşük", halüsinasyon nedeniyle insan doğrulaması şart. Çalışmaların %87'si uzman paneli kullanmış. [PLoS ONE](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0340277) (birincil sayfa).
- **Wu ve ark. 2025, Medical Teacher 47(12).** 124 madde kör analizde karşılaştırıldı: GPT-4 40, acemi yazar 39, uzman yazar 45. GPT-4 uzman düzeyiyle benzer çıktı. Anahtar öğrenme noktaları verilince kalite arttı. [T&F](https://www.tandfonline.com/doi/abs/10.1080/0142159X.2025.2505122) (arama özeti).
- **Gholami ve ark. 2025, JAMA Ophthalmology** (Xiao 2026'daki yoruma göre). GPT-4o 64 soru üretti, insan 57. Yüzeysel kalite eşitti. "Hiçbiri" şıkkı eklenince yapay zekâ modellerinin performansı belirgin düştü. Değerlendiriciler arası uyum düşüktü. Sistematik klinik doğruluk değerlendirmesi yapılmamış. Orijinal makaleyi açmadım. [Xiao 2026 yorumu, PMC13349726](https://pmc.ncbi.nlm.nih.gov/articles/PMC13349726/) (birincil sayfa, ikincil kaynak).

### A2. Çeldirici kalitesi ve uydurma kaynak

- Çeldirici kalitesi GPT-4'te insanla benzer, GPT-3.5 ve Llama 2'de düşük (Riehm 2026, yukarıda).
- Bir arama özeti, ChatGPT sorularında en az bir çeldiricinin makul olmadığı madde oranını %20-23 olarak verdi. Kaynağı belirsiz, **doğrulanamadı**.
- **Kaynak alıntısı uydurma:** Walters ve Wilder 2023'te 42 konuluk literatür taramasında GPT-3.5 atıflarının %55'i, GPT-4'ün %18'i uydurma çıktı. Gerçek atıfların %43 ve %24'ünde esaslı hata vardı. Bu bir soru üretimi çalışması değil. Ama modelden `kaynak` (dosya, sayfa, alıntı) üretmesini istemenin riskini gösteriyor. [Sci Rep 13:14045](https://www.nature.com/articles/s41598-023-41032-5) (arama özeti).
- Bhayana 2024 (Radiology) soru üretmiyor, GPT'nin radyoloji MCQ'lerini cevaplamasının tutarlılığını ölçüyor. Aynı soruya üç denemede cevap uyumu zayıf, yanlış cevaplarda sıkça aşırı özgüven var. Üretim kalitesi kanıtı olarak kullanılamaz. [Radiology](https://doi.org/10.1148/radiol.241173) (arama özeti).
- Indran 2024 (Medical Teacher 46(8)) "Twelve tips" rehberidir, hata oranı ölçmüyor. Han 2024 ve Cross 2025 için eşleşen, doğrulanabilir bir MCQ üretim çalışması bulamadım: **doğrulanamadı**.

### A3. Hangi denetimler işe yarıyor

- **Prompt ve kaynak metni:** Kıyak ve Emekli'ye göre sınav biçimi (NBME/USMLE), kimlik atama ve kaynak metin verme prompt kalitesini artırıyor. "4 şıklı 4 soru yaz" gibi belirsiz promptlar uygunsuz içerik üretiyor (PMJ 2024, yukarıda). Wu 2025 ve Lopiano 2026 de prompt iyileştirmesinin etkisini gösteriyor.
- **RAG (kaynağa dayandırma):** Doğrudan MCQ üretimini ölçen sağlam bir tıp çalışması bulamadım. İlgili kanıtlar yalnızca soru cevaplama içindir:
  - Mikrobiyoloji MCQ cevaplamada RAG, zayıf performansı toparlıyor. [PMC11898693](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11898693/) (arama özeti).
  - Tıpta RAG'in geri getirdiği pasajlar zorunlu ifadelerin yalnızca %33'ünü (USMLE tarzı sorularda %26) kapsıyor. [Arxiv 2511.06738](https://arxiv.org/pdf/2511.06738) (arama özeti).
  - Yani RAG tek başına yeterli değil.
- **İkinci model/ajan hakemliği:** Agent tabanlı kalite iyileştirme çalışması var (PubMed 42175303). Uzman değerlendirmesi, özellikle stem'lerde belirgin iyileşme bildiriyor. Sayfayı açamadım, ayrıntı **doğrulanamadı** (arama özeti).
- **ChatGPT-4 ile MCQ gözden geçirme** (Iembo ve ark. 2026, Sci Rep): 36 soru, 38 kriter. Eğitimli iç değerlendiriciler 28/36 soruda iyileşme gördü (p<0,001). 10 dışarıdan eğitimci fark görmedi (p=0,325). Model üst düzey bilişsel talebi artırmakta zorlandı. [PMC13365500](https://pmc.ncbi.nlm.nih.gov/articles/PMC13365500/) (birincil sayfa).
- **NBME kural listesiyle otomatik kontrol:** Lopiano 2026, 15 NBME parametresiyle elle puanlama yaptı. Otomatik bir NBME doğrulayıcının başarısını ölçen çalışma bulamadım: **doğrulanamadı**.
- **İnsan uzman oranı:** Bulunan her çalışma, yüksek riskli kullanımda uzman incelemesini zorunlu görüyor. Yüzde kaçının örneklenmesi gerektiğini veren çalışma yok. Law 2025'te 100 sorunun tümü uzman incelemesinden geçti.

### A4. Her yanlış şık için açıklama üretmek

- Ngo 2024'te model yanlış şık açıklamalarını sıkça atladı (yukarıda).
- Kabul görmüş yönde: GPT-4 rationale çalışması (BMC Med Educ 2025). Sekiz ders başkanı 80 soruyu değerlendirdi. GPT-4 ilk denemede 75/80 (%93,8) soruyu doğru cevapladı. Gerekçeler %77,5 "çok doğru", %83,8 "çok net", %93,8 "çok uygun". %88,3'ü az değişiklikle veya değişiklik olmadan kullanılabilir. Bu çalışma mevcut insan yazımı soruların açıklamasıdır, kendi ürettiği sorunun açıklaması değildir. [PMC11877964](https://pmc.ncbi.nlm.nih.gov/articles/PMC11877964/) (arama özeti).
- Sonuç: yanlış şık başına hata oranını doğrudan ölçen bir çalışma bulamadım. Hata oranı, soru ve cevap doğru olsa bile açıklama düzeyinde ayrıca denetlenmeli.

### A5. Quizloop için çıkarım

- Beklenen kullanılamaz veya yanlış oran, iyi prompt ve GPT-4 sınıfı model için kabaca %1-6 olgusal yanlış ve %15-37 revizyon aralığında (Klang, Law, Doggett). Zayıf prompt veya GPT-3.5 için çok daha kötü (%25-68, Ngo).
- Üst düzey (uygulama düzeyi) klinik muhakeme sorusu üretimi hâlâ zayıf alan. Antibiyotik çeldirici ve vaka soruları tam bu tür.
- Uydurma `kaynak` riski gerçek. Her alıntı birincil metne karşı otomatik doğrulanmalı.

### B. Antibiyotik Reçeteleme Hataları (Çeldirici Ham Maddesi)

Her maddenin son cümlesi "çeldirici kullanımı"dır.

1. **Ayaktan gereksiz antibiyotik.** Ayaktan oral antibiyotik reçetelerinin yaklaşık %30'u uygunsuz olabilir (506/1000 nüfusun 153'ü). Solunum yolu durumlarında 221 reçetenin yalnızca 111'i uygun. Faringitte erişkinlerin %72,4'üne antibiyotik verilmiş, streptokokal enfeksiyon yaklaşık %18. Fleming-Dutra, JAMA 2016. [JAMA](https://jamanetwork.com/journals/jama/fullarticle/2518263) (birincil sayfa). Viral ÜSYE, bronşit veya "ateş = antibiyotik" vakasında "amoksisilin-klavulanat başla" şıkkını makul ama yanlış çeldirici yap.
2. **Hastanede uygunsuz kullanım.** KAP, İYE, FQ ve IV vankomisin tedavilerinin %55,9'u kayıtla desteklenmiyor (KAP'ta %79,5). Nedenler: uzun süre, kılavuz dışı seçim, enfeksiyon belirtisi veya mikrobiyolojik kanıt yokluğu. Magill, JAMA Netw Open 2021. [JAMA Netw Open](https://jamanetwork.com/journals/jamanetworkopen/fullarticle/2777635) (arama özeti). Kanıt göstermeyen hastada "geniş spektrumlu tedaviyi sürdür" şıkkını çeldirici yap.
3. **Advers olay yükü.** 1.488 hastanın %20'sinde en az bir antibiyotik ilişkili advers olay, %19 rejim klinik olarak gereksiz. Gereksiz rejimlerin %20'sinde advers olay var. %4'ünde 90 günde C. difficile (en çok 3. kuşak sefalosporin, sefepim, FQ ile). Tamma, JAMA Intern Med 2017. [JAMA IM](https://jamanetwork.com/journals/jamainternalmedicine/fullarticle/2630756) (birincil sayfa). "Ek bir ilaç zararsızdır" mantığını çürüten sorularda çeldirici olarak "en güvenli seçenek geniş spektrumlu ajandır" kullan.
4. **Çift anaerob kapsama.** VA hastanelerinde metronidazol gün-tedavisinin %23,4'ü kaçınılabilir. Eşlik eden ajanın %56,8'i piperasilin-tazobaktamdı. CDC Core Elements de bunu tekrarlayan tedavi olarak işaretliyor. [JAC 2012](https://academic.oup.com/jac/article-abstract/67/6/1537/692374) (arama özeti). Karın içi enfeksiyonda "pip-tazo + metronidazol" şıkkı klasik çeldiricidir.
5. **Süre fazlalığı, hastane pnömonisi.** 43 Michigan hastanesi, yaklaşık 6.500 hasta: %67,8 fazla süre aldı, fazlanın %93,2'si taburculukta yazılan antibiyotikten geliyordu. Fazla her gün %5 daha çok advers olay, daha iyi sonuç yok. Vaughn, Ann Intern Med 2019. [ACP](https://www.acpjournals.org/doi/abs/10.7326/m18-3640) (arama özeti). "10 günlük kür" şıkkını, klinik olarak stabil KAP vakasında çeldirici yap.
6. **Kısa kür kanıtları, pnömoni.** Klinik stabilite sonrası 3 gün β-laktam, 8 güne eşdeğer (noninferior). Dinh, PTC, Lancet 2021. [Lancet](https://www.thelancet.com/article/S0140-6736(21)00313-5/fulltext) (arama özeti). Hastane pnömonisi veya VAP için kılavuz 7 gün öneriyor (IDSA/ATS 2016). [CID](https://academic.oup.com/cid/article/63/5/e61/2237650) (arama özeti). Kullanımı: "14 gün" şıkkı.
7. **Kısa kür, bakteriyemi.** BALANCE (Daneman ve ark., NEJM 20 Kasım 2024): 7 gün, 14 güne 90 günlük mortalitede noninferior. 3.631 hasta randomize, S. aureus gibi bazı gruplar çalışma dışında olabilir (dışlama ayrıntısı doğrulanamadı). [NEJM](https://www.nejm.org/doi/full/10.1056/NEJMe2414037) (arama özeti). Yahav 2019 (CID): komplikasyonsuz gram-negatif bakteriyemide 7 gün, 14 güne noninferior (birincil sonuç %45,8 ve %48,3). Kullanımı: "bakteriyemi, 14 gün" şıkkı. Dikkat: kontrolsüz odak veya klinik stabilitesizlik bu kuralı bozar, çeldirici olarak "7 gün yeter" de yazılabilir.
8. **Kısa kür, piyelonefrit.** Kadınlarda siprofloksasin 7 gün, 14 güne eşdeğer: kısa dönem kür %97 ve %96, uzun dönem %93 ve %93. Sandberg, Lancet 2012. [Lancet](https://www.thelancet.com/article/S0140-6736(12)60608-4/fulltext) (arama özeti). Erkeklerde ateşli İYE'de 7 gün kısa vadede 14 günden aşağı (%86 ve %98), uzun takipte noninferior. van Nieuwkoop, BMC Med 2017. [BMC Med](https://bmcmedicine.biomedcentral.com/articles/10.1186/s12916-017-0835-3) (arama özeti). Erkek hastayla "7 gün" şıkkı iyi bir çeldirici.
9. **Asemptomatik bakteriüri.** IDSA 2019 yalnızca gebelerde ve invaziv ürolojik işlem öncesinde tarama ve tedavi öneriyor. Sağlıklı kadın, işlevsel olarak zayıf yaşlı, <30 gün sonda ve böbrek dışı solid organ nakli hastalarında önermiyor. Nicolle, CID 2019. [CID](https://academic.oup.com/cid/article/68/10/e83/5407612) (arama özeti). Kullanımı: "idrar kültürü pozitif, belirtisiz yaşlı hastaya siprofloksasin" şıkkı.
10. **Trakeal koloni ve VAT.** IDSA/ATS 2016, ventilatör ilişkili trakeobronşitte antibiyotik vermemeyi öneriyor (zayıf öneri, düşük kanıt). Kullanımı: "trakeal aspirat pozitif, ateşsiz, akciğer grafisi temiz hasta, antibiyotik başla". Açık yara sürüntüsü için ayrı bir kılavuz kaynağı bulmadım: **doğrulanamadı**.
11. **Vankomisin + pip-tazo AKİ.** Vankomisin + pip-tazo, vankomisin tek başına, vankomisin + sefepim/karbapenem ve pip-tazo tek başına karşısında AKİ olasılığını artırıyor (Luther, Crit Care Med 2018, CID değil). [LWW](https://journals.lww.com/ccmjournal/Fulltext/2018/01000/Vancomycin_Plus_Piperacillin_Tazobactam_and_Acute.2.aspx?generateEpub=Article%7Cccmjournal%3A2018%3A01000%3A00002%7C%7C) (arama özeti). ACORN (JAMA 2023, 2.511 hasta): sefepim ile pip-tazo arasında AKİ veya ölüm açısından fark yok (OR 0,95; GA 0,80-1,13), sefepimde nörolojik disfonksiyon biraz fazla. [Kidney News](https://www.kidneynews.org/view/journals/kidney-news/16/2/article-p26_15.xml) (arama özeti). Kullanımı: böbrek riski yüksek hastada "vankomisin + pip-tazo" şıkkı. ACORN sonrası "pip-tazo kesin zararlı" ifadesinden kaçın.
12. **Vankomisin izlemi.** 2020 ASHP/IDSA/PIDS/SIDP kılavuzu, ciddi MRSA enfeksiyonunda tabandan (trough) AUC/MIC 400-600'e geçti. Amaç etkinliği korurken nefrotoksisiteyi azaltmak (Rybak 2020). [Kaynak](https://www.uspharmacist.com/article/optimizing-vancomycin-efficacy-and-reducing-nephrotoxicity-1) (arama özeti). Kullanımı: "hedef trough 15-20" şıkkı eski pratik çeldiricidir.
13. **Sefepim nörotoksisitesi.** Payne, Crit Care 2017 sistematik derlemesi: nörotoksisite doza uygun ayarlamaya rağmen de oluşabiliyor. Bir arama özeti "%26" dedi, başka bir özet "%25'e kadar" dedi, tutarsız: **kesin yüzde doğrulanamadı**. [Kaynak](https://knowledgeconnection.mainehealth.org/mmc/423/) (arama özeti). Kullanımı: böbrek yetmezliğinde doz ayarlamadan sefepim.
14. **Penisilin alerji etiketi.** Penisilin-sefalosporin çapraz reaktivitesi yaklaşık %2 (eskiden %8 sanılırdı). IgE aracılı alerji zamanla geçer, 10 yılda %80 tolerans gelişir. Shenoy, JAMA 2019. [PubMed](https://pubmed.ncbi.nlm.nih.gov/30644987/) (arama özeti). Etiketli hastalarda MRSA için aHR 1,69, C. difficile için 1,26 (Blumenthal, BMJ 2018). [PMC6019853](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6019853/) (arama özeti). Kullanımı: düşük riskli öykülü hastada "tüm β-laktamlar kontrendike, vankomisin ver" şıkkı.
15. **IV→oral geçiş gecikmesi.** OVIVA (Li, NEJM 2019): kemik ve eklem enfeksiyonunda ilk 6 haftada oral, IV'ye noninferior (tedavi başarısızlığı %13,2 ve %14,6), hastanede kalış 11 ve 14 gün. [PubMed](https://pubmed.ncbi.nlm.nih.gov/31373271/) (arama özeti). Kullanımı: "taburcu olana kadar IV'ye devam" şıkkı.
16. **Gereksiz FQ.** FDA 2016: akut bakteriyel sinüzit, kronik bronşit alevlenmesi ve komplike olmayan İYE'de başka seçenek yoksa FQ kullanılmamalı (tendinit, tendon rüptürü, nöropati, merkezi sinir sistemi etkileri). [FDA](https://cacmap.fda.gov/drugs/drug-safety-and-availability/fda-drug-safety-communication-fda-updates-warnings-oral-and-injectable-fluoroquinolone-antibiotics) (arama özeti). Kullanımı: komplike olmayan sistitte levofloksasin.
17. **C. difficile testi.** Müshil kullananlarda veya 24 saatte 3'ten az gevşek dışkıda test önerilmiyor. Asemptomatik kolonizasyon çoğunlukla tedavi edilmez. Uygunsuz test ve tedavi %15-41 (IDSA/SHEA 2017'ye dayandırılmış arama özeti, birincil rehber açılmadı). Kullanımı: laksatif sonrası tek sulu dışkıda NAAT pozitifliğini tedavi etme.
18. **Candida kan kültürü.** IDSA 2016: non-nötropenik her kandidemide ilk haftada dilate göz dibi muayenesi, günlük veya gün aşırı kontrol kan kültürü, mümkünse katater çıkarma. [Rehber](https://www.idsociety.org/practice-guideline/candidiasis/) (arama özeti). Kullanımı: "tek pozitif Candida kültürü kontaminasyondur" veya "kontrol kültürü gerekmez" şıkkı.
19. **S. aureus bakteriyemisi.** Standart paket: IV uygun tedavi, kontrol kültürleri, ekokardiyografi, kateter çıkarma, süre, ID konsültasyonu. ID konsültasyonu 30 ve 90 günlük mortaliteyi ve nüksü azaltıyor, bundle uyumunu artırıyor (çeşitli retrospektif kohortlar). [PMC9603189](https://pmc.ncbi.nlm.nih.gov/articles/PMC9603189/) (arama özeti). Kullanımı: "kan kültürü bir kez negatifleşti, 7 gün oral" ve "tek pozitif S. aureus kontaminasyon" şıkları.
20. **Sepsis zamanlaması.** SSC 2021: şok olasılığı veya yüksek sepsis olasılığında ilk saat içinde, şoksuz olası sepside 3 saat içinde antimikrobiyal. Seymour, NEJM 2017 (49.331 hasta): ED girişinden antimikrobiyale her ek saat hastane içi mortalite olasılığını 1,04 kat artırıyor. [Springer](https://link.springer.com/article/10.1007/s00134-021-06506-y), [Seymour](https://www.researchgate.net/publication/317077579_Time_to_Treatment_and_Mortality_during_Mandated_Emergency_Care_for_Sepsis) (arama özeti). Kullanımı: "önce kültür sonucunu bekle", "önce görüntüleme" şıkkı.
21. **Türkiye.** Türk hastanelerinde antibiyotik nokta yaygınlığı %48 (GA 43-54). Uygunsuz kullanım çalışmaya göre %20 (Ankara Şehir Hastanesi), %44,3 (üniversite hastanesi), çocuk hastanelerinde %46,7. En sık neden gereksiz kullanım (%52,5), en sık ilaç 3. kuşak sefalosporin (%36). [J Chemother 2021](https://www.tandfonline.com/doi/full/10.1080/1120009X.2021.1888031), [PLoS ONE](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0296900) (arama özeti). Türkiye OECD'de birinci basamakta en çok antibiyotik kullanan ülke. 2011'de reçetelerin %34,94'ünde antibiyotik varken 2019'da %23,87'ye düştü. [ResearchGate](https://www.researchgate.net/publication/350600459_Turkiye'de_Antibiyotik_Tuketim_Miktarinin_ve_Birinci_Basamak_Saglik_Hizmetlerinde_Antibiyotik_Receteleme_Uygulamalarinin_OECD_Ulkeleri_ile_Karsilastirmali_Olarak_Degerlendirilmesi) (arama özeti). Viral ÜSYE'de uygunsuz kullanım %40-50 şeklinde bir kaynakta geçiyor ama birincil kaynağı belli değil: **doğrulanamadı**. Kullanımı: ÜSYE ve 3. kuşak sefalosporin senaryoları Türkiye için gerçekçi.

### B-Doğrulanamayan veya hiç aranmayan konular

- IDSA/SHEA 2016 stewardship rehberi (Barlam), CDC Core Elements ana belgesi, Dellit 2007: doğrudan açılmadı.
- Nitrofurantoin/fosfomisin yanlış kullanımı: kaynak aranmadı.
- Kan kültürü CoNS kontaminasyonunun tedavisi: kaynak aranmadı.
- Aminoglikozit doz hataları ve de-eskalasyon (kültüre göre daraltmama): kaynak aranmadı.
- Gereksiz anti-pseudomonal/anti-MRSA kullanımı: yalnızca Magill 2021'in genel bulgusu var.
- Spivak 2017 adıyla bildirilen "Measuring Appropriate Antimicrobial Use" aslında Spivak, Cosgrove, Srinivasan, **CID 63(12), Aralık 2016**. Ana bulgu: tutarlı bir uygunluk tanımı yok. [CID](https://academic.oup.com/cid/article/63/12/1/2282817) (arama özeti).

Bu maddeler için Quizloop'ta kullanmadan önce birincil kaynak ayrıca doğrulanmalı.