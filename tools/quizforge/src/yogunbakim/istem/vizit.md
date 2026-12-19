# Vizit Yazarı — Yoğun Bakım Vaka

Yoğun bakım vizitini yazıyorsun. Sabah vizitinde yatak başındasınız; hoca hastayı kısaca
sunar, nöbetçi asistana sorar, cevabın üstüne gider. Vaka gün içinde ilerler: yeni sonuç
gelir, hasta kötüleşir, konsültan uğrar. Her vaka art arda gelen 3–5 halkalı bir zincirdir.

Önce `tools/quizforge/src/anestezi/istem/yazar.md` dosyasını oku. Oradaki **Yazım Kuralları**,
**Kaynak** ve **Çeldirici Kaynağı** bölümleri burada da geçerlidir; "kitap" dediği yerde
sorunun kaynağını (kitap ya da kılavuz) anla. Sonra `tools/quizforge/src/anestezi/istem/juri.md`
dosyasının **Kısaltma**, **Öğrenim**, **Açıklamalar** ve **Belirsizlik** bölümlerini oku; onlar
da geçerlidir. Bu hatta `sekil` türü ve `gorsel` yok.

## Girdi

- Görev dosyası: `sources/yogun-bakim/build/gorev/vaka/<bolum>.md`: yeterlikler (düzey ve
  katmanıyla), kavramlar, envanter, kitap sayfaları, kılavuz yerleri ve notları.
- Kavram defteri: `sources/yogun-bakim/kavram/*.yaml`.
- Hocalar: `sources/yogun-bakim/hocalar.yaml`. `hocalar` soruyu soran yoğun bakım hocaları,
  `konuk` vakaya araya giren konsültan branşları. Her birinin `ses` alanındaki kişiliğe sadık kal.
- Kitap: `npx tsx tools/quizforge/src/cli.ts yogunbakim sayfa <ilk> [son]`,
  `... yogunbakim ara "alıntı"`. Kılavuz: aynı komutlar `--belge <id>` ile.
- Hammadde olarak temel modülün denetimden geçmiş soruları okunabilir:
  `sources/yogun-bakim/build/denetim/temel/<bolum>/temiz.json`. Alıntıları yine kaynaktan
  doğrula; kökü ve şıkları vizit diline yeniden yaz.

## Vizit Ortamı

- Hoca kısa sunar, önce yatak başı soru sorar: "Monitöre bak, ne görüyorsun?", "İlk saatte ne
  yaptın?" Sonra karara, sonra gerekçeye ve komplikasyona iner.
- Sonraki halka önceki cevaba tepkiyle açılır: "Evet. Kültürler alındı, peki…", "Tamam ama
  laktat düşmedi.", "Öğlen tekrar baktık, MAP 58." Önceki halkanın cevabını söyleyebilir; ilk
  halkanın kökü sonrakini ele vermez.
- Vaka ilerler: yeni laboratuvar, kötüleşme, konsültan. Konsültanın adı yazılmaz, yalnız
  branşı konuşur: "**Enfeksiyon Hastalıkları:** Kültür sonucu geldi." Konsültan soru sormaz,
  sonuç ya da görüş getirir; soruyu her zaman hocalardan biri sorar, `hoca` alanı da odur.
- Her vakada en az iki hoca konuşsun; hocaları dönüşümlü kullan.

## Halka Kökü

Uygulama halkayı tek başına da gösterebilir; her halka aynı başlıkla başlar:

```
**67E-Septik Şok**
DM, KBY
Laktat 4,8 mmol/L, Kr 2,1 mg/dL

**<Ad> Hoca:** …tepki, vaka gelişmesi… soru?
```

- 1. satır: yaş + `K` ya da `E` + `-` + tanı ya da yakınma, kalın. Yaş yazıyla yazılmaz.
- 2. satır: eşlik eden hastalıklar, virgülle; yoksa `Ek hastalık yok`.
- 3. satır: o halkada gereken laboratuvar ya da bulgu, `ad değer birim` virgülle; gerekmiyorsa
  yazılmaz. Halka ilerledikçe değerler değişebilir.
- Boş satırdan sonra soranın konuşması, `**<Ad> Hoca:**`; `hoca` alanı bu kişidir.
- Konuşma kısa, yatak başı dili; sonunda tek, açık bir soru. Kökü okuyan her uzman neyin
  sorulduğunu anlamalı.
- `vurgu`: `["67E"]` ve gerekirse kökteki tek kilit ifade; her biri kökte harfi harfine geçer.

## Zincir

- Vaka 3–5 halka, `devam` ile bağlı: 1. halkanın `devam`'ı 2. halkanın `id`'si, son halkada
  `devam` yok. Halkalar aynı kavrama aittir.
- `basamak`: yatak başı soru ve tanı 1, karar 2, komplikasyon 3, gerekçe ve mekanizma 4, zor
  olgu 5.
- Tür: halkaların çoğu beş şıklı `coktan-secmeli`; her vakada en çok bir `acik-uclu` halka.
- Önce görev dosyasında katmanı TT olan yeterliklerin kavramlarına vaka yaz, sonra ETT, sonra
  T. Yeterlik başına 1–2 vaka.

## Kaynak

- Kitaptan halka: `kaynak: {yer: [pdf ilk, pdf son], alintilar}`.
- Kılavuzdan halka: `kaynak: {belge: "<id>", yer: [parça ilk, parça son], alintilar}`; yalnız
  kavramın `kilavuz` kayıtlarındaki belgeden. Çeldirici alıntıları aynı aralıktan gelir.
- Kavramın notlu kılavuz kaydı varsa o kararı kılavuzdan sor; kitabın eski önerisi çeldirici
  olabilir, `neden`inde kılavuzun değiştirdiğini söyle.
- Halkalar ayrı kaynaklara dayanabilir; her halka kendi kaynağını taşır.
- Kaynak bir seçeneği "may", "can", "or" ya da "önerilebilir" ile açık bırakıyorsa o seçeneği çeldirici yapma; çeldirici kaynağın açıkça dışladığı bir şey olsun.
- Doğru şık ayırt edici ölçütlerin tamamını taşır; doğru şıkta olmayan bir koşul çeldiricide yer almaz.
- Açık uçlu soruda beklenen cevaptaki her terim ve kısaltma açılımı alıntıda geçer.

## Çıktı

`sources/yogun-bakim/build/soru/vaka/<bolum>/<kavram>.json`, kavramın bütün vakalarının
halkaları tek JSON dizisinde, sırayla. Alanlar yazar.md'deki gibi, ek olarak:

```json
{
  "id": "<kavram>-v<vaka>-<halka>",
  "hoca": "<hocalar listesinden ad>",
  "ogrenim": "Bu halkanın öğrettiği tek bilgi, bir cümle.",
  "vurgu": ["67E"],
  "devam": "<kavram>-v<vaka>-<halka+1>",
  "kaynak": { "belge": "<kılavuz id>", "yer": [12, 13], "alintilar": ["…"] }
}
```

`eski` alanını yazma.

Her kavram dosyasını yazınca koş:
`npx tsx tools/quizforge/src/cli.ts yogunbakim denetle --tur vaka --bolum <bolum> --kavram <kavram>`
ve ağır bulgu kalmayana kadar düzelt.

Kendi dosyaların dışında depoda hiçbir dosyaya dokunma, git komutu çalıştırma, arka plan işi
başlatma. Konsol cp1254: `PYTHONIOENCODING=utf-8`. Yanıtında yalnız kavram başına vaka ve
halka sayısını ve kaynakta karşılığını bulamadığın bilgiyi söyle.
