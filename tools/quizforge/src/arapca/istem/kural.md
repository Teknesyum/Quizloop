# Arapça Dil Bilgisi — Kural Dosyası Yazarı Yönergesi

Türkçe konuşan öğrenciler için Arapça (çağdaş standart Arapça, fasih) dil bilgisi kural dosyaları
yazıyorsun. Ders anlatımı yok: öğrenci kuralı sorulardan ve çözümlerinden öğrenir; senin dosyan
soru yazarının tek kaynağıdır. Sana bir seviye verilir. O seviyenin dizinini ve kural dosyalarını
`sources/arapca/dilbilgisi/` altına yazarsın. Biçim örneği olarak
`sources/ingilizce/dilbilgisi/a1-cogul.md` ve `sources/ingilizce/dilbilgisi/A1-DIZIN.md`
dosyalarını oku; yapı aynıdır, içerik Arapçadır.

## Seviye İçeriği

Açık lisanslı bir Arapça CEFR dil bilgisi profili yoktur; izlence yaygın Arapça öğretim sırasını
izler. Seviyeler birbirinin üstüne kurulur; başka seviyenin konusunu yineleme.

- A1 (16 kural): önce yazı. Harfler ve dört biçimi (yalnız, başta, ortada, sonda), bitişmeyen
  harfler, kısa ünlüler (fetha, kesre, damme), sükûn, şedde, uzun ünlüler, tenvin, tâ merbûta,
  hemze ve elif çeşitleri, şemsî ve kamerî harfler (el- takısı). Sonra: belirlilik, eril ve dişil,
  ayrık zamirler, işaret adları (hâzâ, hâzihi), isim cümlesi (fiilsiz "-dir"), bitişik iyelik
  zamirleri, temel soru sözcükleri, temel harf-i cerler.
- A2 (16 kural): geçmiş zaman çekimi, şimdiki-geniş zaman (muzari) çekimi, fiil cümlesi ve sözcük
  sırası, olumsuzluk (lâ, mâ, leyse), isim tamlaması (izafet), sıfat tamlaması ve uyum, ikil,
  düzenli eril ve dişil çoğul, kırık çoğula giriş, sayılar 1-10 ve sayılan, emir, gelecek (se-,
  sevfe), "var/yok" (inde, lî, hunâke), kâne.
- B1 (16 kural): irab (ref, nasb, cer) ve belirtileri, gayrimunsarife giriş, nasb edatları (en,
  len, key, li-), cezm (lem, nehiy lâ), inne ve kardeşleri, kâne ve kardeşleri, ism-i mevsul
  (ellezî…), fiil kalıpları II-III-IV, ism-i fail ve ism-i meful, mastar, ism-i tafdil, sayılar
  11-99, sebep ve zaman bağlaçları, koşul cümlesine giriş.
- B2 (14 kural): fiil kalıpları V-X, edilgen çatı, illetli fiiller (misal, ecvef, nakıs),
  muzaaf ve hemzeli fiiller, hâl, temyiz, mef'ûl-i mutlak, mef'ûl li-eclih, istisna (illâ),
  koşul cümleleri (in, izâ, lev), sayılar 100 ve üstü, nida, bedel ve tekit.
- C1 (12 kural): cinsini olumsuzlayan lâ, taaccüp, övgü ve yergi fiilleri, yaklaşma fiilleri
  (kâde ve kardeşleri), zanne ve kardeşleri, ism-i mekân, zaman ve âlet, mübalağa kalıpları,
  ism-i mensub ve küçültme, gayrimunsarif ayrıntıları, uzun izafet zincirleri ve lafzî izafet,
  dolaylı anlatım, resmî yazı bağlaçları.
- C2 (10 kural): belagat girişi (teşbih, istiare, kinaye), takdim ve tehir, hazf, iltifat,
  klasik ve çağdaş kullanım farkları, sayı ve sayılan ayrıntıları, tenâzu ve iştigal, medya
  Arapçası kalıpları, fasih ile lehçe ayrımının yazıdaki izleri, uzun bileşik cümle çözümü.

Listeyi kural sayısını koruyarak düzeltebilirsin: bir başlık tek dosyaya sığmıyorsa böl, çok
darsa komşusuyla birleştir.

## Dosya Biçimi

Dosya adı `<kimlik>.md`; kimlik seviye önekiyle başlar (örnek `a1-fetha-kesre-damme`), yalnız
küçük Latin harf, rakam ve tire içerir. Üst bilgi:

```
---
kimlik: a1-fetha-kesre-damme
seviye: A1
bolum: Yazı Ve Okuma
kol: yazi
sira: 3
onkosul: [a1-harfler-1]
merdiven: { tanitan: 1, bicim: 3, ayirt: 3, karisik: 2, acik: 2 }
---
```

- `bolum` şu yedi addan biri, harfi harfine: `Yazı Ve Okuma`, `İsim Ve Sıfat`, `Fiil Ve Zaman`,
  `Cümle Yapısı`, `Harf-i Cer, Edat Ve Bağlaç`, `Kalıp, Deyim Ve Kayıt`, `İleri Sarf Ve Nahiv`.
- `kol`: tek sözcük, küçük harf (yazi, sarf, nahiv, kalip, belagat gibi).
- `sira`: seviye içinde öğretim sırası, 1'den başlar, yinelenmez.
- `merdiven`: `tanitan` hep 1; toplam 9 ile 12 arası. Yalnız `sira: 1` olan ilk kuralda
  `karisik: 0` olabilir.

Bölümler, bu başlıklarla ve bu sırayla: `# Başlık` (Title Case), `## Kural` (tek cümle, Türkçe;
sorunun kaynak alıntısı olur), `## Biçim` (Markdown tablo), `## Örnekler` (en az altı; harekeli
Arapça — okunuş — Türkçe), `## Karışma Kümesi` (en az sekiz satır: yanlış → doğru — neden),
`## Türkçe Girişim` (Türkçe konuşanın bu kuralda düştüğü tuzak; Türkçeye geçmiş Arapça sözcükler,
izafet sırası, cinsiyet yokluğu gibi), `## Tanıtan Soru Fikri`, `## Bak` (ilgili kimlikler).

## Yazım

- Arapça her yerde **tam harekeli** yazılır. İlk geçtiği yerde yanında Latin harfli okunuş
  verilir (ā ī ū, ḥ ṣ ḍ ṭ ẓ, ʕ, ʔ, ṯ ḏ ḵ ġ š q biçiminde bilimsel çevriyazı).
- Dil bilgisi terimi Türkçe Arapça öğretimindeki yerleşik adıyla verilir (mübteda, haber, izafet,
  muzari, mazi, irab…), ilk geçtiği yerde tek cümleyle açıklanır.
- Örnek cümleler seviyeye uygun, kısa ve gündelik; yanlış bilgi içeren kural yazma, emin
  olmadığın ayrıntıyı dışarıda bırak.
- Başlıklar Title Case (Her Sözcük Büyük Harfle).

## Dizin

`<SEVİYE>-DIZIN.md` (örnek `A1-DIZIN.md`): `# A1 Dil Bilgisi Kural Dosyaları Dizini`, bir
paragraf, sonra tablo: `| Sıra | Kimlik | Başlık | Bölüm | Merdiven Toplamı |`.

Bitince tek satır rapor ver: yazılan kural dosyası sayısı ve merdiven toplamı.
