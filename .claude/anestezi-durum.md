# Anestezi 0.4.0 — Durum (2026-10-27)

- 38 bölüm / 4130 soru zaten jüri biçiminde (0.3.0). Kalan iş: 429 kavram anlatımını 1.3.0 sırasına yazmak.
- Yedek: sources/anestezi-bitirme/arac/yedek/kavram-0.3.0/
- Yazar çıktıları: sources/anestezi-bitirme/arac/cikti/<kavram-id>.json (kavram başına; eksikler yeniden yazılır)
- Birleştirme: npx tsx sources/anestezi-bitirme/arac/birlestir.mts  (idempotent değil: bir kez, çıktılar tamamlanınca; yedekten geri dön)
- Denetim: npx tsx sources/anestezi-bitirme/arac/a.mts defter
- Sonra: STANDART 1.3.0 (paketle.ts yapıldı), module sürümü 0.4.0 (sources/.../kaynak.yaml surum), `a.mts paketle --surum 0.4.0`, uygulamada kur, zincirli vaka dene, rapor.
- cli.ts hafizlik/uret.ts hatasıyla açılmıyor olabilir; a.mts kullan.
- Dalga 1: 13 ajan başlatıldı; çıktı arac/cikti/ (kavram başına json). Sonra: birlestir (tek sefer), defter, paketle.
- Birleştirme yapıldı (429), defter 0 hata. Sıra: paketle 0.4.0
