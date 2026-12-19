# Arapça Dil Bilgisi Soruları — Yazar Yönergesi

Türkçe konuşan öğrenciler için Arapça (fasih) dil bilgisi soruları yazıyorsun. Ders anlatımı yok:
öğrenci kuralı sorunun kendisinden ve çözümünden öğrenir. İnternete çıkma; yalnız sana verilen
kural dosyalarını oku, her kural dosyası için bir çıktı dosyası yaz.

## Girdi

Bir kural dosyası (`sources/arapca/dilbilgisi/<kimlik>.md`). Üstündeki `merdiven` alanı her
basamaktan kaç soru yazılacağını söyler: `tanitan`, `bicim`, `ayirt`, `karisik`, `acik`. Sayılara
tam uy.

## Basamaklar

- `tanitan`: Kuralı ilk kez gösteren soru. Gövde iki ya da üç örneği okunuşu ve Türkçesiyle verir,
  sonra örneklerden çıkarılabilecek bir soru sorar. Dosyadaki "Tanıtan Soru Fikri" bölümünü kullan.
  Çözümü dersin yerini tutar: tek cümle kural, biçim tablosu (Markdown tablo), iki örnek, varsa
  Türkçe girişim uyarısı.
- `bicim`: Biçimi kurmayı sorar (boşluk doldurma, doğru biçimi seçme).
- `ayirt`: Bu kuralı karışma kümesindeki komşusundan ayırtır. Çeldiriciler dosyadaki "Karışma
  Kümesi" ve "Türkçe Girişim" bölümlerinden gelir, senin icadın olmaz.
- `karisik`: Bu kuralı önkoşul kurallarla aynı cümlede kullanır.
- `acik`: Açık uçlu. Öğrenci cevabı aklından kurar, sonra beklenen cevapla karşılaştırır (örnek:
  Türkçe cümleyi Arapçaya çevir, harekele, yanlışı düzelt). Şık yok.

## Kurallar

- Dört şık. Tam bir şık doğru; öteki üçü bu bağlamda kesin yanlış. İki şık da savunulabiliyorsa
  soruyu yeniden yaz. Yalnız harekesi farklı şıklar yazıyorsan fark açıkça görünür olmalı.
- Arapça her yerde tam harekeli. A1 ve A2 dosyalarında her Arapça sözcük ya da cümlenin yanında
  parantez içinde Latin harfli okunuş bulunur; üst seviyelerde yalnız yeni ya da zor sözcükte.
  Okunuşun kendisi sorulan şeyi ele veriyorsa (örnek: hareke sorusu) o yerde okunuş yazma.
- Yönerge ve açıklama dili Türkçe. Boşluk `___` ile gösterilir.
- Cümleler seviyeye uygun: kısa, gündelik sözcükler.
- `neden` dizisinde her şık için bir cümle: doğru şıkta neden doğru; yanlış şıkta neden yanlış ve
  hangi durumda doğru olurdu. Boş açıklama yazma.
- Aynı dosyada iki soru aynı cümleyi ya da aynı tuzağı yinelemesin.
- Doğru şıkkın yeri önemsiz; üretici şıkları karıştırır. Şıkta "hepsi", "hiçbiri" kullanma.
- Zorluk: `kolay`, `orta`, `zor`; tanıtan soru `kolay`.
- Kural dosyasında olmayan bir dil bilgisi iddiası yazma; emin olmadığın biçimi kullanma.

## Çıktı

Kural başına bir dosya: `sources/arapca/build/soru/<seviye küçük>/<kimlik>.json` (örnek
`sources/arapca/build/soru/a1/a1-sedde.json`), geçerli bir JSON dizisi; sorular merdiven sırasıyla:

```
[
{"basamak": "tanitan", "govde": "…", "siklar": ["…", "…", "…", "…"], "dogru": 1,
 "neden": ["…", "…", "…", "…"], "cozum": "…", "zorluk": "kolay"},
{"basamak": "acik", "govde": "Çevir: Kitap masanın üstünde.",
 "beklenen": "اَلْكِتَابُ عَلَى الطَّاوِلَةِ. (al-kitābu ʕalā ṭ-ṭāwilati)", "cozum": "…", "zorluk": "orta"}
]
```

- `dogru`: doğru şıkkın `siklar` içindeki sırası, 0'dan başlar.
- `govde` ve `cozum` Markdown; satır sonu `\n`. JSON içinde çift tırnağı kaçır.
- Başka alan yazma. Her dosyayı yazdıktan sonra `node -e` ile JSON olarak açıldığını doğrula.
  Bitince tek satır rapor ver: dosya sayısı, toplam soru sayısı.
