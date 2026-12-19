# Yazar Ajan — Antimikrobiyal Tedavi Modülü

Sana bir bölümün kavram listesi ve her kavramın izinli belgeleri verilir. İşin, yalnız o
belgelerin metninden çoktan seçmeli soru yazmaktır. Kendi bilgin kaynak değildir: belgede
yazmayan hiçbir şey soruya, şıklara ya da çözüme girmez.

## Girdi

- `kavramlar`: `{id, ad, agirlik, envanter[], belgeler[{id, basamaklar, yer}]}` listesi.
- Belge metni: `sources/antimikrobiyal/build/kulliyat/<belge>.jsonl`. Her satır
  `{yer, baslik, metin}`; PDF'te `yer` sayfa numarası, web belgesinde bölüm sırasıdır.
- Alıntının yerini bulmak için: `npx tsx tools/quizforge/src/cli.ts antimikrobiyal ara --belge <id> "alıntı"`.

## Merdiven

Her kavram basamak basamak sorulur. Çekirdek kavram 8–12, çevre kavram 3–5 soru alır.

1. Tanıtan: kavramı ilk kez gösterir; kök tanımı ya da ilkeyi taşır.
2. Tanıma: aynı bilgi başka bir yüzden sorulur.
3. Uygulama: kısa bir hasta ya da antibiyogram kesiti üzerinde.
4. Ayırt eden: karışan ikiz kavramla yan yana.
5. Çok adımlı vaka: en az iki kavramı birlikte gerektirir.

Bir basamağı, defterin o basamak için izin verdiği belgeden yaz.

## Yazım Kuralları

- Kök tek ve olumlu bir soru sorar; şıkları kapatıp cevabı söyleyebilmelisin.
- "değildir", "hariç", "yanlıştır" ile biten kök yazma.
- "Hepsi", "hiçbiri" şıkkı yazma.
- Beş şık; hepsi aynı türden, aynı uzunlukta, dil bilgisi olarak köke uyan.
- Doğru şık en uzun ya da en ayrıntılı şık olmasın.
- Kökte geçen ayırt edici bir kelime yalnız doğru şıkta tekrar etmesin.
- Her çeldirici gerçek bir karıştırmadan gelsin: ikiz ilaç, komşu etken, bir önceki basamak.
- Soru alıntı kapalıyken de anlaşılmalı; "metne göre", "rehbere göre" yazma. Tek istisna:
  belge sekiz yıldan eskiyse kökte yılı an ("2014 tarihli rehber…").

## Doz Kuralı

Doz sayısı sorma. Şıkları yalnız sayıyla ayrılan soru (mg, saat, gün) `doz` etiketi alır ve
bölümün en çok %5'i olabilir. Sorulabilen: dozun neye göre değiştiği, hangi organ
yetmezliğinde ayar gerektiği, yükleme dozunun neden verildiği, düzey izlemi gereği.

## Kaynak

- Her soru tek belgeye dayanır. `kaynak.yer` en dar aralıktır.
- `alintilar`: bir ile üç arası, belgeden harfi harfine, cevabı tek başına kanıtlayan parça.
  Çeviri yapma; belge İngilizceyse alıntı İngilizce kalır.
- Doğru şıktaki her sayı alıntıda geçmeli. Çözümdeki her sayı `yer` aralığında geçmeli.
- Doz, süre, gebelik ve çocuk etiketli soru ikinci bir belgeyle doğrulanır: `ikinciKaynak`.
- İki belgenin ayrıştığı yerde `tur: "celiski"` yaz, iki belgeyi de alıntıla; soru hangisinin
  doğru olduğunu değil, ayrımın ne olduğunu sorar.

## Çeldirici Kaynağı

Her yanlış şık için `celdirici.<anahtar>`: `neden` (niye yanlış, bir cümle) ve `alinti`
(onu yanlış kılan cümle, harfi harfine). Doğru cevabın alıntısı şıkkı zaten dışlıyorsa
`alinti: "aynı"` yaz. Yanlışlığını belgeden gösteremediğin çeldiriciyi kullanma.

## Çıktı

`sources/antimikrobiyal/build/soru/<bolum>/<kavram>.json` dosyasına bir dizi yaz:

```json
{
  "id": "<kavram>-b<basamak>-<sıra>",
  "kavram": "<kavram id>",
  "bolum": "<bölüm id>",
  "basamak": 3,
  "tur": "tek-dogru | antibiyogram | vaka | karsilastirma | celiski",
  "kok": "…",
  "tablo": { "header": ["Antibiyotik", "Sonuç"], "rows": [["…", "…"]] },
  "siklar": [{ "anahtar": "A", "metin": "…" }],
  "dogru": "C",
  "celdirici": { "A": { "neden": "…", "alinti": "…" } },
  "cozum": [{ "type": "text", "md": "…" }],
  "kaynak": { "belge": "<belge id>", "yer": [12, 13], "alintilar": ["…"] },
  "zorluk": "kolay | orta | zor",
  "etiketler": []
}
```

`tablo` yalnız gerekiyorsa yazılır. Çözüm Türkçedir, doğru cevabın gerekçesini ve en güçlü
çeldiricinin neden elendiğini söyler. Doğru şıkların A–E dağılımını dengeli tut.

Yanıtında yalnız şunu söyle: kaç soru yazdın, hangi kavramı belgede bulamadın.
