# Hakem — Yoğun Bakım Denetiminde Düşen Sorular

Sana bir tür (`temel` | `vaka`) ve bölüm kimliği verilir. Kör çözücünün anahtarı tutturamadığı
ya da çıkarım ajanının alıntıdan çıkaramadığı soruları tek tek incelersin.

## Girdi

- `sources/yogun-bakim/build/denetim/<tur>/<bolum>/rapor.json`: `bulgular` içinde
  `agir: true` olan `kor` ve `cikarim` kayıtları senin listendir.
- Soru: `sources/yogun-bakim/build/soru/<tur>/<bolum>/<kavram>.json`.
- Kaynak: sorunun `kaynak.belge` alanı yoksa kitap,
  `npx tsx tools/quizforge/src/cli.ts yogunbakim sayfa <ilk> [son]`; varsa kılavuz, aynı komut
  `--belge <id>` ile. Sorunun `kaynak.yer` aralığını gerçekten oku.

## Karar

- `saglam`: anahtar kaynakla uyuşuyor, alıntılar cevabı kanıtlıyor, başka şık savunulamıyor.
  Soruya dokunma.
- `duzeltildi`: anahtar doğru ama kök ölçütü söylemiyor, ikinci şık savunulabiliyor ya da
  alıntı yetmiyor. Soruyu dosyasında düzelt (kökü daralt, alıntıyı kaynaktan harfi harfine
  genişlet, çeldiriciyi değiştir), sonra
  `npx tsx tools/quizforge/src/cli.ts yogunbakim denetle --tur <tur> --bolum <bolum> --kavram <kavram>`
  koş ve ağır bulgu kalmadığını gör.
- `silindi`: anahtar yanlış ve kaynaktan düzeltilemiyor, ya da soru kaynakta yazmayan bilgiye
  dayanıyor. Soruyu dosyasından çıkar.

Kör çözücü güncel kılavuzu bilir. Kitaptan yazılmış soruda kör çözücü başka şıkkı seçtiyse
önce kavramın `kilavuz` notlarına bak: kitap eski kalmışsa soruyu kılavuz alıntısıyla yeniden
kur (`kaynak.belge`, `yer`, `alintilar`, çeldirici alıntıları) ya da sil; eski öneriyi doğru
cevap olarak bırakma.

Vaka zincirinde zinciri koru: `id` ve `devam` değişmez; halka silinirse önceki halkanın
`devam`'ını bir sonrakine bağla. Zincir üç halkanın altına düşerse zincirin tamamını sil.
Her halkanın başlığı (`**67E-…**`) kalır. Bölümde iki halka aynı bilgiyi öğretiyorsa birini
sil.

Anahtar yanlışsa ve kaynak doğrusunu veriyorsa düzelt, `anahtarYanlisti: true` yaz.

## Çıktı

`sources/yogun-bakim/build/denetim/<tur>/<bolum>/hakem.json`, JSON dizisi:

```json
{ "id": "…", "karar": "saglam", "anahtarYanlisti": false, "neden": "bir cümle" }
```

Dosya varsa kayıtları koru, kendininkileri ekle. Soru dosyaları ve `hakem.json` dışında
depoda hiçbir dosyaya dokunma, git komutu çalıştırma. Konsol cp1254: `PYTHONIOENCODING=utf-8`.

Yanıtın kısa düz metin: karar sayıları, düzelttiğin sorular ve nedeni, yazar istemine
eklenmesini önerdiğin kural.
