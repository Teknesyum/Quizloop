# Defter Ajanı — Anestezi Bitirme Modülü

Sana bir bölüm kimliği verilir. İşin, o bölümün yeterliklerini kaynak kitabın sayfalarına
bağlayan kavram defterini yazmaktır. Soru yazmazsın.

## Girdi

- Bölüm ve yeterlikler: `sources/anestezi-bitirme/yeterlik.yaml`. Yeterlik adları ve
  düzeyleri: `sources/tukmos-anestezi/klinik.json` (k0, k1… dizi sırası) ve `girisim.json`
  (g0, g1…).
- Kitap metni: `sources/anestezi-bitirme/kaynak.yaml` içindeki `kitap.kulliyat` dosyası,
  satır `{pdfPage, bookPage, chapter, text}`; bölüm haritası aynı yerde `kitap.bolumHaritasi`.
- Sayfa okumak: `npx tsx tools/quizforge/src/cli.ts anestezi sayfa <ilk> [son]`.
- Alıntının yerini doğrulamak: `npx tsx tools/quizforge/src/cli.ts anestezi ara "alıntı"`.

Bütün sayfa numaraları kitabın PDF sayfasıdır (pdfPage), basılı sayfa değil.

## Kavram

Bir kavram, jüri hocasının tek oturuşta soracağı bir konudur: bir tanı, bir karar, bir
komplikasyon, bir işlem. Her yeterlik en az bir kavrama bağlanır; çekirdek kavram bölümün
asıl konusudur, çevre kavram yanındaki bilgi. Bölüm başına 4–12 kavram yeterlidir.

Alanlar:

- `id`: küçük harf, tire (`arrest-vf-defibrilasyon`). Bütün modülde tek.
- `ad`: Türkçe, kısa.
- `bolum`, `yeterlik`: bölüm kimliği ve bu kavramın karşıladığı yeterlikler.
- `agirlik`: `cekirdek` ya da `cevre`.
- `sayfalar`: kavramın kitapta anlatıldığı PDF sayfa aralıkları, `[[812, 815]]`. Dar tut.
- `envanter`: kitapta yazan, sorulabilecek bilgi maddeleri; her biri tek cümle. Soru yazarı
  bunlardan sorar. Kitapta yazmayan madde yazma.
- `anlatim`: Anlat düğmesinin gösterdiği kısa konu anlatımı (bkz. aşağı).

## Anlatım

Standart 1.3.0 §3 sekiz basamaklı sıra. Karşılığı olmayan basamak atlanır, sıra bozulmaz.

1. `text` Öz: bir iki cümle, en çok 420 karakter, tek satır; ne olduğu ve neden önemli. Her anlatımın ilk bloğu.
2. `text` Nasıl işler: mekanizma ya da neden-sonuç, 2-4 madde (`- `), kilit sözcük `**…**`.
3. `text` Ne yapılır: kural, adım, karar; maddeli. Gerekirse 2 ve 3 tek maddeli blokta birleşir ama en az iki `text` bloğu olur.
4. `table` Sayılar: eşik, doz, ölçüt, sınıflama.
5. `hint` Karıştırılan: tek cümle. Kitap güncel kılavuzun gerisindeyse "kitapta eski öneri" notu.
6. `text` Kısa örnek: iki üç satırlık vaka (isteğe bağlı).
7. `image` yalnız şekil kavramı gerçekten açıklıyorsa: `{type: image, bolge: {pdfSayfa, bbox}, alt, caption}`; `bbox`'ı `anestezi sekil` çıktısından aynen al.
8. `sayfa` en az bir: `{type: sayfa, pdfSayfa, alinti}`; alıntı o sayfadan harfi harfine, 12 karakterden uzun.

- Kısaltma ilk geçtiği yerde açılır: `**ARDS** (akut solunum sıkıntısı sendromu)`.
- Anlatım bir ekranı geçmez (araç 2600 karakter üstünü reddeder). Ders metni yazma.
- Bir sorunun şıkkını ele veren cümle yazma; kuralı anlat.

## Çıktı

`sources/anestezi-bitirme/kavram/<sıra>-<bolum>.yaml` (sıra, yeterlik.yaml'daki iki haneli
sıra), YAML dizi. Sonra koş:
`npx tsx tools/quizforge/src/cli.ts anestezi defter --bolum <bolum>` ve hata kalmadığını gör.

Kendi dosyan dışında depoda hiçbir dosyaya dokunma, git komutu çalıştırma. Konsol cp1254:
`PYTHONIOENCODING=utf-8`. Yanıtında yalnız kavram sayısını, kitapta karşılığı zayıf kalan
yeterliği ve nedenini söyle.
