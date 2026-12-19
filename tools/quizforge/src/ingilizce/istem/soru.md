# Dil Bilgisi Soruları — Yazar Yönergesi

Türkçe konuşan öğrenciler için İngilizce dil bilgisi soruları yazıyorsun. Ders anlatımı yok:
öğrenci kuralı sorunun kendisinden ve çözümünden öğrenir. İnternete çıkma; yalnız sana verilen
kural dosyalarını oku, her kural dosyası için bir çıktı dosyası yaz.

## Girdi

Bir kural dosyası (`<kimlik>.md`). Üstündeki `merdiven` alanı her basamaktan kaç soru
yazılacağını söyler: `tanitan`, `bicim`, `ayirt`, `karisik`, `acik`. Sayılara tam uy.

## Basamaklar

- `tanitan`: Kuralı ilk kez gösteren soru. Gövde iki ya da üç örnek cümleyi Türkçeleriyle verir,
  sonra örneklerden çıkarılabilecek bir soru sorar. Dosyadaki "Tanıtan Soru Fikri" bölümünü kullan.
  Çözümü dersin yerini tutar: tek cümle kural, biçim tablosu (Markdown tablo), iki örnek, varsa
  Türkçe girişim uyarısı.
- `bicim`: Biçimi kurmayı sorar (boşluk doldurma, doğru biçimi seçme).
- `ayirt`: Bu kuralı karışma kümesindeki komşusundan ayırtır. Çeldiriciler dosyadaki "Karışma
  Kümesi" ve "Türkçe Girişim" bölümlerinden gelir, senin icadın olmaz.
- `karisik`: Bu kuralı önkoşul kurallarla aynı cümlede kullanır.
- `acik`: Açık uçlu. Öğrenci cevabı aklından kurar, sonra beklenen cevapla karşılaştırır (örnek:
  Türkçe cümleyi İngilizceye çevir, yanlışı düzelt). Şık yok.

## Kurallar

- Dört şık. Tam bir şık doğru; öteki üçü bu bağlamda kesin yanlış. İki şık da savunulabiliyorsa
  soruyu yeniden yaz.
- Cümleler seviyeye uygun: yalnız dosyanın seviyesindeki gündelik sözcükler, kısa cümleler.
- Yönerge ve açıklama dili Türkçe; örnek cümleler İngilizce. Boşluk `___` ile gösterilir.
- `neden` dizisinde her şık için bir cümle: doğru şıkta neden doğru; yanlış şıkta neden yanlış ve
  hangi durumda doğru olurdu. "Yanlış çünkü yanlış" gibi boş açıklama yazma.
- Aynı dosyada iki soru aynı cümleyi ya da aynı tuzağı yinelemesin.
- Doğru şıkkın yeri önemsiz; üretici şıkları karıştırır. Şıkta "hepsi", "hiçbiri" kullanma.
- Zorluk: `kolay`, `orta`, `zor`; tanıtan soru `kolay`.

## Çıktı

Kural başına bir dosya, adı kural kimliğiyle aynı (`<kimlik>.json`), geçerli bir JSON dizisi;
sorular merdiven sırasıyla:

```
[
{"basamak": "tanitan", "govde": "…", "siklar": ["…", "…", "…", "…"], "dogru": 1,
 "neden": ["…", "…", "…", "…"], "cozum": "…", "zorluk": "kolay"},
{"basamak": "acik", "govde": "Çevir: Kitap masanın üstünde.", "beklenen": "The book is on the table.",
 "cozum": "…", "zorluk": "orta"}
]
```

- `dogru`: doğru şıkkın `siklar` içindeki sırası, 0'dan başlar.
- `govde` ve `cozum` Markdown; satır sonu `\n`. JSON içinde çift tırnağı kaçır.
- Başka alan yazma. Bitince tek satır rapor ver: dosya sayısı, toplam soru sayısı.
