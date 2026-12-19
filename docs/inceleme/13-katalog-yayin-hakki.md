# Katalog Yayın Hakkı İncelemesi

Tarih: 2026-10-10. Kapsam: arapca, ingilizce, antimikrobiyal (beş parça), temel-yogun-bakim.
Yöntem: yalnız depoda yazan. İnternete çıkılmadı. Hukuki görüş değildir; depodaki kayıtların özetidir.
Yol kısaltmaları: K = `docs/kararlar/`, I = `docs/inceleme/`, D = `docs/danisma/`, M = `modules/`.

## Hüküm Tablosu

| Modül | Hüküm | Şart ya da Neden |
| --- | --- | --- |
| arapca | Şartla Yayınlanabilir | Kaynaklar CC BY-SA 4.0 (K/0027:15-17). Modülde atıf ve lisans yok (M/arapca/module.json:11-12 yalnız ad geçer); atıf, SA ve lisans notu eklenmeli. |
| ingilizce | Belirsiz | Omurganın %78'i CEFR-J: CC değil, yazılı izin yok (PLAN:875, D/011-elestiri:13,41). Karar "yayım yok" (K/0023:22-24). Modülde atıf yok. |
| antimikrobiyal-1..5 | Yayınlanmamalı | Karar "dağıtılmaz" (K/0022:13). Telifli/all-rights-reserved rehberlerden uzun alıntı taşır (I/09:74); WHO NC-SA (I/11:20). |
| temel-yogun-bakim | Yayınlanmamalı | Tek telifli kitap (TÜYUD 2022); depoda yayın izni kaydı yok. Karar kaydı yok. 343 soru kitaptan alıntılı. |

## Arapça (`arapca`, 0.1.4, 8.272 kayıt)

Kaynaklar ve lisanslar (K/0027:13-17):
- Wiktionary Arapça girişleri (Kaikki dökümü): CC BY-SA 4.0. Harekeli biçim, okunuş, tür, İngilizce açıklama, örnek cümle.
- Vikisözlük Arapça girişleri (Kaikki): CC BY-SA 4.0. Türkçe karşılık önerisi.
- FrequencyWords 2018 ar_50k (OpenSubtitles): kod MIT, içerik CC BY-SA 4.0. Yalnız sıklık sırası.
- KELLY (CC BY-NC-SA) bilerek dışarıda bırakıldı, gerekçe AGPL ile çakışma (K/0027:24-26). Doğru karar, katalog için de geçerli.
- Kural dosyaları (`sources/arapca/dilbilgisi/*.md`) ve Wiktionary'de örneği olmayan 6.201 kartın cümlesi ajan üretimi (K/0027:37-39); dış lisansı yok, kendi eserimiz.

Şartlar:
- Atıf (BY) ve aynı lisansla paylaşma (SA) şartı var; ticari olmama şartı yok (depoda NC kaydı yok).
- Modülde atıf: kısmi. `M/arapca/module.json:11-12` kaynak başlığında "Wiktionary ... Kaikki.org ... FrequencyWords" adı geçer; lisans adı, yazarlar ya da bağlantı yok. 7.360 kelime sorusunun `source.file` alanı "Wiktionary Arapça girişleri" diye başlar (blok taraması). "CC BY-SA" ifadesi modüllerde hiç geçmiyor (`CC BY` sayımı 0).
- Uzun alıntı/görüntü: yok. Sayfa görüntüsü yok; kaynak alıntısı ortalama 6, en çok 41 sözcük (blok taraması). Örnek cümlelerin bir kısmı klasik metinlerden (K/0027:48).

Açık sorular:
- SA, modülün tamamına mı yoksa yalnız Wiktionary türevi kartlara mı bulaşır? Depoda hukuki değerlendirme yok. Yalnız kartları CC BY-SA, kural sorularını ayrı lisanslamak depoda tartışılmamış.
- Modül lisansı AGPL-3.0-or-later ile (PLAN:24) CC BY-SA 4.0 birlikte nasıl durur? Depoda kayıt yok.
- Kaikki adresi sürümsüz; özetler `kaynak.ts` içinde (K/0027:19).

## İngilizce (`ingilizce`, 0.3.3, 12.502 kayıt)

Kaynaklar ve lisanslar (K/0023:38-50; PLAN:873-885; I/04:7-10):
- CEFR-J Vocabulary Profile 1.5: CC değil. README: "ticari dahil, ücretsiz, atıfla kullanılabilir" (I/04:7, PLAN:875). Telif Tono Lab (TUFS). Omurganın %78'i (7.799/9.935) bu listeden (D/011-elestiri:41).
- Octanove C1/C2 1.0: CC BY-SA 4.0 (I/04:8).
- CEFR-J Grammar Profile 2018: CEFR-J şartları (I/04:9).
- Open English WordNet 2025: CC BY 4.0 (PLAN:877).
- Wiktionary Türkçe girişleri (Kaikki): CC BY-SA 4.0 (PLAN:878). Kaikki sitesinde lisans cümlesi bulunamamış (I/04:10).
- ipa-dict en_US: MIT (K/0023:96).
- Tatoeba (CC BY 2.0 FR) planda var (PLAN:879); hatta kullanıldığına dair kayıt: depoda kayıt yok.
- wordfreq (CC BY-SA 4.0, PLAN:884) planlandı; modülde kullanıldığına dair kayıt yok.

Şartlar:
- CEFR-J atıf cümlesi zorunlu (K/0023:48). Octanove, Wiktionary: BY ve SA. OEWN: BY. Ticari olmama şartı koyan kaynak kullanılmamış (MUSE, MorphoLex NC olarak elenmiş, I/04:12,23).
- Modülde atıf: yok. `M/ingilizce/module.json` kaynak başlığı CEFR-J, OEWN adlarını sayar; "Tono" cümlesi, lisans adı yok (modülde "Tono" araması 0 sonuç). Kelime sorularının kaynak satırı "WordNet (Open English WordNet 2025)" adını taşır (9.896 soru), atıf cümlesi yok.
- Uzun alıntı: yok. Kaynak alıntısı ortalama 11, en çok 53 sözcük; kural dosyalarından (ajan üretimi). Örnek cümleler WordNet'ten; çevirisi yok (K/0023:96).

Açık sorular:
- Sahip yayım kararını verdi: "yayımlamıyacağız" (K/0023:22-24, PLAN:887-888). Bu karar katalogla çelişir. Karar değişirse risk açıkça kayıtlı: omurganın %78'i CC olmayan listeye dayanır (PLAN:959-960).
- Tono Lab izin mektubu ve "B planı" düştü (K/0023:23). CEFR-J'nin SA ile birleşip birleşemeyeceği depoda yanıtsız (I/04:39).
- Atıf cümlesi paket içine konmamış (D/011-elestiri:13, "yalnız README cümlesi").

## Antimikrobiyal (`antimikrobiyal-1-temel` .. `5-ozel-etkenler`, 5.761 soru)

Kaynaklar: `sources/antimikrobiyal/belgeler.yaml` (yaklaşık 120 belge; kaynak başına lisans alanı yok, yalnız `not`).
Soru sayıları: 904 / 1.054 / 1.533 / 1.303 / 967.

Depoda kayıtlı lisans durumları:
- IDSA kılavuzları: tüm hakları saklı; yazılım ürününe katma açıkça yasak (I/09:22, :74). Modülde en çok kullanılan kaynaklardan (ör. `idsa-amr-gram-negatif-2026`, 4. parçada 210 soru; `idsa-kandidiyaz-2016`, 5. parçada 135).
- EUCAST tabloları: "© EUCAST 2026. All rights reserved"; alıntı/dağıtım için yazılı izin gerekir (I/09:28). `eucast-bp-16.1-xlsx` 1. parçada 53 soru.
- ESC 2023 endokardit: "personal and educational use only", yazılım ve yapay zekâ hükmü (I/09:48; D/013-elestiri:51). Not: `belgeler.yaml` listesinde ESC 2023 id'si bulunmadı; modülde kullanıldığına dair kayıt: doğrulanmadı.
- ESCMID MDR-GN 2022: Elsevier okuma lisansı, CC yok (I/09:25).
- WHO AWaRe kitabı 2022 ve sınıflama 2025: CC BY-NC-SA 3.0 IGO. NC ve SA; "soru bankası da CC BY-NC-SA olmak zorunda olabilir" (I/11:20, belgeler.yaml:208). Modülde en çok kullanılan kaynak: 3. parçada 225, 2. parçada 107 soru.
- ATS/IDSA TKP 2019: CC BY-NC 4.0 (I/09:24).
- AMR R paketi clinical_breakpoints: GitHub lisansı NOASSERTION, "kişisel kullanım" (belgeler.yaml:167).
- AHA endokardit 2015 (3. parçada 128 soru), ASHP, AAAAI, ECIL, EASL, TR rehberleri (TİTCK, TTD vb.): lisansı depoda kayıtlı değil (`belgeler.yaml` yalnız url ve not).
- Serbest/izinli: CDC (kamu malı, I/09:38-40), FDA etiketleri (kamu malı, I/09:54), EMA SmPC (atıfla çoğaltma, I/09:55), ECDC (CC BY 4.0, I/09:50), SUT/Resmî Gazete (FSEK 31, "tahmin, doğrulanmalı", D/012:15).
- Kapalı/telifli kitaplar (Mandell, Kucers, Sanford, Hopkins ABX) kişisel külliyata girebilir (D/012:17, :68); hangisinin girdiğine dair kayıt bulunmadı.

Modülde atıf: soru çözümünde var. Her sorunun çözümünde "Kaynak: <belge adı>, yer N" satırı var (5.761 sorunun tamamı, blok taraması) ve `source.file` belge kimliği ve özetini taşır. Lisans adı ve izin bilgisi modülde yok.

Uzun alıntı: var, `source.quote` alanında harfi harfine metin. Ortalama 25-30 sözcük; en uzun 165 sözcük (4. parça), 152 (2.), 121 (1.), 99 (3.), 87 (5.). 95. yüzdelik 46-59 sözcük. I/09:78 bu alıntıyı "kopyalanmış metin" sayıyor ve kısıtlı kaynaklarda bir iki cümle ile sınırlamayı öneriyor. Sayfa görüntüsü yok.

Açık sorular:
- Karar 0022 "kişisel, dağıtılmaz" (K/0022:13). Katalog bunu tersine çevirir; yeni karar dosyası gerekir (docs/AGENTS.md kuralı).
- Hangi belgenin hangi lisansla modülde kaldığını gösteren tek tablo depoda yok.
- Kimi lisanslar "arama özeti" ya da "tahmin" (I/11:20-21 öncesi uyarılar; D/012:17).

## Temel Yoğun Bakım (`temel-yogun-bakim`, 0.1.0, 343 soru)

Kaynak: tek PDF, "Temel Yoğun Bakım Kitabı (TÜYUD, 2022)", 264 sayfa, 12,7 MB (`sources/temel-yogun-bakim/rules.yaml:2-3,7-10`, `M/temel-yogun-bakim/module.json:5-14`).
- Lisans: depoda kayıt yok. Kitabın telif sahibi, yayın izni ya da lisansı hiçbir dosyada geçmiyor (rules.yaml:5, :7 yalnız ad ve yol). Bu modül için `docs/kararlar/` altında karar dosyası yok; PLAN.md'de de geçmiyor.
- Aynı yöntemle üretilen `lange-anestezi-7` "telifli kitap, kişisel kullanım" diye kayıtlı (D/012-girdi:26-27); temel-yogun-bakim için aynı kayıt yok ama durum aynı görünüyor (varsayım).
- Modülde atıf: kitap adı `source.title` içinde (module.json:11) ve her sorunun `source.file` alanı "kitap.pdf", sayfa aralığı ile. Lisans/yazar/yayıncı bilgisi yok. Çözümde "Kaynak:" satırı yok (343 sorunun hiçbirinde).
- Uzun alıntı: var. `source.quote` ortalama 26, en çok 53 sözcük. Soru gövdeleri kitaptan yeniden ifade. Sayfa görüntüsü modülde yok; PDF modül klasörüne kopyalanmamış (klasörde yalnız `blocks/` ve `module.json`).
- `sources/temel-yogun-bakim/` içinde kitap.pdf ve pages.jsonl (ham sayfa metni) git'e girmeyecek diye ayarlı (`.gitignore`: `modules/*`, `sources/**/pages.jsonl`); kitap.pdf için `.gitignore` satırı yok, ancak dizin izlenmeyen (`??`) durumda.

Açık sorular:
- TÜYUD'dan yazılı yayın izni var mı? Depoda kayıt yok.

## Kapsam Dışı Not

`lange-anestezi-7` ve `kuran-hafizlik` incelenmedi (istek gereği).

## Sonuç Notu

Tek başına yayına hazır modül yok. En yakını arapca (atıf ve lisans notu eklenirse). Üç modülün sahip kararları açıkça "yayımlanmaz"; katalog bu kararların yerine yenisini gerektirir.
