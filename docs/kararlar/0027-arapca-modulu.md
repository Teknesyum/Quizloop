# 0027 — Arapça Modülü

Tarih: 2026-10-07. Durum: uygulandı (0.1.0).

## Karar

Türkçe konuşanlar için Arapça (çağdaş standart Arapça) modülü, İngilizce modülünün (0023) hattıyla
kurulur: sabitlenmiş kaynak, yazar ajan, kör denetçi ajan, kural dosyaları, kural başına soru
merdiveni, kör çözüm, tek `.qlmod`. Kod `tools/quizforge/src/arapca/`, kaynaklar `sources/arapca/`.

## Kaynaklar

| Kaynak                                         | Ne İçin                                                | Lisans                       | SHA-256 (İlk 16) |
| ---------------------------------------------- | ------------------------------------------------------ | ---------------------------- | ---------------- |
| Wiktionary Arapça girişleri, Kaikki.org dökümü | Harekeli biçim, okunuş, tür, İngilizce açıklama, örnek | CC BY-SA 4.0                 | 19985dbf8b729c2a |
| Vikisözlük Arapça girişleri, Kaikki.org dökümü | Türkçe karşılık önerisi                                | CC BY-SA 4.0                 | 4afe6a0c980cd5f8 |
| FrequencyWords 2018 ar_50k (OpenSubtitles)     | Sıklık sırası                                          | MIT kod, CC BY-SA 4.0 içerik | bbe98b4b92902b39 |

Tam özetler `tools/quizforge/src/arapca/kaynak.ts` içindedir. Kaikki dökümünün adresi sürümsüzdür;
dosya yenilenirse özet tutmaz ve `kaynak` komutu durur, o zaman özet bilerek güncellenir.

## İngilizceden Ayrılan Yerler

- **Seviye CEFR değildir.** Açık lisanslı tek CEFR'li Arapça liste KELLY'dir ve ticari olmayan
  kullanım şartı taşır (CC BY-NC-SA); AGPL ile dağıtılan modüle giremez. Seviyeler sıklık sırasından
  bantla türetilir: ilk 500 yazım A1, sonraki 800 A2, 1100 B1, 1400 B2, 1400 C1, kalanı C2. Modül
  açıklaması bunu söyler.
- **Omurga harekesiz yazımdır.** Sıklık listesi harekesizdir; aynı yazım birden çok sözcük olabilir
  (`من`: `مِنْ` ve `مَنْ`). Yazar ajan o yazımı sık yapan sözcüğü seçer, gerekirse iki sözcük yazar,
  hiçbir aday sıklığı açıklamıyorsa satırı boş bırakır.
- **Uzlaşma ölçüsü.** Kör denetçi aynı harekeli sözcüğün aynı türdeki başka bir anlamını seçerse
  uzlaşma sayılır: kartın gösterdiği sözcük aynıdır. Başka sözcük ya da `null` çelişkidir, deftere
  girmez (`build/celiski.json`). Hakem turu yoktur.
- **Okunuş** Wiktionary'nin bilimsel çevriyazısından kuralla Türkçe harfe çevrilir (`kitāb` →
  `[Kitâb]`, `okunus.ts`): uzun ünlü şapkalı, `š` ş, `j` c, `q` k, `w` v, `ḡ` ğ, kalın ünsüzler
  ince karşılığıyla, hemze ve ayn ünlü yanında kesme. Ayrı okunuş sözlüğü yoktur.
- **Örnek cümle** Wiktionary'den gelir, Türkçesini yazar ajan yazar; denetlenmez. Wiktionary'de
  örneği olmayan 6.201 kartın cümlesini (harekeli Arapça, okunuş, Türkçe) yazar ajan yazdı:
  `sources/arapca/kelime/ornek.jsonl`. Bunlar da denetlenmedi; 0.1.4 ile 7.360 kartın hepsi örnekli.
- **Kör çözüm** yalnız dil bilgisi sorularına uygulanır; kelime kartı zaten kör denetimden geçer.
- **Dil bilgisi izlencesi** açık bir profilden gelmez (yoktur); yaygın öğretim sırasıyla
  `istem/kural.md` içinde yazılıdır. A1 yazıyla (harfler, harekeler) başlar.

## Açık Kalanlar

- Gözden geçirme (üçüncü ajan) turu yapılmadı.
- Sıklık listesi altyazı derlemidir; konuşma dili ağırlıklıdır ve üst bantlarda gürültülüdür.
- Örnek cümlelerin bir kısmı klasik metinlerdendir.

## 0.2.0 (2026-10-27)

Modül standardı 1.3.0'a çekildi: `standart`, `sessionSize: 60`, 84 kuralın konu anlatımı
(`anlatim.ts`, kural dosyasından: öz, biçim maddeleri, tablolar, Türkçe girişim, sık hata, örnekler).
Anlatım kavram başına yazılır, 912 dil bilgisi sorusuna bağlanır. Kelime kartlarında anlatım
yoktur: kavram sözcüğün kendisidir ve anlatımı cevabı ele verirdi. Zincirli soru (`devam`) yok.
`uret` anlatımı ve standart alanlarını kendisi yazar. Gömülü kopya `npm run varsayilan` ile 0.2.0.
