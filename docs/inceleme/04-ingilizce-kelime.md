# İngilizce Kelime ve Sözcük Birimi Kaynakları

Tarih: 2026-10-05. Ön tarama (`docs/taramalar/ingilizce-kaynak-lisans.md`) tekrarlanmadı. "Birincil" = LICENSE/README/sayfa metni doğrudan çekildi. "Arama özeti" = yalnızca arama sonucu.

| Kaynak | Lisans | İçerik ve boyut | Seviye etiketi | Tuzak |
|---|---|---|---|---|
| [olp-en-cefrj](https://github.com/openlanguageprofiles/olp-en-cefrj) CEFR-J Vocabulary 1.5 | Birincil (README): "can be used for research and commercial purposes with no charge, provided that you cite the dataset properly"; telif Tono Lab (TUFS) | CSV, 7.799 satır, sütunlar: headword, pos, CEFR, CoreInventory 1, CoreInventory 2, Threshold. A1 1.164, A2 1.411, B1 2.446, B2 2.778 (kelime+sözcük türü çifti) | A1–B2 | Depoda LICENSE dosyası yok (404); SA/CC değil, yeniden lisanslama hakkı belirsiz. Satırlar kelime değil kelime+tür çifti |
| Aynı depo, Octanove C1/C2 1.0 | Birincil: CC BY-SA 4.0 | CSV (headword, pos, CEFR, notes), 2.136 satır: C1 1.111, C2 1.025 | C1–C2 | C2 yalnızca 1.025 satır; seviyeler iki ayrı lisansta |
| Aynı depo, CEFR-J Grammar Profile 20180315 | Birincil: CEFR-J şartları (yukarıdaki) | Tek CSV, 72 KB | A1–B2 (+ diğer çerçeveler) | README: yalnızca kısmen İngilizceye çevrilmiş |
| [Kaikki.org / wiktextract](https://kaikki.org/dictionary/rawdata.html) İngilizce dökümü | wiktextract kodu MIT (birincil). Veri Wiktionary kaynaklı (CC BY-SA + GFDL); Kaikki sitesinde lisans cümlesi bulunamadı | 1.390.507 sözcük biçimi. Türkçe çeviri: JSONL'nin ilk 60 MB'ında (rastgele değil) tek sözcüklü, özel ad dışı 1.823 girişin %25,7'sinde (469) `tr` çevirisi var; çeviri `senses` içinde de durur | Yok | Oran örneklem önyargılı, tüm döküm için ölçülmedi. Çeviriler çoğu zaman sözcüğün bir anlamına bağlı, uyumsuz |
| [FreeDict eng-tur](https://github.com/freedict/fd-dictionaries/tree/master/eng-tur) | Birincil (başlık): GNU GPL | ~36.500 madde (36.589 `<entry`), 23 MB TEI | Yok | Veri GPL'li gtksozluk2'den; GPL, CC BY-SA ile uyumsuz, pakete girmez. README: "split too aggressively" |
| [MUSE sözlükleri](https://github.com/facebookresearch/MUSE) | Birincil (LICENSE): CC BY-NC 4.0 | 110 çift, her biri 5.000 eğitim + 1.500 test kaynak sözcüğü, en çok 100 bin çift | Yok | NC, pakete girmez |
| [Wikidata Lexemes](https://www.wikidata.org/wiki/Wikidata:Licensing) | Birincil: Lexeme alanı CC0 | Dilbilgisel veri; Türkçe `haslang:tr` araması 0 sonuç verdi, kapsam belirsiz | Yok | Çeviri alanı zayıf; sözlük yerine kullanılamaz |
| OPUS sözlükleri | Doğrulanamadı | Doğrulanamadı | Yok | Derlem bazlı gürültülü |
| [PHaVE List](https://www.norbertschmitt.co.uk/vocabulary-resources) (Garnier & Schmitt 2015) | Birincil: sayfada lisans cümlesi yok (varsayılan: tüm hakları saklı) | 150 phrasal verb, 288 anlam; COCA'da olayların %75+'sını kapsar; PDF | Yok (sıklık) | Açık depo bulunamadı; PDF yeniden dağıtım izni belirsiz. Gerekirse listeyi yeniden derle, metni alma |
| [MAGPIE](https://github.com/hslh/magpie-corpus) | Birincil (GitHub API): CC BY-4.0 | 1.756 deyim türü, 56.622 örnek | Yok | Cümleler BNC'den; PIE-annotation'da BNC telifi yüzünden cümleler çıkarılmış |
| [EPIE](https://github.com/prateeksaxena2809/EPIE_Corpus) | Doğrulanamadı: depoda lisans dosyası yok | 717 deyim, 25.206 cümle | Yok | Lisans yok = tüm hakları saklı sayılmalı |
| [IdiomKB](https://github.com/lishuang-w/IdiomKB) | Doğrulanamadı: depoda LICENSE yok; arama özeti kişisel sitede CC BY-NC-ND 4.0 diyor | Makine üretimi çok dilli deyim anlamları | Yok | NC-ND, kullanılamaz |
| Academic Collocation List ([Pearson](https://www.pearsonpte.com/teachers/academic-collocation/)) | Birincil: "© 1996–2026 Pearson. All rights reserved, including those for text and data mining…" | 2.469 eşdizim | Yok (akademik) | Kapalı; açık eşdizim alternatifi bulunamadı |
| AWL (Coxhead), BNC/COCA aile listeleri ([Nation / VUW](https://www.wgtn.ac.nz/lals/resources/paul-nations-resources/vocabulary-lists)) | Birincil: sayfada lisans bildirimi yok | AWL 570 aile, 10 alt liste; BNC/COCA 25.000 kelime, 1.000'lik dilimler | Yok (sıklık) | "Ücretsiz indirme" lisans değildir |
| [AVL](https://www.english-corpora.org/coca/avl.asp) (Gardner & Davies) | Birincil sayfadan teyit edilemedi | 3.000 lemma, 120 milyon sözcüklük COCA akademik alt derlemi | Yok | COCA kısıtları geçerli olabilir |
| NAWL ([newgeneralservicelist.com](https://www.newgeneralservicelist.com/new-academic-word-list)) | Birincil: CC BY-SA 4.0 | 957 kelime; 288 milyon sözcüklük derlem | Yok | Türkçe karşılık yok |
| [MorphoLex-en](https://github.com/hugomailhot/MorphoLex-en) | Birincil (LICENSE.md): CC BY-NC-SA 4.0 | 68.624 sözcük, kök/ek bilgisi | Yok | NC, pakete girmez |
| [UniMorph eng](https://github.com/unimorph/eng) | Birincil (README): CC BY-SA 3.0 (kaynak Wikipedia) | `eng.derivations.tsv` türetme çiftleri; ek listesi değil | Yok | 3.0 sürüm; 4.0 ile uyum ayrıca doğrulanmalı |
| EN–TR yalancı eşdeğer listesi | Yok | İki arama yapıldı, açık liste bulunamadı | Yok | Elle derlenir (özgün içerik) |

## Kelime Büyüklüğü Bulguları

- Milton & Alexiou (2009) XLex, en sık 5.000 lemma içinde ([Milton, EuroSLA](https://www.eurosla.org/monographs/EM01/211-232Milton.pdf), Tablo 5): A1 <1.500; A2 1.500–2.500; B1 2.750–3.250; B2 3.250–3.750; C1 3.750–4.500; C2 4.500–5.000.
- Aynı makalede Macaristan ve Yunanistan'daki EFL ortalamaları: A1 1.477/894; B2 3.668/3.304; C2 4.068/3.721. C2 ortalaması C1'den yüksek değil; seviyeler üst uçta ayrışmıyor.
- Milton aktarıyor: Nation (2006) kapsam hesabına göre yazılı metni tam anlamak için 8.000–9.000 sözcük (aile) gerekir. Nation'ın kendi makalesi açılmadı; 6.000–7.000 (konuşma) rakamı doğrulanamadı.
- Eğitimli anadili konuşanı: 17.000–20.000 sözcük ailesi (D'Anna 1991, Goulden 1990; Milton aracılığıyla).
- Ölçü birimi önemli: Milton lemma sayar, Nation geniş sözcük ailesi. Rakamlar karıştırılamaz.
- Milton, Türkçe gibi bitişken dillerde aynı iş için gereken sözcük sayısının farklı olabileceğini söyler; Türkçe konuşan için ayrı kalibrasyon yok.
- CEFR-J + Octanove toplamı 9.935 satır (kelime+tür); Milton ve Nation'ın C2 aralığıyla aynı büyüklük sınıfında.

## Öneri

- Çekirdek: CEFR-J (A1–B2) + Octanove (C1–C2); atıf notunu paketle. CEFR-J'nin SA'ya çekilip çekilemeyeceğini Tono Lab'a yazarak sor.
- Türkçe karşılığı Kaikki/Wiktionary'den al (CC BY-SA); kapsamı tüm dökümde ölç, boşlukları elle yaz.
- FreeDict (GPL), MUSE, MorphoLex (NC), IdiomKB (NC-ND), ACL, PHaVE'i pakete alma; yalnızca kapsam kontrolü için oku.
- Deyim için MAGPIE (CC BY 4.0) tür listesi; cümleleri BNC telifi nedeniyle alma, kendin yaz.
- Phrasal verb ve eşdizim: sıklıktan kendi listeni derle (özgün içerik, lisans sorunu yok).
- Türetme için UniMorph derivasyonları (BY-SA 3.0) veya elle ek listesi.
- Yalancı eşdeğerler: özgün yaz; açık kaynak yok.
- Hedef: C2 için ~9.000 lemma civarı; ölçüt Milton, üst sınır Nation.
