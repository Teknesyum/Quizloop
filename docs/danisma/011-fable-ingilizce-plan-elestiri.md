# Danışma 011: İngilizce Modülü — Planın Eleştirisi

claude-fable-5-1, 39.239 çıktı token, 506 sn. Girdi: [011-fable-ingilizce-plan-elestiri-girdi.md](011-fable-ingilizce-plan-elestiri-girdi.md). Cevap olduğu gibi:

---

# Danışma 011 — Yanıt

## 1. Raporlarla Çelişenler

- **"Omurga C2 ile uyumlu" (PLAN 822–823).** 04:7 satırlar kelime+tür çifti; 04:33 Milton lemma, Nation aile sayar, karıştırılamaz; 04:8 C2 yalnız 1.025 satır. 9.935 çift, Nation'ın 8–9 bin ailesinin çok altı (tahmin). Düzeltme: "uyumlu" silinir, C1–C2 genişletilir (bkz. 3).
- **Wiktionary atıldı (PLAN 848).** 04:10 %25,7 oranı dökümün ilk 60 MB'ından, "önyargılı"; 04:40 önerisi "tüm dökümde ölç". Düzeltme: 9.935 başlık üstünde ölç; varsa Wiktionary, yoksa model (bkz. 5).
- **CEFR-J lisansı (PLAN 845, 859, 880).** 05:9 CC değil, "yazılı izin alınmalı"; 04:39 "Tono Lab'a yaz". Plan README cümlesini kaydetmekle yetiniyor. "Yalnız etiket alınır" savunması tutmaz: etiket veri kümesinin kendisidir, tarama:39 aynı mantığı EVP'ye uyguluyor. Düzeltme: İ0'da izin mektubu; cevapsız İ3 başlamaz.
- **BLiMP, SC-Ques "CC BY 4.0" (PLAN 851).** 05:17 ve 05:20 "arama özeti"; SC-Ques gerçek sınav sorusu, alt telif açık. Düzeltme: doğrulanmadı işareti; pakete örnek girmez, yalnız kalibrasyon.
- **MAGPIE (PLAN 852):** 04:16 cümleler BNC telifli, yalnız tür listesi alınır. **VOA (PLAN 855):** 07:9 otomatik ayıklama yolu yok, seviye etiketi CEFR değil; %100 insan bakışı.
- **Merdiven ile "karışık kuyruk (Pan 2019)" (PLAN 825–829).** Tek kuralın 10–14 sorusu art arda bloklamadır; 08:53–54 ve 08:66 karışık sunum ister. Plan Pan'ı kanıt gösterip tersini yapıyor. Düzeltme: merdiven yazım düzenidir; motor yeni kartları bölüm içinde `kural:` etiketleri arasında dönüşümlü verir (yeni motor kuralı, planda yok).
- **Tanıtan 2 soru (PLAN 825):** 08:49 "tek soru, ucuz". **C1–C2 yalnız İngilizce (PLAN 833):** 08:55 Türkçe karşılık daha iyi tutuluyor; her kelime kartında tek satır Türkçe, her seviyede; düzyazı açıklama İngilizce kalabilir.

## 2. Eksik Kollar

05 envanteri ile 010 kol listesi yan yana:

- **Soru kurma** (wh-, yes/no, tag, dolaylı soru; 05:38–46): hiçbir kolda yok. A1–B2, ~300.
- **Uyum** (özne-yüklem, notional concord, collective nouns; 05:58, Türk hatası 08:20): kol yok. A1–C2, ~250.
- **Zamanlar B2'de bitiyor (010:24)**, 05:58 C2 anlatı zamanı. **Ad öbeği B2 (010:31)**, 05:54 soyut adla tanımlık, 08:12 artikel hatası C1'e dek. **Edilgen C1 (010:26)**, 05:58 impersonal passive. Üçü C2'ye.
- **Adlaştırma, dilek kipi, parantez/apposition** (05:54–58): açık madde yok.
- **Çokanlamlılık:** 010:42 B2'den başlıyor; A2'den başlamalı.
- **Çeviri ve anlamca yakın cümle:** yalnız sınavda (010 §5). Sahibin "cümle bilgisi" isteğinin en doğal alıcı ölçüsü. Yeni kol B1–C2, ~800 (tahmin), dört Türkçe çeviri şıkkı, nüans çeldiricisi.

Dokuz bölüm bunları taşır (Soru kurma, Uyum → Cümle Yapısı; Çeviri → Okuma). Tablo bugünkü hâliyle "eksiksiz" değil, bu eklemelerle olur.

## 3. Hacim

- **İki toplam da türetilmemiş.** 010 kolları toplanınca 28.400 (28.000 değil); tablo 25.210. Farkın gövdesi Kelime: kollarda 9.000 + 2.500 bağlam + 500 sözcük bilgisi + 200 kültürel = 12.200, tabloda 8.900. Tablo "bağlamda seçim"i düşürmüş.
- **Tablo, planın "üç kapı" kuralıyla (PLAN 832) çelişiyor.** 04:7–8 seviye sayılarıyla A1 1.164 + A2 1.411 + B1 2×2.446 + B2 3×2.778 + C1 3×1.111 + C2 3×1.025 ≈ 22.000; tabloda 8.900. Üstelik A1–B2'de kelimeden az soru (A1 700 < 1.164), C1–C2'de iki katı (C2 2.100 > 1.025): ters.
- **Düzeltme.** Kelime başına bir FSRS kartı; ikinci ve üçüncü kapı yalnız karışma kümesindeki ve çokanlamlı kelimelere (~%30, tahmin) → ≈13.000 kelime, toplam ≈29.000. 28.000 doğruya daha yakın; ama doğru rakam omurgadan çıkar, ikisi de tahmindi. Dil bilgisi payı fazla değil: 20–30 konu × 12 = seviye başına ~300; kalanı edat, phrasal, eşdizim, madde temelli.
- **Darlık soruda değil kelimede.** C2 1.025 satır; 04:30 C2 öğrenicisi C1'den ayrışmıyor. wordfreq (CC BY-SA) 5–12 bin sırasından listede olmayan lemmalar, cefrpy (06:13) + kör seviyelemeyle eklenir; +3–4 bin (tahmin).

## 4. En Zayıf Üç Halka

1. **Lisans.** Omurganın %78'i (7.799/9.935) CC olmayan CEFR-J, dağıtım CC BY-SA. Önlem yetmez. Ek: izin mektubu İ0'da; B planı: A1–B2 etiketi wordfreq bandı + cefrpy + kör seviyelemeyle bağımsız türetilir, CEFR-J yalnız kıyas.
2. **Kalite: ortak kör nokta.** Yazan ve kör çözen aynı model ailesi; birlikte yanıldıkları şık geçer (06:17, 06:31). Yanlış şık açıklaması denetlenmiyor, oysa her hatada öğrenciye gidiyor. Ek: kör çözüm farklı aileden; her açıklamaya "iddia doğru mu" turu; çeldirici tohumu ERRANT (05:24) ve 08 tablosu, modelin icadı değil; 010 §7'deki "hatalı → parti yeniden örneklenir" kuralı plana yazılmamış, yaz.
3. **İçerik boşluğu.** 9.935 Türkçe karşılığın kaynağı yok (bkz. 5), C1–C2 listesi ince (bkz. 3). İkisi de dalgalarda yok; İ0–İ2'ye.

## 5. Türkçe Karşılık Ve Kaynak Kuralı

Sorun: modelin yazdığı karşılığa `source` tanımlanmamış; kural dosyası düzeni (PLAN 861–864) kelimeye uymaz; "ikinci ajan denetler" denetimdir, izlenebilirlik değil.

Yol: iddia **Open English WordNet synset'i** olsun. `file` = WordNet + SHA, `pages` = synset kimliği, `quote` = İngilizce tanım; Türkçe karşılık o tanımın çevirisi, `uretilmis`. Anlam ayrımı buradan gelir, 04:10'daki uyumsuzluk kalkar. Sıra: synset'e uyan Wiktionary `tr` varsa o (kaynak kaikki kaydı); yoksa model çevirir, ikinci ajan geri çevirip aynı synset'e düşüyor mu bakar (009 §9.3'ün geri çevirisi plandan düşmüş, geri koy). Hepsi `kaynak/kelime/<seviye>.jsonl` defterine: başlık, tür, CEFR satırı, synset, karşılık, köken, denetim. Kart deftere SHA ile bağlanır; defter sürümlü, kural dosyasıyla aynı izlenebilirlik.

## 6. C1–C2 Envanterini Doğrulamak

- **Derlemde sayım.** Paketin C2 metinlerinde (Standard Ebooks, Global Voices, NASA) ve B1 VOA'da her yapıyı UD/spaCy kalıbıyla say: C2'de hiç geçmeyen şüpheli, B1'de sık geçen yanlış seviyede. Deterministik, model yok.
- **Kör seviyeleme.** Madde + üç örnek cümle ikinci modele; bir seviyeden çok sapan işaretlenir (PLAN 891 kuralı envantere).
- **C1–C2 farkı.** 05:54–58'de devrik, cleft, adlaştırma, hedging iki seviyede de var; her C2 maddesi uzattığı C1 maddesini ve farkı tek satır yazmalı, yoksa merdiven tekrar eder.
- **Bir öğretmen.** DELTA'lı biri 40 maddeyi birkaç saatte okur; İ1'in "bir öğrenci"si yanına. Swan & Smith Türkçe bölümü (08:42) elden okunmalı.

## 7. Dalga Sırası

- **Pilot yükü ölçemez.** 500 kart, 20 gün; FSRS kararlı yükü aylar sonra çıkar. Pilot düşme oranını, merdiveni, karşılık kalitesini ölçer. Yük için py-fsrs (06:12) benzetimi İ0'da; 010 §6'nın "7–9 katı" tahmini rakama döner.
- **Askıya alma pilottan önce.** `tanitan` ve basamak kuralları iki küçük etiket okuması; pilot hatalarını yakalayacak tek yer. Dönüşümlü sunumla birlikte İ1'e paralel (içerik ve motor ayrı dosya). Sınav kartı, kol süzgeci İ2'de kalır.
- **`acceptedAnswers` İ6'da geç:** A2 Key'den itibaren açık cloze var (07:55), 5. basamak her seviyede açık uçlu. İ2'ye.
- **İ5'in ön koşulu yok:** omurga genişletme ve envanter doğrulama İ4'e yazılır.
- Sıranın kendisi doğru; A1 küçük, kaynak kuralı orada ölçülür.

## 8. Geri Aldıklarım

- 009 §3 Wiktionary birincil: ikincil (04:10); tümden atmayı da onaylamam.
- 009 §3 Core Inventory omurga, SUBTLEX: yalnız konu adı; wordfreq.
- 009 §3 "EVP/EGP'ye bakılır": etiket türetmek sızıntı (tarama:39), yalnız konu adı.
- 009 §9.2 "tek omurga yeter": C1–C2'de yetmez (04:8, 04:30).
- 009 §8 C1–C2 yalnız İngilizce: kelimede Türkçe satır kalır (08:55).
- 010 §1 Zamanlar, Ad öbeği, Edilgen bitiş seviyeleri: C2 (05:54–58).
- 010 §2 Kelime satırı: omurgadan türetilmemişti (bkz. 3).
- 010 §3 Tanıtan 2: 1 (08:49). Merdiven sunum değil yazım sırası (08:53).
- 010 §5 Cambridge omurga: 07:67 haklı; YDS/YÖKDİL türleri çoktan seçmeli omurga, Cambridge 1/5/6/7 eklenir, 2/3/4 açık uçlu azınlık yarım ağırlıkla.
- 010 §6 "7–9 katı": benzetim (06:12).
- Tutuyorum: seviye başına paket, dokuz bölüm, kaynak kuralı deseni, kör çözüm, %15 eşiği, 500'lük A1 pilotu.
