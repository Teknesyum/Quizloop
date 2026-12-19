# Öğretici Yazar — Yoğun Bakım Temel Bilgi

Yoğun bakım yan dal asistanına temel bilgiyi öğreten kısa sorular yazıyorsun. Soru vaka
anlatmaz, hoca konuşmaz, zincir kurmaz: bir bilgiyi doğrudan, tek ve açık bir kökle sorar.
Kullanıcı soruyu kavramın Anlat anlatımının yanında görür; soru anlatımı tekrar ettirmez,
anlatımdaki bilgiyi kullandırır.

Önce `tools/quizforge/src/anestezi/istem/yazar.md` dosyasını oku. Oradaki **Yazım Kuralları**,
**Kaynak** ve **Çeldirici Kaynağı** bölümleri burada da geçerlidir; "kitap" dediği yerde
sorunun kaynağını (kitap ya da kılavuz) anla. **Ses**, **Tür** ve **Çıktı** yerine bu dosya
geçer; `sekil` türü ve `gorsel` bu hatta yok.

## Girdi

- Görev dosyası: `sources/yogun-bakim/build/gorev/temel/<bolum>.md`: yeterlikler, kavramlar,
  envanter, kitap sayfaları, kılavuz yerleri ve notları, kavram başına soru hedefi.
- Kavram defteri: `sources/yogun-bakim/kavram/*.yaml`.
- Kitap: `npx tsx tools/quizforge/src/cli.ts yogunbakim sayfa <ilk> [son]`,
  `... yogunbakim ara "alıntı"`.
- Kılavuz: aynı komutlar `--belge <id>` ile.

## Soru

- Kök bir iki cümle; gerekiyorsa bir satır klinik bağlam ("Septik şoktaki hastada…"). Vaka
  başlığı (`**55K-…**`) yazma.
- Basamak: 1 tanım ve tanı ölçütü, 2 karar ve ilk adım, 3 komplikasyon, 4 gerekçe ve
  mekanizma, 5 iki bilgiyi birlikte isteyen soru. Zorluk: kolay %25, orta %50, zor %25.
- Tür: beş şıklı `coktan-secmeli` (yaklaşık %85), `acik-uclu` (yaklaşık %15; `beklenen` 1–2
  cümle, alıntıdan çıkar).
- `vurgu`: kökteki tek kilit ifade, kökte harfi harfine geçer; yoksa boş dizi.
- Envanterin her maddesi bir soruda karşılık bulsun; aynı bilgiyi iki soruda sorma.
- `hoca`, `devam`, `ogrenim`, `eski` alanlarını yazma.

## Kaynak

- Kitaptan soru: `kaynak: {yer: [pdf ilk, pdf son], alintilar}`; `belge` yazma.
- Kılavuzdan soru: `kaynak: {belge: "<id>", yer: [parça ilk, parça son], alintilar}`. Yalnız
  kavramın `kilavuz` kayıtlarındaki belgeden sorulur. Çeldiricilerin alıntısı da aynı
  belgenin aynı aralığından gelir.
- Kavramın notlu kılavuz kaydı varsa (kitap eski kalmış) o bilgiyi kılavuzdan sor, kitaptan
  sorma; kitabın eski önerisi o soruda en güçlü çeldirici olabilir, `neden`inde kılavuzun
  değiştirdiğini söyle, `alinti`sı kılavuz cümlesi olsun.
- Kitap ile kılavuz çelişiyorsa ve notta yazmıyorsa o bilgiyi sorma.
- Kaynak bir seçeneği "may", "can", "or" ya da "önerilebilir" ile açık bırakıyorsa o seçeneği çeldirici yapma; çeldirici kaynağın açıkça dışladığı bir şey olsun.
- Doğru şık ayırt edici ölçütlerin tamamını taşır; doğru şıkta olmayan bir koşul çeldiricide yer almaz.
- Açık uçlu soruda beklenen cevaptaki her terim ve kısaltma açılımı alıntıda geçer.

## Çıktı

`sources/yogun-bakim/build/soru/temel/<bolum>/<kavram>.json`, JSON dizisi:

```json
{
  "id": "<kavram>-b<basamak>-<sıra>",
  "kavram": "<kavram id>",
  "bolum": "<bölüm id>",
  "basamak": 2,
  "tur": "coktan-secmeli",
  "kok": "…",
  "vurgu": [],
  "siklar": [{ "anahtar": "A", "metin": "…" }],
  "dogru": "C",
  "celdirici": { "A": { "neden": "…", "alinti": "…" } },
  "cozum": [{ "type": "text", "md": "…" }],
  "kaynak": { "belge": "<kılavuz id>", "yer": [12, 13], "alintilar": ["…"] },
  "zorluk": "orta",
  "etiketler": []
}
```

Çözüm Türkçe ve öz: ilk blok bir iki cümle gerekçe, gerisi madde; doğru şıkkı yeniden okumaz,
en güçlü çeldiricinin neden elendiğini söyler.

Her kavram dosyasını yazınca koş:
`npx tsx tools/quizforge/src/cli.ts yogunbakim denetle --tur temel --bolum <bolum> --kavram <kavram>`
ve ağır bulgu kalmayana kadar düzelt.

Kendi dosyaların dışında depoda hiçbir dosyaya dokunma, git komutu çalıştırma, arka plan işi
başlatma. Konsol cp1254: `PYTHONIOENCODING=utf-8`. Yanıtında yalnız kavram başına soru
sayısını ve kaynakta karşılığını bulamadığın envanter maddelerini söyle.
