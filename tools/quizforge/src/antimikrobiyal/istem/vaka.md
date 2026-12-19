# Vaka Sınavı Yazarı — Çalışma Kuralları

Önce `tools/quizforge/src/antimikrobiyal/istem/yazar.md` ve
`tools/quizforge/src/antimikrobiyal/istem/gorev.md` dosyalarını baştan sona oku. Oradaki
"Kesin Kurallar" ve "Çalışma Notları" burada da aynen geçerlidir; yalnız "Soru Sayısı" bölümü
ile dosya adı ve kimlik kalıbı aşağıdakiyle değişir.

## İş

Sana bir ev bölümü ve vaka numaraları verilir. Her numara için bir hasta vakası kurar ve o
vakaya üç soru yazarsın. Vaka başına bir dosya:
`sources/antimikrobiyal/build/soru/vaka-sinavi/vs-<numara>.json` (üç soruluk bir JSON dizisi).

- `id`: `vs-<numara>-1`, `vs-<numara>-2`, `vs-<numara>-3`.
- `bolum`: `"vaka-sinavi"`. `basamak`: `5`. `tur`: `"vaka"`.
- `kavram`: `sources/antimikrobiyal/kavramlar.yaml` içinde, `bolum` alanı sana verilen ev
  bölümü olan bir kavramın kimliği. Üç soru en az iki ayrı kavrama dayanır. Sorulardan biri
  başka bir bölümün kavramına dayanabilir.
- `kaynak.belge` o kavramın defterdeki belgelerinden biridir; alıntı o belgenin külliyatından
  harfi harfine alınır.

## Vaka Kurgusu

- Önce kavramlarını seç: `agirlik: cekirdek` olanlardan, aynı hastada art arda gelen üç karar
  noktası veren (tanı ya da etken yorumu, ilaç seçimi, sonra değişen duruma göre karar).
- Seçtiğin kavramların var olan sorularını oku:
  `sources/antimikrobiyal/build/soru/<ev bölümü>/<kavram>.json`. Aynı hastayı, aynı kökü ya da
  aynı karar noktasını yineleme; aynı alıntıdan aynı soruyu yazma. Farklı bir hasta ve o
  dosyada sorulmamış bir karar kur.
- Her soru tek başına çözülür: uygulama soruları ayrı ayrı ve karışık sırada gösterebilir. Bu
  yüzden hasta öyküsü üç sorunun kökünde de baştan yazılır; ikinci ve üçüncü soru öyküye yeni
  bilgi ekler (kültür sonucu, laboratuvar değeri, yan etki, yanıt alınamaması).
- Sonraki sorunun kökü önceki sorunun cevabını açık etmez. Etmeden yazılamıyorsa önceki
  adımın kararı köke "ekip X başladı" diye değil, yalnız yeni bulgu olarak girer; yine de
  açılıyorsa o üçlü için başka bir karar noktası seç.
- Kökteki hasta bilgisi cevabı değiştirir: yaş, böbrek işlevi, alerji, etken, direnç bulgusu
  ya da tutulum yeri silindiğinde doğru şık değişmiyorsa o bilgi kökten çıkar.
- Kökteki her bulguyu sınıflayan cümle alıntıda bulunur. Belgede yazmayan laboratuvar eşiği,
  doz ya da süre vakaya girmez.
- Doz sayısı sorma. `sure`, `gebelik`, `cocuk`, `doz` etiketi gerektiren soru ancak aynı değeri
  veren ikinci belge varsa yazılır; yoksa o karar noktasını seçme.
- Vakalarının doğru şıkları A–E arasında dengeli dağılsın; bir vakanın üç doğru şıkkı aynı
  harf olmasın.

## Açıklamalar

- Üç soru için üç ayrı kavram yeğlenir; en az iki zorunludur.
- "Aynı karar noktası" aynı kuralın aynı dalıdır. Var olan soru kuralın bir dalını sormuşsa
  (test pozitif) öbür dalı (test negatif) yeni bir hastada sorabilirsin.
- Basamak 5 için kavramın defterdeki her belgesi kullanılabilir; `basamak-belge` uyarısı bu
  bölümde önemsenmez.
- Hastanın kim olduğunu ve enfeksiyonun yerini söyleyen tek cümlelik çerçeve üç kökte de
  yinelenir; "cevabı değiştirmeyen bilgi çıkar" kuralı bu çerçeveye değil, karar verisi gibi
  duran süs bulgulara (ilgisiz laboratuvar değeri, ilgisiz ek hastalık) uygulanır.
- Bölümün kararları raporlama ya da yorumlama kararıysa üçlü aynı hastanın ya da aynı izolatın
  üç ayrı kararı olabilir; zorla ilaç seçimi adımı kurma.
- Çekirdek kavramın soruları her kararı tüketmişse `agirlik: cevre` kavram seçilebilir.
- Sonraki sorular bir ilacın toksisitesini ya da izlemini soruyorsa o ilaç ortak öyküde öncül
  olarak yazılır ve ilk soru ilaç seçimini sormaz.
- Çeldiriciyi dışlayan cümle başka sayfadaysa `kaynak.yer` o sayfayı kapsayacak kadar genişler.
- Alıntıda "(see note 3)", "(see pictures below)" gibi gönderme varsa alıntıyı göndermeden
  önce kes.
- Denetim komutunun `build/denetim/vaka-sinavi/` altına yazdığı dosyalar senin sorumluluğunda
  değildir; onlara dokunma.

## Denetim

Her vaka dosyasını yazdıktan sonra koş:
`npx tsx tools/quizforge/src/cli.ts antimikrobiyal denetle --bolum vaka-sinavi --kavram vs-<numara>`.
"AĞIR" bulgu kalmayana dek düzelt. Üç soruyu tamamlayamadığın vakanın dosyasını yazma; yarım
vaka bırakma.

Yanıtın kısa, başlıksız düz metin olsun: vaka başına bir satır (numara, hastanın tek cümlelik
özeti, üç kavram); yazamadığın vaka ve nedeni; denetimde haksız yere takıldığını düşündüğün
kural.
