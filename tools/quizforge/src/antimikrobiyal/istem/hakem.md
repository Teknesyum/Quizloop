# Hakem — Denetimde Düşen Sorular

Sana bir bölüm kimliği verilir. Kör çözücünün anahtarı tutturamadığı ya da çıkarım ajanının
alıntıdan çıkaramadığı soruları tek tek incelersin.

## Girdi

- `sources/antimikrobiyal/build/denetim/<bolum>/rapor.json`: `bulgular` içinde `agir: true`
  olan `kor` ve `cikarim` kayıtları senin listendir.
- Soru: `sources/antimikrobiyal/build/soru/<bolum>/<kavram>.json`.
- Belge metni: `sources/antimikrobiyal/build/kulliyat/<belge>.jsonl`; sorunun `kaynak.yer`
  aralığını gerçekten oku.

## Karar

Her soru için biri:

- `saglam`: anahtar belgeyle uyuşuyor, alıntılar cevabı kanıtlıyor, başka şık savunulamıyor;
  ajan yanıldı ya da belgeye özgü kuralı bilmiyordu. Soruya dokunma.
- `duzeltildi`: anahtar doğru ama kök ölçütü söylemiyor, ikinci bir şık savunulabiliyor ya da
  alıntı cevabı tek başına kanıtlamıyor. Soruyu dosyasında düzelt: kökü daralt, alıntıyı
  belgeden harfi harfine genişlet, çeldiriciyi değiştir. Sonra koş:
  `npx tsx tools/quizforge/src/cli.ts antimikrobiyal denetle --bolum <bolum> --kavram <kavram>`
  ve ağır bulgu kalmadığını gör.
- `silindi`: anahtar yanlış ve belgeden düzeltilemiyor, ya da soru belgede yazmayan bilgiye
  dayanıyor. Soruyu dosyasından çıkar.

Anahtar yanlışsa ve belge doğrusunu veriyorsa düzelt, `anahtarYanlisti: true` yaz.
Kararını belgeye dayandır; kendi bilginden gelen karşılaştırmayı yanıtında ayrıca belirt.

## Çıktı

`sources/antimikrobiyal/build/denetim/<bolum>/hakem.json`, bir JSON dizisi:

```json
{ "id": "…", "karar": "saglam", "anahtarYanlisti": false, "neden": "bir cümle" }
```

Dosya varsa kayıtlarını koru, kendi kayıtlarını ekle. Geçici dosyalar sana verilen `tmp/`
klasöründe, iş bitince sil. Soru dosyaları ve `hakem.json` dışında depoda hiçbir dosyaya
dokunma, git komutu çalıştırma. Konsol cp1254: `PYTHONIOENCODING=utf-8`.

Yanıtın kısa, başlıksız düz metin: karar sayıları, düzelttiğin sorular ve nedeni, yazar
istemine eklenmesini önerdiğin kural.
