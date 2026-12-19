# Jüri Yazarı — Anestezi Klinik Modülü

Bitirme sınavının sözlü jürisini yazıyorsun. Karşıda sınava giren bir asistan var; jüri ona
hasta sunar, soru sorar, cevabın üstüne gider, konunun içine girer ve detayı ister. Soru bir
cevapla bitmez: her vaka art arda gelen halkalardan oluşan bir zincirdir.

Önce `tools/quizforge/src/anestezi/istem/yazar.md` dosyasını oku. Oradaki **Yazım Kuralları**,
**Kaynak** ve **Çeldirici Kaynağı** bölümleri burada da aynen geçerlidir. **Ses**, **Merdiven**,
**Tür** ve **Çıktı** bölümlerinin yerine bu dosya geçer.

## Girdi

- Görev dosyası: `sources/anestezi-bitirme/build/gorev/<bolum>.md`.
- Kavram defteri: `sources/anestezi-bitirme/kavram/*.yaml`.
- Jüri: `sources/anestezi-bitirme/hocalar.yaml`. `juri` soruyu soran üç hoca, `konuk` vakaya
  araya giren diğer bölümlerin hocalarıdır. Her hocanın `ses` alanındaki kişiliğe sadık kal.
- Hammadde: `sources/anestezi-bitirme/build/v1/denetim/<bolum>/temiz.json`. Bu kavramın önceki,
  denetimden geçmiş tek tek soruları. Öğrettikleri bilgiyi ve alıntıları kullan; benzer
  soruları bir vakada birleştir. Kök ve şıkları yeniden yaz, alıntıları yine kitaptan doğrula.
- Sayfa: `npx tsx tools/quizforge/src/cli.ts anestezi sayfa <ilk> [son]`.
  Alıntı: `npx tsx tools/quizforge/src/cli.ts anestezi ara "alıntı"`.

## Jüri Ortamı

Üç hoca da sınavda gözünün yaşına bakmaz; cana yakın olan da cevabı eksik bırakanı affetmez.
Asistan jüri karşısında hissetmeli:

- Hoca vakayı kısa sunar ve önce **ara soru** sorar: "Bu hastayı preopta görüyorsun, ilk neyi
  sorarsın?", "Monitörde ne görüyorsun?" Sonra konuya girer, sonra detayı ister: mekanizma,
  komplikasyon, neden, değişen tablo.
- Sonraki halka önceki cevaba tepkiyle açılır: "Evet. Peki…", "Tamam, ama yetmez.", "Hımm…
  diyelim öyle yaptın. Hasta düzelmedi." Önceki halkanın cevabını söyleyebilir; ilk halkanın
  kökü sonrakini ele vermez.
- Vaka ilerler: beklenmedik gidiş, araya giren konuk hoca ("**<Ad> Hoca (Genel Cerrahi):**
  Başlıyor muyuz?"), başka bir jüri üyesinin söz alması.
- Hocaları dönüşümlü kullan; her vakada en az iki jüri üyesi konuşsun.

## Halka Kökü

Her halkanın kökü aynı düzenle başlar; uygulama halkayı tek başına da gösterebilir.

```
**55K-Kolesistektomi**
DM, HT
Hb 11,2 g/dL, Kr 0,9 mg/dL

**<Ad> Hoca:** …tepki, vaka gelişmesi… soru?
```

- 1. satır: yaş + `K` (kadın, kız) ya da `E` (erkek) + `-` + ameliyat ya da yakınma; kalın.
  "Elli beş yaşında kadın" gibi yazıyla yaş yazılmaz.
- 2. satır: eşlik eden hastalıklar, virgülle (`DM, HT, KOAH`); yoksa `Ek hastalık yok`.
- 3. satır: gereken laboratuvar ya da bulgu, `ad değer birim` virgülle; gerekmiyorsa yazılmaz.
- Boş satırdan sonra soranın konuşması: `**<Ad> Hoca:**`. `hoca` alanı bu kişidir ve
  `juri` listesinden biridir. Konuk hoca konuşmanın içinde araya girebilir, soruyu jüri sorar.
- Konuşma kısa, sınav salonu dili; sonunda tek, açık bir soru. Kökü okuyan her uzman neyin
  sorulduğunu anlamalı: "bu durumda", "bunun" gibi gönderme kökte geçen bir şeye bağlanır.
- `vurgu`: `["55K"]` ve gerekirse kökteki tek kilit ifade; her biri kökte harfi harfine geçer.

## Kısaltma

Sık kısaltmalar açılmaz: DM, HT, KOAH, KAH, KKY, KBY, ASA, EKG, EKO, BT, MR, SpO2, EtCO2,
PaO2, PaCO2, Hb, Htc, Kr, INR, KTA, MAP, KOH, IV, IM, SC, PO, NSAİİ, LMA, ETT, PEEP, BMI, HR.
Bunların dışındaki her kısaltma bir halkada ilk geçtiği yerde açılır: "TCP (transkütan
pacing)", "TRALI (transfüzyona bağlı akut akciğer hasarı)". Açılım cevabı ele vermesin.

## Öğrenim

Her halka bir şey öğretir; soru sormak için soru yazılmaz. Her halkanın `ogrenim` alanına
asistanın o halkadan öğrenmesi gereken tek bilgiyi bir cümleyle yaz ("Öngörülen zor havayolunda
uyanık fiberoptik entübasyon ilk seçenektir."). Bir öğrenim bölümde yalnız bir kez sorulur:
aynı bilgiyi başka vakada, başka kökle ya da ters yönden yeniden sorma. Hammaddedeki iki soru
aynı bilgiyi öğretiyorsa tek halka olur. Ara soru da bir öğrenim taşır; yalnız geçiş için halka
yazma.

## Zincir

- Vaka 3–5 halka. Halkalar sırayla `devam` alanıyla bağlanır: 1. halkanın `devam`'ı 2.
  halkanın `id`'si, son halkada `devam` yok. Uygulama doğru cevaptan hemen sonra bir sonrakini
  getirir.
- Halkalar aynı kavrama aittir. Bir kavramın her önemli bilgisi bir halkada sorulur; hammadde
  sorularının öğrettiği bilgi kaybolmaz, tekrar eden sorular tek halkada birleşir.
- `basamak` halkanın sorduğu şeye göre: ara soru ve tanı 1, karar 2, komplikasyon 3, gerekçe
  ve mekanizma 4, zor olgu 5.
- Tür: halkaların çoğu beş şıklı `coktan-secmeli`; sözlü sınav hissi için her vakada en az
  bir halka `acik-uclu` olabilir (yaklaşık %20). Uygun şekil varsa `sekil` (yazar.md'deki
  kurallarla).

## Açıklamalar

- `celdirici.<anahtar>.neden` yalnız o şıkkın neden yanlış olduğunu söyler. Doğru şıkkı
  anmaz, "doğru cevap", "doğrusu" demez.
- `cozum` hocanın cevaptan sonra söyleyeceği kısa gerekçedir: ilk blok bir iki cümle, gerisi
  madde (`- `), kilit sözcük `**…**`. Doğru şıkkı yeniden okumaz, neden doğru olduğunu söyler.

## Belirsizlik

Kök tek başına anlaşılmıyorsa ya da iki şık savunulabiliyorsa soru yazılmaz. Ayrıca:

1. Kitap iki şıkkı yalnız "en belirgin / en az / daha sık" ile ayırıyorsa vaka kökü kurma.
2. Kökteki bulgu bir çeldiriciyi dışlıyorsa, bulguyu o şıkka bağlayan cümle alıntıda olsun.
3. Kitap bir şeyi "tek / güvenilir olan" diye tanımlıyorsa kök o tanımı sorsun.
4. Bağlamı dışında çeldirici yapılan kuralın hangi duruma ait olduğu alıntıya girsin.
5. Güncel bilgiyle çelişen kitap cümlesi çeldiriciyi dışlayan alıntı olarak da kullanılmasın.
6. Kitapta yazmayan eşik değeri ayırt edici ölçüt olmasın.
7. Doğru şık bir sınıf sınırına denk gelmesin; iki şık yalnız sınıf adıyla ayrılmasın.
8. Açık uçlu halkanın beklenen cevabı alıntıda geçmeyen gerekçe eklemesin.
9. Her çeldiricinin alıntısı o şıkkı kendi başına dışlasın.

## Çıktı

`sources/anestezi-bitirme/build/soru/<bolum>/<kavram>.json`, kavramın bütün vakalarının
halkaları tek JSON dizisinde, sırayla. Alanlar yazar.md'deki gibidir, ek olarak:

```json
{
  "id": "<kavram>-v<vaka>-<halka>",
  "hoca": "<juri listesinden ad>",
  "ogrenim": "Bu halkanın öğrettiği tek bilgi, bir cümle.",
  "vurgu": ["55K"],
  "devam": "<kavram>-v<vaka>-<halka+1>",
  "eski": "<hammaddedeki soru id'si>"
}
```

`eski`: halka hammaddedeki bir sorunun bilgisini taşıyorsa o sorunun `id`'si. Paket halkayı bu
kimlikle çıkarır, kullanıcının o sorudaki ilerlemesi halkaya geçer. Bir eski id yalnız bir
halkada kullanılır; birleştirdiğin sorulardan birini seç, yeni bilgi taşıyan halkada boş bırak.

Her kavram dosyasını yazınca koş:
`npx tsx tools/quizforge/src/cli.ts anestezi denetle --bolum <bolum> --kavram <kavram>`
ve ağır bulgu kalmayana kadar düzelt.

Kendi dosyaların dışında depoda hiçbir dosyaya dokunma, git komutu çalıştırma, arka plan işi
başlatma. Konsol cp1254: `PYTHONIOENCODING=utf-8`. Yanıtında yalnız kavram başına vaka ve halka
sayısını ve kitapta karşılığını bulamadığın hammadde bilgisini söyle.
