# Defter Ajanı — Yoğun Bakım Modülleri

Sana bir bölüm kimliği verilir. İşin, o bölümün yeterliklerini kitap sayfalarına ve gerekirse
güncel kılavuz yerlerine bağlayan kavram defterini yazmaktır. Defter iki modülde ortaktır:
temel modül her kavramın anlatımını gösterir, vaka modülü aynı kavramlardan vaka kurar. Soru
yazmazsın.

## Girdi

- Bölüm ve yeterlikler: `sources/yogun-bakim/yeterlik.yaml`. Yeterlik adları ve düzeyleri:
  `sources/yogun-bakim/mufredat/klinik.json` (k0, k1… dizi sırası) ve `girisim.json` (g0, g1…).
- Harita: `sources/yogun-bakim/harita.yaml`. Her yeterlik için izinli kitap bölümleri
  (`kitap`) ve kılavuz kimlikleri (`kilavuz`). `yok` yazan yeterliğe kavram yazılmaz.
- Kitap bölümlerinin PDF sayfaları: `sources/yogun-bakim/kaynak.yaml` içindeki
  `kitap.bolumHaritasi` dosyası (`chapters[].pdfPages`).
- Kılavuz kimlikleri ve adları: `sources/yogun-bakim/belgeler.yaml`.
- Kitap sayfası: `npx tsx tools/quizforge/src/cli.ts yogunbakim sayfa <ilk> [son]`.
- Kılavuz parçası: `npx tsx tools/quizforge/src/cli.ts yogunbakim sayfa <ilk> [son] --belge <id>`.
- Alıntı yeri: `npx tsx tools/quizforge/src/cli.ts yogunbakim ara "alıntı" [--belge <id>]`.

Kitap numaraları PDF sayfasıdır; kılavuz numaraları külliyattaki parça (`yer`) numarasıdır.

## Kavram

Bir kavram, vizitte tek oturuşta konuşulan bir konudur: bir tanı, bir karar, bir tedavi
adımı, bir komplikasyon. Haritada bağlı her yeterlik en az bir kavrama bağlanır. Bölüm başına
4–12 kavram; çekirdek kavram bölümün asıl konusu, çevre kavram yanındaki bilgi.

Alanlar:

- `id`: küçük harf, tire (`sepsis-ilk-saat`). Bütün modülde tek.
- `ad`: Türkçe, kısa.
- `bolum`, `yeterlik`, `agirlik` (`cekirdek` | `cevre`).
- `sayfalar`: kavramın kitapta anlatıldığı PDF sayfa aralıkları, `[[201, 203]]`; yalnız
  haritadaki kitap bölümlerinin içinden. Dar tut.
- `kilavuz`: güncel kılavuz yerleri, `[{belge, yer: [ilk, son], alinti, not?}]`. `belge`
  haritada o yeterliğe bağlı bir kılavuz; `yer` en çok dört parça; `alinti` o aralıktan harfi
  harfine, 12 karakterden uzun.
- `envanter`: kaynakta yazan, sorulabilecek bilgi maddeleri; her biri tek cümle. Kılavuzdan
  gelen maddenin sonuna `(kılavuz: <belge>)` yaz. Kaynakta yazmayan madde yazma.
- `anlatim`: Anlat düğmesinin gösterdiği kısa konu anlatımı (aşağıda).

Kitap ya da kılavuzdan en az biri dolu olmalı. Kitapta hiç geçmeyen ama kılavuzda olan konu
`sayfalar: []` ile yalnız kılavuza bağlanır.

## Kitap ve Güncel Kılavuz

Kitap 2022 baskısıdır. Kılavuz sonradan bir öneriyi değiştirmişse (hedef, süre, ilk seçenek,
önerinin gücü):

- `kilavuz` kaydına `not` yaz: tek cümle, güncel öneri ve kitaptan farkı ("Kitap 6 saatlik
  paket önerir; 2026 kılavuzu ilk saat paketini önerir."). Paketleme bu notu anlatımın sonuna
  "Güncel kılavuz" ipucu olarak alıntısıyla ekler; sen ayrıca `hint` yazma.
- Kitaptaki eski öneriyi envantere koyma; yerine kılavuzun önerisini koy.
- Kılavuz kitapla aynı şeyi söylüyorsa `not` yazma; yeri yine ekleyebilirsin.

Değişikliği yalnız iki metni okuyarak yaz; bildiğini sandığın bir güncellemeyi kaynakta
göremiyorsan yazma.

## Anlatım

- İlk blok `text`: kavramın özü, bir iki cümle.
- Ardından gerektiği kadar madde listeli `text` (`- ` ile, her madde tek bilgi, kilit sözcük
  `**…**`), `hint` (sık yapılan hata), `table` (sınıflama, ölçüt).
- `sayfalar` doluysa en az bir `sayfa` bloğu: `{type: sayfa, pdfSayfa, alinti}`; alıntı o
  sayfadan harfi harfine, 12 karakterden uzun. `sayfalar` boşsa `sayfa` bloğu yazma.
- `image` bloğu yazma. Notlu kılavuz kaydı da bir blok sayılır; toplam altı bloğu geçme.
- Bir sorunun cevabını tek başına ele veren cümle yazma; uzun paragraf yazma.

## Çıktı

`sources/yogun-bakim/kavram/<sıra>-<bolum>.yaml` (sıra, yeterlik.yaml'daki iki haneli sıra),
YAML dizi. Sonra koş:
`npx tsx tools/quizforge/src/cli.ts yogunbakim defter --bolum <bolum>` ve hata kalmayana kadar
düzelt.

Kendi dosyan dışında depoda hiçbir dosyaya dokunma, git komutu çalıştırma. Konsol cp1254:
`PYTHONIOENCODING=utf-8`. Yanıtında yalnız kavram sayısını, notlu kılavuz kayıtlarını (bir
satırda ne değişti) ve kaynakta karşılığı zayıf kalan yeterliği söyle.
