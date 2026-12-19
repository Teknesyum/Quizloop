# 0023 — İngilizce Modülü

Tarih: 2026-10-05

## Sorun

Sahibinin sözü: "c2 düzeyinde kelime bilgisi sadece kelime değil cümle bilgisi gramer bilgisi vb
herşeyi soru sorarak öğreteceksin". Plan üç taslak ve bir Fable eleştirisi gördü
(`docs/danisma/009`, `010`, `011`); üretime geçmeden önce vaat, kaynak ve denetim kararlarının
sabitlenmesi gerekiyordu. Ayrıntı `docs/PLAN.md` §13.

## Karar

1. **Vaat.** Yazma, konuşma ve dinleme dışında her şey C2'ye çıkar. Ses yok. Öğretim ders
   anlatımıyla değil, sorunun kendisi ve açıklamasıyla yapılır.
2. **Yapı.** Seviye başına bir modül, altı paket: `ingilizce-a1` … `ingilizce-c2`, her birinde
   dokuz bölüm. Her kural 10–13 soruluk bir merdivendir.
3. **Kaynak Kuralı.** Kelime iddiası bir Open English WordNet synset'idir; Türkçe karşılık o
   tanımın çevirisidir ve `sources/ingilizce/kelime/<seviye>.jsonl` defterinde durur. Dil bilgisi
   iddiası `sources/ingilizce/dilbilgisi/<seviye>-<kural>.md` dosyasındaki kural cümlesidir.
   Defter ve kural dosyası yazılmadan soru üretilmez.
4. **Yayım Yok** (sahibin sözü: "izin istemeye gerek yok zaten yayımlamıyacağız"). Modül kişisel
   kullanımda kalır. Tono Lab'a izin mektubu, CEFR-J B planı ve dağıtım lisansı düştü. Defterdeki
   `koken` alanı (Wiktionary ya da üretilmiş) yine tutulur.
5. **Denetçi Claude İçinde** (sahibin sözü: "denetçi claude içinde"). Dış anahtar yok. Yazan
   sonnet, kör çözen opus, çelişkide hakem ana oturum.
6. **Üç Turlu Defter.** Yazar aday synsetlerden seçer ve karşılığı yazar. Denetçi başlığı
   görmeden, karıştırılmış tanımlardan synset seçer; tutmayan satır hakeme gider. Üçüncü tur
   defteri açık okur ve seviyeye uymayan anlamı, yanlış karşılığı, eksik anlamı işaretler. Üçüncü
   tur İ0'da eklendi: `mobile` (ad) heykel anlamıyla iki turdan da geçmişti, çünkü WordNet'te
   `mobile` başlığının cep telefonu anlamı yok ve kör denetim yalnız tutarlılığa bakıyor.
7. **Hat.** `tools/quizforge/src/ingilizce/`, komut `quizforge ingilizce`: `kaynak`, `olc`, `aday`,
   `denetim`, `birlestir`, `gozden`, `yuk`. Ham dosyalar `sources/ingilizce/build/` altında kalır,
   depoya girmez.

## Sabitlenen Kaynaklar

Open Language Profiles deposu, commit `d4e45b75b38f27b30dfc5c44d8c571aec7e7092f`.

| Kaynak | SHA-256 |
|---|---|
| CEFR-J Vocabulary Profile 1.5 | `b0dd3c635f1c9a4fdf1490c7e5b7c48e8bbe55b652ad0c9860a95f98e10ae498` |
| Octanove Vocabulary Profile C1/C2 1.0 | `18c33a407f2f89f7b8de9671c6d45fe3ea0bce45e7d2d7dcaab48d73e0f7b380` |
| CEFR-J Grammar Profile 2018-03-15 | `94953af376c1336166257e56c78d2139697b40ad8cf6f1235d8f9e89c2efc428` |
| Open English WordNet 2025 (JSON) | `7d749f6e2c39e6970e4997839dcf6e42fd281f3c2fae0171d2192bae8cfa4b51` |
| Wiktionary Türkçe girişleri (Kaikki dökümü, 2026-10-05) | `19fb26cafe451d8fc4dfb937e6f255d75389c33d1a7e88e6d682ab913938546a` |

CEFR-J atıf cümlesi: "CEFR-J Wordlist Version 1.5. Compiled by Yukio Tono, Tokyo University of
Foreign Studies." Kaikki adresi sürümsüzdür, döküm her hafta değişir; özet indirilen günün
dosyasınındır ve yeniden indirmede tutmayabilir. Süzülmüş kopya `build/ham/` altında saklanır.

## Ölçümler

Tam tablolar `docs/inceleme/12-ingilizce-i0-olcumleri.md` içinde.

- Omurga 9.935 kelime+tür çifti. WordNet kapsamı %97, Türkçe aday kapsamı %65 (A1 %89, C2 %30).
- A1 defteri: 1.164 başlık, 1.259 anlam. Yazar ile kör denetçi ilk geçişte 1.254 anlamın
  1.200'ünde uzlaştı (%95,7); 54 çelişkinin 44'ü WordNet'in birbirine çok yakın iki synset'i
  arasındaydı. Üçüncü tur 36 satır işaretledi (%2,9); 24'ü uygulandı, 5 anlam eklendi.
- A1 kural dosyaları: 32 dosya, merdiven toplamı 339 soru (plan 20 konu ve 240 soru diyordu).
- Yük: 29.000 kart günde 25 yeni kartla 3,2 yılda biter, tepe günde 456 cevap (114 dk); günde 10
  kart ve 0,85 tutmayla 7,9 yıl, tepe 54 dk. Yalnız A1 76 günde biter, tepe 39 dk.

## Açık Kalanlar

- 253 içerik sözcüğünün WordNet girişi yok (A1'de `both`, `else`, `fun`, `how`, `lot`, `when`,
  `where`, `why`, `yes`…). Bunlar defterde synset'siz durur; tanım kaynağı İ1'de seçilecek.
- Yazan ve çözen aynı model ailesinden; birlikte yanıldıkları satır geçer. Karşılığı üçüncü tur,
  insan örneklemi ve kullanıcının hata işaretidir.
- WordNet bazı gündelik anlamları taşımıyor (`world` için gezegen, `living` için canlı). Hakem
  bu satırlarda en yakın synset'i seçti; satırlar `denetim: hakem` ile işaretli.
- Omurga tür kayması: CEFR-J 11 başlıkta A1'e adı ya da sıfatı, yaygın olan fiili ya da zarfı
  A2–B1'e koymuş (`so`, `spell`, `stand`, `still`, `sure`, `surf`, `throw`, `touch`, `try`,
  `underline`, `wake`). Defter omurgaya uydu; A1'de `wake` "sonuç, akıbet" diye duruyor. İ1'de bir
  seviye düzeltme dosyasıyla yaygın tür A1'e çekilmeli.
- Yazar istemine iki kural eklenmeli: yapı sözcüğünde karşılık ekin adı değil kendisi (`-de`),
  düzeltme işaretli yazım (`kâğıt`).
- C1–C2'de Türkçe karşılıkların çoğu üretilmiş olacak; o seviyelerde insan örneklemi artırılmalı.
- Benzetimin varsayımları (yeni kartta %60 isabet, cevap başına 15 sn, kalan kollar için ~8.600
  kart) ölçüm değil; İ1 pilotunda düzeltilecek.

## Sonuç

İ0 kapandı. Sıradaki dalga İ1: A1 pilotu, 500 soru, bütün bölümlerden.

## Ek (2026-10-06)

Altı seviyenin paketi aynı hattan basıldı; sayılar `docs/inceleme/12-ingilizce-i0-olcumleri.md` §6.
Denetçi Claude içinde kaldı (yazar Sonnet, kör denetçi ve çözücü Opus, hakem ana oturum). Paketler
yayımlanmadı; İ1 pilotu ve insan örneklemi bu ekle kapanmış sayılmaz.

## Ek (2026-10-07)

Sahibin kararıyla altı seviye tek modülde toplandı: kimlik `ingilizce`, bölümler seviye önekiyle (`A1 1 Kelime`), sürüm 0.2.0, 12.505 soru. Seviye başına ayrı paket artık basılmaz; soru kimlikleri seviye önekini korur. Kelime sorularında sözcük, tür ve karşılıklar büyük harfle başlar; kaynak satırı parmak izi yerine kayıt numarasını taşır.

Aynı gün, modül 0.3.0: kelime kartına okunuş eklendi. IPA, sabitlenen `ipa-dict en_US` dosyasından (MIT, işlem `43c3570`, sha256 `2af6f154…`) gelir; orada olmayan 307 başlıkta WordNet girişindeki okunuşa düşülür. 10.596 karttan 10.360ında okunuş var. Türkçe harfli yaklaşık okunuş (`hend`) kaynaktan gelmez, `okunus.ts` içindeki harf eşlemesiyle türetilir; ölçülmedi, insan gözünden geçmedi. 4.922 kartın çözümünde aynı synset in WordNet örnek cümlesi durur; çevirisi yoktur. Tür adı `Ad` yerine `İsim` oldu.
