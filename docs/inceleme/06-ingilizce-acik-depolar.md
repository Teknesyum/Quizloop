# İngilizce Alanındaki Açık Depolar

Tarih: 2026-10-05. Lisanslar deponun LICENSE dosyasından (veya GitHub lisans API'sinden) okundu. Mekanizma notları README ve issue sayfalarına dayanır; kod okunmadı, belirtilmeyen yer "doğrulanmadı" diye işaretlendi. Toplam 17 depo.

## Depo Tablosu

| Depo (bağlantı) | Lisans | Mekanizma | Tuzak | Bize Ders |
|---|---|---|---|---|
| [LibreLingo/LibreLingo](https://github.com/LibreLingo/LibreLingo) | AGPL-3.0 (içerik ayrı olabilir, CC) | YAML kurs biçimi, beceri ağacı; alıştırmalar kurs verisinden türetilir; yükleyici ve JSON dışa aktarım paketleri | Haziran 2026'da arşivlendi, bakımcı bıraktı; forklar dağınık | Kurs biçimi insan düzenlenebilir olmalı; tek bakımcıya bağımlı kalma, biçim belgeli ve ayrıştırıcı bağımsız olsun |
| [ankitects/anki](https://github.com/ankitects/anki) | AGPL-3.0+ (parçalar BSD/MIT/CC BY 4.0) | Not tipleri, cloze, FSRS zamanlayıcı; 444 açık issue | Lisans karması; paylaşımlı destelerde kalite denetimi yok | Cloze ve not tipi modelini örnek al; paylaşımlı içeriğin lisansı ayrıca izlenmeli |
| [LuteOrg/lute-v3](https://github.com/LuteOrg/lute-v3) | MIT | Okuma tabanlı; kelime durumu 1-5, metin ayrıştırma, eklenti mimarisi | Açık issue çoğu sözlük/ayrıştırma sorunu (iframe engelleme, dile özgü bölme, segfault) | Üçüncü taraf sözlüğe canlı bağımlılık kırılgan; kelime durumu basit kalmalı |
| [open-spaced-repetition/py-fsrs](https://github.com/open-spaced-repetition/py-fsrs) | MIT | FSRS, 21 ağırlık; isteğe bağlı optimizer; UTC, azami aralık 36.500 gün | Optimizer geçmiş veri ister (soğuk başlangıç); sonuç Anki'den hafif sapar | Varsayılan ağırlıkla başla; 20-40 bin soruda her kart için ayrı kalibrasyon yapma |
| [Maximax67/cefrpy](https://github.com/Maximax67/cefrpy) | MIT | CEFR-J + Google Ngram sıklığı + sözcük türü ile kelime düzeyi; ~900 KB veri | Listede olmayan kelime boş döner; düzey kural/sıklık çıkarımı, uzman etiketi değil | Kelime düzeyini otomatik doğrulama için kullan, tek hakem yapma; bulunamayanı işaretle |
| [AMontgomerie/CEFR-English-Level-Predictor](https://github.com/AMontgomerie/CEFR-English-Level-Predictor) | MIT | Metnin CEFR düzeyini XGBoost ile tahmin; API/Docker | Eğitim verisi ve doğruluk README'de belirtilmemiş (doğrulanmadı); son güncelleme 2024 | Okuma parçası düzeyi için yardımcı sinyal; ölçütsüz güvenme |
| [yukiar/CEFR-SP](https://github.com/yukiar/CEFR-SP) | Kod için dosya yok; veri: Wiki-Auto CC BY-SA 3.0, SCoRE CC BY-NC-SA 4.0, Newsela izinli | 17 bin cümle, iki uzman etiketi, A1-C2 = 1-6 | NC alt kümesi ticari/AGPL dağıtımı bozar; Newsela erişim ister | Cümle düzeyi regresörü için tek altın ölçüt; NC veriyi eğitimde kullanıp dağıtma |
| [textstat/textstat](https://github.com/textstat/textstat) | MIT | Flesch, SMOG, Dale-Chall vb. okunabilirlik formülleri | Cümle sayımı hatalı (#77), katsayı hataları (#222, #191), boş metinde istisna; SMOG kısa metinde geçersiz | Okunabilirlik formülü CEFR değildir; yalnızca uzun parçada kaba filtre |
| [obss/disgem](https://github.com/obss/disgem) | Apache-2.0 | BERT/RoBERTa maskeli dil modeliyle aday üretimi, sonra seçim (top-k, dispersion); eğitim gerekmez; CLOTH, DGen verisi | Doğruluk riski: aday da doğru cevap olabilir; bilinen sorun listesi yok | Çeldirici adayını modelle üret ama "ikinci doğru" riskini ayrı doğrula |
| [DRSY/DGen](https://github.com/DRSY/DGen) | Lisans dosyası yok | WordNet'ten aday, öğrenmeli sıralama ile seçim | Lisans yok, web servisi kapalı, 2021'den beri durgun | Kuralla aday (WordNet) + sıralama iyi fikir; kodu kopyalama |
| [lmasz/interactive-cloze-tester](https://github.com/lmasz/interactive-cloze-tester) | Lisans dosyası yok | 5 şık; aynı sözcük türünden, Brown derlemi; bigram olasılığıyla eleme | Brown derlemi eski; lisans yok; bigram isteğe bağlı | Sözcük türü + dil modeli süzgeci basit ve ucuz bir taban çizgisi |
| [hprtmn/tatoeba2anki](https://github.com/hprtmn/tatoeba2anki) | MIT | Tatoeba TSV temizle, yinelenenleri at, kelimeye ve karmaşıklığa göre süz | Tatoeba çevirileri düzensiz; 2022'den beri durgun | Tatoeba cümlesi iyi ham madde ama temizlik ve düzey süzgeci şart |
| [hermitdave/FrequencyWords](https://github.com/hermitdave/FrequencyWords) | Kod MIT, içerik CC BY-SA 4.0 | OpenSubtitles'tan sıklık listeleri (en_50k) | Altyazı dili konuşma ağırlıklı, küfür/özel ad gürültüsü; içerik paylaşım-aynı-lisans | Sıklık sıralaması düzey için yardımcı; içerik lisansı kaynak notunda belirtilmeli |
| [Sergei-Rudenkov/a1c2](https://github.com/Sergei-Rudenkov/a1c2) | Lisans dosyası yok | Cambridge sözlüğünden kazıyarak CEFR düzeyi | Telif ve kazıma izni belirsiz; 2016'dan beri ölü | Ticari sözlük düzeylerini kazıma; yalnızca CEFR-J gibi açık listeler |
| [mthmrphss/yds](https://github.com/mthmrphss/yds) | Lisans dosyası yok | questions.json + manifest.json; 11 tür, 3 zorluk, 550 özgün soru; güncellemede kullanıcı geçmişi korunur | Lisans yok (kullanım hakkı belirsiz); sayı küçük | YDS tür listesi ve manifest ile uzaktan güncelleme düzeni yararlı; içeriği alma |
| [EnesKonur/YDS-Soru](https://github.com/EnesKonur/YDS-Soru) | Lisans dosyası yok | ÖSYM PDF'lerini ayrıştırıp JSON'a çevirir, süzme arayüzü | ÖSYM telif riski, PDF ayrıştırma araçları toplu kopyalamayı kolaylaştırıyor | ÖSYM sorusunu paketleme; yalnızca tür ve biçim bilgisi al |
| [freedict/fd-dictionaries (eng-tur)](https://github.com/freedict/fd-dictionaries/tree/master/eng-tur) | GPL (gtksozluk2'den) | TEI XML; ';' ile anlamlara bölünmüş | Bölme yanlış yerden olabilir, bakımsız, GPL bulaşması | EN-TR anlam için tek başına yetersiz; GPL içerik modüle karışmasın |
| [tatuylonen/wiktextract](https://github.com/tatuylonen/wiktextract) | MIT (çıktı CC BY-SA 3.0/4.0 + GFDL) | Wiktionary dökümünden yapılandırılmış JSON; kaikki.org hazır dosyalar | Çıktı paylaşım-aynı-lisans; çeviri kapsamı eşit değil | Çeviri/örnek için en zengin açık kaynak; atıf ve lisans yükü modül lisansını belirler |

## Ortak Dersler

1. Hiçbir açık depo her yanlış şık için açıklama üretmiyor; bu alan boş, özgün değerimiz bu.
2. Çeldirici üretimi iki aşama: aday üret (WordNet, maskeli model, sözcük türü), sonra süz. Süzgeç olmadan "ikinci doğru cevap" sızar.
3. Düzey atama tek kaynaktan yapılmaz: kelime listesi (CEFR-J), sıklık, cümle düzeyi modeli ve elle örneklem birlikte kullanılmalı.
4. Okunabilirlik formülleri (textstat) CEFR yerine geçmez ve kısa metinde kırılgandır; kaba filtre olarak kullan.
5. Veri lisansı kod lisansından ayrı izlenmeli: CC BY-SA içerik (Wiktionary, FrequencyWords) ve NC içerik (CEFR-SP SCoRE) AGPL modül dağıtımını etkiler; kaynak başına lisans alanı tut.
6. Lisanssız depo "serbest" değildir: YDS depolarının hiçbiri kullanılabilir değil; ÖSYM sorusu telif riski taşır, özgün üretim şart.
7. Tek bakımcılı proje ölür (LibreLingo arşivlendi, a1c2 ve DGen durgun); içerik biçimi bağımsız ve belgeli olmalı.
8. FSRS'te varsayılan ağırlıkla başla; optimizer için geçmiş veri gerekir, soğuk başlangıç kaçınılmaz.
9. Üçüncü taraf canlı bağımlılık (Lute'un sözlük iframe'leri) kırılır; modül kendi içinde tam olsun.
10. Tatoeba ve Wiktionary iyi ham madde ama çeviri ve anlam bölme hataları (eng-tur örneği) doğrulama hattını zorunlu kılar.
