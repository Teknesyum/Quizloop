# Quizloop — plan

Aralıklı-tekrar sınav motoru. İki ayrı yazılım tek depoda: **oynatıcı** (Electron
uygulaması) ve **üretici** (modül hattı CLI'ı). Bu ayrım planın belkemiği.

Plan iki bağımsız planner ajanının aynı brifingle ürettiği önerilerin ortak paydası
üzerine kuruldu, sonra `docs/taramalar/` altındaki depo incelemeleriyle düzeltildi.
Ayrışan yerler en altta, gerekçeleriyle.

---

## 0. Sabit kararlar

| Konu          | Karar                                                                                                 |
| ------------- | ----------------------------------------------------------------------------------------------------- |
| İsim          | Quizloop · depo `Quizloop` · paket `quizloop`                                                         |
| Yığın         | Electron + React + TypeScript + Vite (`electron-vite`)                                                |
| Platform      | Windows · macOS · Linux, `electron-builder`, GitHub Actions üç-OS matrisi                             |
| Zamanlama     | FSRS-6, `ts-fsrs` paketi, **ana süreçte** çalışır; Android ile ortak `src/core`a taşınır (karar 0009) |
| Modül formatı | JSON dosyaları — SQLite değil                                                                         |
| İlerleme      | Ayrı SQLite veritabanı, kullanıcı veri klasöründe                                                     |
| Şema          | `zod` v4 — `z.infer` + `safeParse` + `z.toJSONSchema` tek tanımdan                                    |
| Üretim hattı  | Ayrı CLI (`quizforge`), uygulamanın içinde değil                                                      |
| Lisans        | AGPL-3.0-or-later — bkz. `docs/kararlar/0003-lisans-agpl.md`                                          |

---

## 1. Zamanlama

`ts-fsrs`. Tarama onayladı: MIT, npm bağımlılığı sıfır, ESM/CJS/UMD, Node 20+.
Doğrudan bağımlılık olarak alınabilir.

SM-2 elle yazmak reddedildi — Anki'nin bile terk ettiği model, "kısmen" için doğal
derece yok. Leitner kovası üçlü değerlendirmeye birebir oturur ve daha basittir ama
binlerce kartta kuyruk patlamasını yönetemez, aralık büyümesi sabittir ve kart başına
zorluk kavramı yoktur.

### Derece eşlemesi — iki sinyal

Kullanıcının öznel beyanı doğrudan FSRS'e verilmez. İki bağımsız sinyal birleştirilir:
**nesnel** (şıklar açılmadan bilindi mi, ilk denemede doğru mu, kaç yanlış eleme oldu)
ve **öznel** (anladım / kısmen / anlamadım).

| Öz-değerlendirme | Nesnel sonuç             | FSRS notu |
| ---------------- | ------------------------ | --------- |
| anlamadım        | her koşulda              | Again (1) |
| kısmen           | yanlış eleme oldu        | Again (1) |
| kısmen           | ilk denemede doğru       | Hard (2)  |
| anladım          | yanlış eleme oldu        | Hard (2)  |
| anladım          | ilk denemede doğru       | Good (3)  |
| anladım          | şıklar açılmadan bilindi | Easy (4)  |

Bu eşleme şıksız bilme bonusuna gerçek bir işlev verir: Easy'yi hak etmenin tek yolu
odur. Mekanik kapalıysa Easy hiç üretilmez, FSRS bundan zarar görmez. Yanlış eleyip
"anladım" diyen iyimser kullanıcı nesnel veriyle otomatik düzeltilir.

### Emeklilik

Kullanıcı "anladım" dediği soruyu bir daha görmek istemiyor. Davranış bunu harfiyen
uygular: `retired_at` damgalanır, kart kuyruktan çıkar, **silinmez** ve istenirse geri
getirilir. FSRS durumu yine kaydedilir.

_Yumuşak emeklilik_ kipi (kart ancak kararlılığı bir yılı geçince emekli olsun)
**v1'de yok.** Alan duruyor, ikinci davranış yolu yok — ayar yüzeyi olmayan bir bayrak
için iki kod yolu taşımaya değmez. Aralıklı tekrarın asıl davranışı budur ve gerekirse
sonra açılır; kayıt `docs/kararlar/0002-derece-eslemesi.md` dosyasında.

### Kuyruk politikası

Vadesi geçmiş ve `lapses >= 2` olanlar önce, sonra vadesi gelenler, sonra hiç
görülmemişler, en sona kısmen anlaşılanlar. **Kavram gömme**: aynı `conceptId`'den
günde en fazla bir soru — binlerce soruda aynı bilgiyi beş kez sormayı engeller.

**Oturum içi yeniden-öğrenme kuyruğu.** FSRS'in Again vadesi gün mertebesinde olabilir,
ama kullanıcı "anlamadım" dediği soruyu aynı oturumda tekrar görmek istiyor. Bu kuyruk
FSRS'ten bağımsızdır ve bellekte yaşar: "anlamadım" işaretlenen kart oturum kuyruğunun
sonuna eklenir, oturum kapanınca kaybolur. Kalıcı vadeyi yine FSRS yazar. Bu ayrım
olmadan Dalga 1 kendi kabul ölçüsünü karşılayamaz.

**Gün sınırı.** "Günde en fazla bir soru" ve "vadesi gelmiş" hesapları için günün
nerede başladığı ayarlanabilir olmalı (varsayılan 04:00). Gece çalışan kullanıcı için
gece yarısı yanlış sınırdır.

Parametre optimizasyonu birinci sürümde yok. Tarama eşiği doğruladı: anlamlı
optimizasyon için birkaç yüz tekrar gerekiyor, soğuk başlangıçta FSRS-6 varsayılan
ağırlıkları yeterli. **Ama `review_log` ilk günden tam alanlarla açılmalı** — sonradan
eklenen alan geriye dönük doldurulamaz, optimizasyon imkânsız hale gelir.

---

## 2. Veri modeli

### Modül — salt okunur JSON

```
modules/<modul-adi>/
  module.json              meta, blok listesi, sha256
  blocks/0001.json         ~50 soru
  assets/img/ tbl/         PDF'ten sökülmüş görsel ve tablo
  build/checkpoint.json    üretim defteri, git'e gitmez
```

Soru kaydı:

```
id            kararlı kimlik, içerik hash'i değil
conceptId     kavram gömme ve tekrar denetimi için
stem          { md, imageRef? }
choices[]     { key, md, imageRef? }
correct       doğru şıkkın anahtarı
distractors   { key -> md }   her yanlış şık için ayrı açıklama
solution[]    sıralı bloklar: text | table | image | formula | hint
source        { file, pages, quote, chapter }
difficulty    tags[]     contentHash
```

JSON seçildi çünkü modül yapay zekâ üretimidir: artımlı yazılabilmeli, yarım hali
geçerli kalmalı, elle düzeltilebilmeli, `modules/_ornek/` git'te okunabilir olmalı.
SQLite modül formatı sorgu hızı kazandırırdı; bloklar tembel yüklendiği için gerek yok.

Format kendimizin. Tarama, şık başına açıklamayı kendi içinde taşıyan tek ailenin
GIFT / Moodle XML olduğunu gösterdi — QTI 3.0 ve Anki `.apkg` bunu doğal olarak
taşımıyor. **İlk dışa aktarma hedefi GIFT.**

Şık başına açıklama incelenen üç quiz uygulamasının **üçünde de birinci sınıf alan**
(Perseus `rationale`, Moodle `question_answers.feedback`, H5P `tipsAndFeedback`).
Sonradan eklenen bir alan değil — şemaya ilk günden zorunlu girer.

Dışa aktarma tarafında iki kapı kapandı: `genanki-js` AGPL-3.0, `qti-components`
GPL-3.0. İkisinden de yalnız desen alınabilir. Zaten ikisi de bizim şık başına
açıklamamızı doğal taşımıyor — Anki şablonu seçilen şıkkı kaydetmiyor, QTI'de her
çeldirici için ayrı işleme kuralı ve ayrı geri bildirim bloğu gerekiyor (soru başına
kırk satır XML). **GIFT birincil ve tek dışa aktarma hedefi kalıyor**; düz metin bir
biçim olduğu için kütüphane de gerektirmiyor.

Dağıtım: modül paketi **zip + METADATA** olarak taşınır, ilerleme paketin dışında
kalır ve kalıcı soru kimliğiyle bağlanır. Yazma tarafı `archiver`, **açma tarafı ayrı
kurulur** (`yauzl` + METADATA beyaz listesi) — `archiver` yalnız zip yazar, açmaz. Açma
sırasında arşiv içindeki yol hedef klasörün dışına çıkıyorsa dosya reddedilir. Obsidian'ın aralıklı tekrar eklentisi
zamanlama verisini içeriğin içine gömüp pişman olmuş; Mnemosyne kalıcı kimlikli kayıt
akışıyla doğru çözmüş. Bizim ayrımımız Mnemosyne'ninki.

### İlerleme — ayrı SQLite

Konum: kullanıcı veri klasöründe `quizloop.db`, WAL kipinde.

```
module       id, path, version
card         module_id, question_id, concept_id, content_hash,
             state, due, stability, difficulty, reps, lapses,
             last_review, retired_at
review_log   card_id, ts, rating, self_assess, revealed_choices,
             wrong_picks, duration_ms
session      id, started_at, ended_at, module_id, seen, correct, score
```

`review_log` asla özetlenmez, ham kalır.

**Ayarlar bu veritabanında durmaz.** Tema, kısayollar, gün başlangıç saati ve modül
klasörü yolu `electron-store` tarafında yaşar. Tek doğruluk kaynağı kuralı: SQLite
yalnız ilerleme, `electron-store` yalnız ayar. İkisinde birden duran hiçbir alan olmaz.

### Yedekleme ve bozulma

Açılışta `PRAGMA integrity_check`. Bozuksa kullanıcıya sorulur, sessizce onarılmaz.

Her şema göçünden **önce** `quizloop.db.bak-v<N>` kopyası alınır. Bir akşamlık iş, ama
sonradan eklenirse ilk veri kaybı çoktan yaşanmış olur — bu yüzden Dalga 1'de.

### Türkçe arama — ölçülmüş tuzak

SQLite FTS5'in `unicode61` katlaması Türkçe'de bozuk: `IŞIK` → `isik`, ama `ışık` →
`ısık`. Aynı kelimenin büyük ve küçük hâli **iki ayrı belirteç** oluyor ve hiçbir ayarda
(`remove_diacritics 2` dahil) birleşmiyor.

Kural: **katlama TypeScript tarafında `tr` yerelinde yapılır**, SQLite'a hazır belirteç
verilir. Aynı normalizasyon `source.quote` doğrulamasında da kullanılır — noktalı ve
noktasız i, tire, satır sonu tiresi, NFC birleştirme.

**FTS5 sanal tablosu ve üçlü-gram indeksi v1'de kurulmaz.** Hiçbir dalga arama ekranı
açmıyor; kurulacak tek şey `fold(tr)` işlevi, o da `quizforge` alıntı doğrulaması için
zaten yazılıyor. İndeks, soru bankası ekranı gerçekten arama isteyince gelir.

### Veritabanı sürücüsü

Sorgu katmanı **`kysely`**. Sebep tek bir teknik ayrıntı: `MigrationProvider` bir
arayüz, göçler dosya sisteminden okunmak zorunda değil — statik bir nesne haritası
verilebilir. Drizzle'ın çalışma anındaki göç aracı ise göç klasörünü diskten okuyor
(`meta/_journal.json`), yani `asar` paketinde `extraResources` ayarlanmazsa üretimde
patlıyor ve `drizzle-kit` paketlenmiş uygulamada hiç koşmuyor. `kysely`'nin
`SqliteDatabase` tipi de yapısal bir arayüz — sürücüyü değiştirmek tek dosya.
_Uyarı_: `kysely` 0.29'dan beri `node >= 22` istiyor; Electron'un Node sürümüne göre
0.28.x'e sabitlemek gerekebilir.

Göç konusunda üç bağımsız tarama aynı yere çıktı: **göç dosyalarını çalışma zamanında
keşfetme, koda göm.** `asar` paketinde `glob` ve dizin taraması kırılır. `umzug`'un
"doğrudan göç listesi" kipi ile `kysely`'nin statik sağlayıcısı aynı şeyi söylüyor;
`kysely` zaten sorgu katmanı olduğu için göç de ondan alınır, `umzug` desen olarak kalır.

`better-sqlite3` **12.x'e sabitlenir**. 13.0.0 N-API'ye geçip önceden derlenmiş ikilileri
npm paketine gömdü — derleme zincirini elemenin yolu bu, ama sürüm bir aylık ve açık bir
segfault kaydı var. Yeniden derleme yalnız `electron-builder` aşamasında çalışır,
**çapraz derleme yok**: her işletim sistemi kendi artefaktını üretir.

### Kimlik ile içerik ayrı şeylerdir

Taramanın en keskin bulgusu bu. Anki notta `guid` (kalıcı kimlik) ile `csum` (ilk alanın
sağlaması) ayrı tutuyor ve içe aktarımda **önce `guid` eşleşmesi** arıyor. Sağlama
kimlik değil, yalnızca "bu soru değişti" sinyali.

Quizloop'ta aynısı: `id` modül üretilirken bir kez atanan kalıcı bir kimliktir, asla
içerikten türetilmez. `contentHash` yalnız değişim tespiti içindir.

Silinen soru **silinmez, işaretlenir** (Anki'nin `graves` deseni). Yoksa modül eski bir
sürüme dönerse ilerleme geri gelmez.

### Modül sürümlendiğinde

Kurulumda `moduleSync` çalışır:

- Kimlik aynı, hash aynı → dokunma.
- Hash değişti ama `stem` ve `correct` aynı (yalnız çözüm düzeltilmiş) → ilerleme korunur.
- `stem` veya `correct` değişti → yumuşak sıfırlama: `stability` yarıya çekilir, vade
  bugün, `review_log`'a `migration` kaydı düşer.
- Kimlik kayboldu → `orphaned`, kuyruktan çıkar, **silinmez**.

Kullanıcıya sonuç raporlanır: "12 kart güncellendi, 3 sıfırlandı".

---

## 3. Uygulama mimarisi

`contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`.

**IPC fiil odaklıdır, CRUD değil**: `session:start|next|reveal|answer|solution|grade`,
`module:list|install|sync`, `stats:overview`. Kritik kural — **`correct` alanı soru
gösterilirken renderer'a gitmez**, yalnız `answer` yanıtında döner.

Varlık servisi: özel protokol `quizloop://module/<id>/assets/...`. `file://` açılmaz.
Handler'da yol geçişi reddi: çözülen yol modül kökünün dışına çıkıyorsa 403.

CSP: `default-src 'none'; script-src 'self'; img-src 'self' quizloop:;
style-src 'self' 'unsafe-inline'`.

Tarama bir karşı-örnek çıkardı: Logseq'in `assets://` işleyicisi mutlak yolu kök
denetimi olmadan servis ediyor ve şemayı `bypassCSP: true` ile kaydediyor. **Kopyalanacak
değil, kaçınılacak desen** — her istekte modül köküne göre kapsam denetimi zorunlu.

Markdown: `react-markdown` + `remark-gfm` + `rehype-katex`. **`rehype-raw` yok** —
içerik yapay zekâ üretimidir, ham HTML'e izin verilmez.

Formül: **KaTeX**, MathJax değil. Ölçüldü: `katex.min.js` 277 KB + 23 KB CSS,
MathJax'in `tex-mml-chtml.js` 1,17 MB. Masaüstü paketinde bu fark gereksiz.

Durum: yalnız `zustand`. **`@tanstack/react-query` elendi** — varsayılanlarının tamamı
HTTP dünyası için yazılmış (bayatlama süresi sıfır, odakta yeniden çekme, üç deneme) ve
IPC'de doğru kullanımı bunları tek tek kapatmak demek. Üstelik tek yazar ana süreç
olduğu için çözülecek bir önbellek geçersizleştirme sorunu yok.

Oturum makinesi ayrıştırıcı birleşim ile; XState gerekmiyor, beş durumluk bir makine.
Zustand'ın `set` işlevi tek seviye birleştirdiği için **birleşim kökte değil `phase`
alanında durur** — kökte durursa `set(x, true)` çağrısı aksiyonları siler ve tip sistemi
bunu yakalamaz.

Test `vitest`. FSRS'i sahte saatle değil **saat enjeksiyonuyla** test ederiz: `ts-fsrs`
zaten `now` parametresi alıyor, sistem saatini taklit etmeye gerek yok. Ana süreç ile
renderer testleri `test.projects` ile ayrılır.

**Arayüz v1'de tek dilli (Türkçe).** `i18next` yığına bilinçli olarak alınmadı; taramada
değerlendirildi ve ertelendi. Bu satır burada duruyor ki Dalga 0'da biri "eksik" sanıp
kurmasın.

### Typer efekti

İki ayrı sorun var, ikisinin de çözümü tarandı:

1. **Yarım Markdown.** Daktilo `**kalın` yazarken ayrıştırıcı bozuk girdi görür.
   Çözüm: ayrıştırma öncesi yarım etiketi kapatan saf bir onarım fonksiyonu
   (`streamdown`'ın `remend` deseni).
2. **Render maliyeti.** Her karakterde yeniden render etmemek için hedef metin ile
   görünen metin ayrı tutulur, `requestAnimationFrame` ile karakter kuyruğu işlenir.

Yalnız `text` ve `hint` blokları daktilo ile akar; tablo ve görsel belirerek gelir.
"Hepsini göster" tuşu ve `prefers-reduced-motion` zorunlu.

**`typed.js` kullanılmayacak — npm'de GPL-3.0.** Efekt zaten elli satırlık bir kanca.

### Klavye

Anki'nin deseni alındı: kısayol dizesi **tek kaynaktan** hem dinleyiciye hem ekranda
gösterilen etikete beslenir, iki yerde ayrı yazılmaz. Bağlama için `tinykeys`, odak ve
canlı bölge altyapısı için `react-aria`.

---

## 4. Üretim hattı — `quizforge`

Ayrı CLI, aynı depo, ayrı `package.json`: `tools/quizforge/`. Uygulamaya gömülmedi
çünkü iş saatler sürer, API anahtarı yönetimi ister ve sürekli tümleştirmede
koşabilmelidir. Uygulamaya sonradan "forge'u çağıran ince bir sekme" eklenebilir;
tersi mümkün değildir.

Komutlar: `init` · `plan` · `run` · `verify` · `pack`.

### Anahtar ve maliyet tavanı

Anahtar `ANTHROPIC_API_KEY` ortam değişkeninden okunur, yoksa `~/.quizforge/config.json`
dosyasından. **`rules.yaml` içinde anahtar alanı yoktur** — kural dosyası modülle
birlikte paylaşılabilir olmalı, anahtar taşıyan bir dosya paylaşılamaz. `.gitignore`
kural dosyasını değil, `~/.quizforge` dizinini korur; depo içinde anahtar aranacak bir
yer bırakılmaz.

`run --max-usd <n>` (veya token tavanı) **zorunlu bir güvenlik kemeri**, süs değil.
`checkpoint.costTokens` zaten sayılıyor ama duracak bir eşik yok; hatalı bir döngü
1468 sayfalık bir kitapta faturayla fark edilir. Tavan aşılınca `run` temiz durur ve
kontrol noktası tutarlı kalır.

### Python ortamı

Çıkarma katmanı Python. Ortam `uv` ile kurulur, sürümler `tools/quizforge/py/requirements.txt`
dosyasında **pinlenir**, hedef sürüm tek yerde yazılıdır. `quizforge doctor` komutu
ortamı sınar: Python var mı, paketler doğru sürümde mi, `camelot` çalışıyor mu.
Windows'ta `docling` ve `camelot` kurulumu Dalga 2'nin ilk günüdür — plansız girilirse
gün orada gider.

### Kural dosyası

`rules.yaml` — insan yazacak, yorum satırı gerekiyor, o yüzden YAML:

```
module:   ad, sürüm, dil
kaynak:   tip (pdf | web), yol, atlanacakBolumler[]
uretim:   parcaBasinaSoru, sikSayisi, cozumBloklari[], yasakli[]
stil:     ton, uzunluk
```

### PDF çıkarma katmanı — copyleft zincir

> 0003 kararından sonra bu bölümdeki "AGPL alınamaz" gerekçeleri geçersizdir;
> araç seçimi artık yalnız kaliteye bakar. Sıralama tarihsel kayıt olarak duruyor.

Tarama net bir uyarı verdi: **PyMuPDF ve mupdf saf AGPL-3.0**, MIT dağıtım planıyla
bağdaşmıyor. Konumlu görsel çıkarmada en sağlamı o ama alınamaz.

Seçilen zincir:

- **`pypdfium2`** — sayfa render ve gömülü nesne çıkarma, Apache/BSD.
- **`pdfplumber`** — metin ve konum bilgisi, MIT.
- **`camelot-dev/camelot`** — tablo çıkarma, MIT, v2.0.0. _Not: görevde verilen
  `atlanhq/camelot` arşivlenmiş, bakımlı çatal budur._
- **`docling`** (docling-project, MIT) — yapı katmanı: okuma sırası, tablo ve formül
  sınırları, etiketli blok JSON'u. GPU gerektirmiyor. Bu katman **OCR için değil**;
  metin katmanı zaten temiz, gereken şey yapı.
- `marker` ikinci geçiş olarak yedekte. `nougat` elendi — ağırlıkları CC-BY-NC.

Çıkarma işi **ayrı bir Python yan-sürecinde** çalışır, Electron'a gömülmez.

### Parçalama

Birim = **alt başlık**, sayfa değil. Sayfa sınırı kavramı ortadan böler. PDF'in
`/Outlines` ağacı okunur, tipik birim 3-8 sayfa. Görseller sökülüp `webp`'e çevrilir.

Görsel dönüştürme `sharp` ile yapılır ama **yalnız `quizforge` içinde kalır.** Deponun
kendisi Apache-2.0, fakat çalışması için gereken platform ikilileri
(`@img/sharp-libvips-*`) LGPL-3.0-or-later ve libvips'in kendisi LGPL-2.1. GPL değil
ama copyleft: Electron paketine gömülürse lisans metni iletme ve yeniden bağlama
yükümlülüğü doğar. Uygulama zaten üretilmiş `webp` dosyalarını okuyor — bu ayrım
`asarUnpack` derdini de baştan siliyor.

### Kontrol noktası

`build/checkpoint.json`, atomik yazım (`.tmp` sonra rename):

```
schemaVersion, rulesHash, sourceHash,
units: [ { unitId, pages, status, attempts, producedQuestionIds, blockFile, costTokens } ],
nextUnit, totals
```

Yarım blok `.partial` uzantısıyla yazılır, `run` başlangıcında temizlenir.

Tarama üç katmanda üç ayrı ders verdi:

- **İşin kimliği içerik hash'i olsun, sıra numarası değil** (Nextflow `-resume`). Kural
  dosyası veya kaynak değişirse hash değişir, o birim yeniden üretilir; değişmediyse
  asla iki kez modele gitmez.
- **Kısmi başarı adımın içinde yazılsın** (LangGraph bekleyen yazımları). Birim yarıda
  kesilirse o ana kadar üretilen sorular kaybolmaz.
- **İş kuyruğu motoru gereksiz.** BullMQ Redis şart koşuyor, graphile-worker Postgres.
  Tek kişilik masaüstü işi için **JSONL defter + atomik anlık görüntü** yeterli.
  Bu kasten böyle: aşırı mühendislik burada gerçek bir risk.

**Bağlam neden şişmez**: her birim temiz bağlamda işlenir. Modele giden şey kural
özeti, o birimin metni, JSON şeması ve tekrar önleme için daha önce üretilmiş
soruların **yalnız son 200 kökü**. Önceki çıktılar bağlama girmez.

### Doğrulama — model çağırmaz, deterministiktir

- şema geçiyor mu
- `correct` gerçekten şıklar arasında mı
- her yanlış şıkkın kendi açıklaması var mı
- **`source.quote` normalize edilmiş biçimde kaynak metinde geçiyor mu** — halüsinasyon
  denetiminin belkemiği bu. Türkçe İ/ı, tire, boşluk normalizasyonu uygulanır.
- sayfa aralığı tutuyor mu, varlık dosyaları diskte mi
- kökler arası üçlü-gram Jaccard > 0.8 ise tekrar uyarısı
- doğru cevap harf dağılımı χ² denetimi (model "C" şıkkını sever)

Rapor `build/verify-report.json`. `pack`, `verify` geçmeden çalışmaz.

### Modele bağlanma

`@anthropic-ai/sdk`. Yapılandırılmış çıktı `messages.parse()` + `zodOutputFormat()` ile
sunucu tarafında `json_schema` olarak zorlanıyor ve SDK içeride `zod/v4` kullanıyor —
şema kararımızla birebir örtüşüyor, araya ek bir katman girmiyor.

HTTP yeniden denemesi de SDK'nın içinde: `retry-after` başlığına uyuyor, üstel geri
çekilme ve dağıtım (jitter) uygulanmış. **`instructor-js` elendi** — OpenAI istemcisini
zorunlu eş bağımlılık yapıyor, tipleri zod v4'te olmayan bir isme dayanıyor ve
2025-01'den beri commit almamış. Onarım turu deseni alınır, paket alınmaz.

Şema uyumsuzluğunda onarım turu `p-retry` ile kurulur (`shouldRetry`,
`shouldConsumeRetry`, `onFailedAttempt`). Varsayılanları ezmek şart: on deneme ve
tavansız bekleme kabul edilemez. **Tek yeniden deneme katmanı olacak** — SDK'nınki ile
bizimki üst üste binerse hata bir yerine dört kez gider.

Akış (streaming) gerekmiyor: yalnız çok büyük yanıtlarda zorunlu hale geliyor, bizim
birim başına çıktımız o eşiğin çok altında.

### Kaynak sadakati — sıra önemli

Tarama tek cümlede topladı: **kaynak sadakati üretimden sonra eklenemez.** Çalışan tek
sıra şu — modelden **önce alıntıyı iste, sonra o alıntıdan soruyu üret**. Ters sırada
model soruyu uydurur, sonra ona uyan bir alıntı arar ve bulamazsa uydurur.

İkinci kural: sayfa üst verisi parçaya **doğduğu anda** iliştirilir, sonradan eşlenmez.

### PDF'siz kip

"İnterneti araştır ve şu konuda soru üret" denildiğinde çekilen metin
`build/cache/<url-hash>.txt` dosyasına yazılır — yoksa alıntı doğrulaması deterministik
kalmaz ve web kipi denetlenemez hale gelir.

---

## 5. Dalgalar

**Dalga 0 — iskelet ve dağıtım hattı.** `electron-vite`, TS strict, veritabanı katmanı,
şema, `ts-fsrs`. Üç-OS Actions matrisi **şimdi** kurulur, sonra değil.
_Kabul_: `npm run dev` pencere açar **ve paketlenmiş derlemede** veritabanı açma
denemesi geçer. _Ölçü_: Windows ve Linux'ta artefakt inip çalışıyor; macOS'ta
**`xattr -cr` sonrası** açılıyor — imzasız paket Gatekeeper'a takılır, ölçü bunu
hesaba katmazsa Dalga 0 hiç kapanmaz.

**Dalga 1 — dikey dilim.** Elle yazılmış beş soruluk `modules/_ornek/` uçtan uca
oynanır: soru göster, şık aç, yanlış eleme ve o şıkka özel daktilo, çözüm blokları,
üç dereceli işaretleme, veritabanına yazım, FSRS vadesi. Şemalar bu dalgada donar.

Bu dalgaya ayrıca **ilk açılış deneyimi** girer: modül yokken boş durum ekranı,
`module:install` dosya diyaloğu ve sürükle-bırak, gömülü `_ornek`'in kurulması. İlk elle
test bile bunu isteyecek, Dalga 5'e ertelenemez. Yedekleme ve `integrity_check` de burada.

_Kabul_: uygulamayı kapat-aç, vadeler korunmuş. _Ölçü_: üç soruyu "anlamadım" işaretle,
üçü de **aynı oturumda** geri gelsin (oturum içi yeniden-öğrenme kuyruğu);
"anladım"lar gelmesin.

**Dalga 2 — `quizforge`.** Example kitabının tek bölümünde (~40 sayfa) uçtan uca çalışır.
Python ortamı ve `quizforge doctor` bu dalganın ilk işi. Maliyet tavanı (`--max-usd`)
ilk `run`'dan önce yerinde olmalı.
_Ölçü_: Ctrl+C ile kes ve yeniden başlat, aynı birim ikinci kez modele gitmesin;
alıntı doğrulamasında en az %95 geçiş; üretilen ilk 40 sorunun elle okunmasında en az
%85 kabul. **Bu eşik tutmadan Dalga 3'e geçilmez.**

**Dalga 3 — ölçek ve sürümleme.** Tüm kitap, 1500-3000 soru. Blok tembel yükleme,
kuyruk politikası, `moduleSync`. _Kabul_: 3000 kartlı modülde oturum başlatma 300 ms
altında, bellek 400 MB altında.

**Dalga 4 — deneyim.** Puan sistemi ve şıksız bilme bonusu, "çözümü tekrar anlat",
istatistik ekranı, **"bu soru bozuk" bayrağı** (`flags.json` → quizforge o birimi
yeniden üretir), klavye kısayolları, koyu tema.

Grafikler `visx`, altı paketle sınırlı. Primitifleri stilsiz SVG olduğu için renk
doğrudan tema değişkenlerimizden geçiyor, kütüphane kendi paletini dayatmıyor — ısı
haritası da hazır geliyor. `recharts` elendi: ısı haritası bileşeni yok ve tepki veren
kabı sabit ebeveynde küçülmüyor (2023'ten beri açık kayıt).

Uzun listeler (soru bankası, istatistik) `@tanstack/virtual` ile sanallaştırılır — sınav
ekranında değil, orada tek soru var. **Klavye gezinmesi indeks tabanlı yazılmalı**:
görünmeyen satır DOM'da olmadığı için seçim düğüme bağlanırsa Tab ve ekran okuyucu
bozulur.
_Kabul_: fare kullanmadan tam bir oturum tamamlanabiliyor.

**Dalga 5 — dağıtım.** `electron-builder` üç hedef, İngilizce README, sürüm etiketiyle
tetiklenen çıkış akışı.

Güncelleme politikası platform başına ayrı, çünkü tek bir çözüm yok:

| Platform | Davranış                                  |
| -------- | ----------------------------------------- |
| Windows  | Gerçek otomatik güncelleme                |
| Linux    | Yeni sürüm bildirimi + indirme bağlantısı |
| macOS    | **Yalnız pasif bildirim**                 |

macOS'ta otomatik güncelleme hiçbir modülle çözülmüyor — Squirrel.Mac imza şartı
koyuyor ve bu Apple Developer ID istiyor. Modül seçimiyle aşılacak bir şey değil.

GIFT dışa aktarma **v1.1'e ertelendi**: tüketen bir sistem yok, tek kullanıcı var.
Şemadaki karşılığı (şık başına açıklama) zaten donduğu için sonra eklemek ucuz.

_Ölçü_: temiz bir Windows makinesinde kurulumdan ilk soruya 60 saniyeden az.

---

## 5b. Dalga 0'ın ilk saati

Üç somut tuzak. Üçü de `npm install`'dan **önce** karara bağlanır.

**1. Sürüm üçgeni.** Electron sürümü gömülü Node sürümünü belirler; `kysely` 0.29
`node >= 22` istiyor; `better-sqlite3` 12.x'in ABI'si de aynı sürüme bakıyor. Electron
35'in altındaysa `kysely` 0.28.x'e sabitlenir. Karar `package.json` içindeki `engines`
alanına yazılır, kafada tutulmaz. `quizforge`'un hedef Node sürümü de aynı anda seçilir
— `commander`, `p-retry` ve `archiver` sürümleri ona bağlı.

**2. `sandbox: true` preload'u kırar.** `electron-vite` şablonu preload'u ESM üretebilir
ve örneklerinin çoğu `sandbox: false` varsayar. Sandbox açıkken preload CJS olmak ve
yalnız `contextBridge` kullanmak zorunda. Güvenlik üçlüsü **ilk commit'te** şablon
varsayılanının üzerine açıkça yazılır; "sonra sıkılaştırırız" diye bırakılan ayar
sıkılaştırılmıyor.

**3. Vitest yerel modülü segfault ettirebilir.** Ana süreç test projesi `pool: 'forks'`
ile başlatılır. `threads` havuzunda yerel modül kırılması bilinen bir sorun; ters
sırayla gidilirse ilk saat segfault ayıklamakla geçer. Çalıştığı ölçülürse `threads`'e
dönülür.

## 6. Riskler

**1. Üretim kalitesi — en kırılganı.** 3000 soru üretilir, bir kısmı bozuktur
(belirsiz kök, iki savunulabilir şık, zayıf çeldirici) ve bunu 200 soru çözdükten sonra
fark edersin. `verify` bunu yakalayamaz, sorun semantiktir. _Nasıl anlarız_: Dalga 2'de
ilk 40 sorunun elle okunması. _Ne yaparız_: "bozuk" bayrağı geri besleme halkasını
Dalga 4'e bırakmadan Dalga 1'de ucuza koy.

**2. Yerel veritabanı derlemesi.** Üç platform × Electron ABI × macOS arm64 klasik
acıdır; geliştirmede çalışır, **paketlide** kayıt hatası verir. Bu yüzden Dalga 0'ın
kabul kriteri paketlenmiş derlemedir. _Ne yaparız_: veritabanı erişimi bir arayüz
arkasına alınır, geçiş tek dosyayı değiştirmek olmalı. Yerleşik `node:sqlite`
seçeneğinin uygulanabilirliği `docs/taramalar/yerel-modul-paketleme.md` ile karara
bağlanacak.

**3. PDF varlık çıkarımı.** 1468 sayfalık çeviri kitapta şekiller çoğu zaman tek bir
gömülü nesne değil — parçalı vektör çizimi ya da sayfaya gömülü tarama. Çıkarım 5×5
piksellik çöp döker. _Nasıl anlarız_: `assets/img/` içinde 2 KB altındaki dosya oranı
%30'u geçiyorsa kırılmıştır. _Ne yaparız_: sayfayı 200 DPI render et, modelden şekil
sınır kutusunu iste, kırp. Pahalı ama her PDF'te çalışır. **Dalga 2 bu yedek denenmeden
kapatılmaz.**

**4. Lisans sızması.** Bu risk 0003 kararıyla kapandı: dağıtım AGPL-3.0-or-later
olduğu için PyMuPDF, mupdf ve Anki türevi copyleft araçlar artık bağımlılık olarak
alınabilir. Kalan kural tersine döndü — **AGPL uyumsuz** (özel, ticari kısıtlı ya da
yalnız-GPLv2) paket girmez ve her copyleft bağımlılığın lisans metni pakete iletilir.

---

## 7. Konsey ayrışması

**Derece eşlemesi.** Üye A üçlü beyanı doğrudan FSRS notuna eşledi. Üye B nesnel
sinyali de kattı. B'nin eşlemesi alındı: şıksız bilme bonusuna işlev kazandırıyor ve
öznel iyimserliği düzeltiyor. A'nın önerisi daha basit ve savunulabilir; karmaşıklık
sorun olursa geri dönülecek yer burasıdır.

Burada bir çelişki vardı ve kapatıldı: `docs/taramalar/fsrs.md` "üç seçenekle Easy
üretilmez" diyor, çünkü yalnız öznel beyanı sayıyor. Bizim eşlememizde Easy'nin kaynağı
beyan değil, **şıksız bilme** olayı. İki ifade aynı şeyi söylemiyor; taramanın kapsamı
dar. Karar `docs/kararlar/0002-derece-eslemesi.md` dosyasında.

**Emeklilik.** A "anladım" der demez emekli ediyor, B `stability > 365g` şartı koyuyor.
A alındı — kullanıcının açık isteği bu. B'nin uyarısı geçerli ama v1'de ikinci bir kod
yolu açmıyoruz; gerekirse sonra gelir.

**PDF kütüphanesi.** A `mupdf`, B `pdfjs-dist` önerdi. **İkisi de düşürüldü**, ama
gerekçeleri farklı: `mupdf` AGPL olduğu için alınamaz. `pdfjs-dist` ise lisans olarak
temiz ve `getOutline()` birinci sınıf, belgelenmiş bir API — zayıf olan yalnız görsel
çıkarma tarafı. Elenme sebebi ikinci bir PDF motorunu ayakta tutmanın maliyeti: zincir
zaten Python yan-sürecinde `pypdfium2` + `pdfplumber` + `camelot` + `docling` ile
kuruluyor, içindekiler ağacını da orası veriyor.

`pdf-lib` hiç değerlendirmeye girmedi: son yayını 2022, kendi belgeleri sayfa metni
çıkaramadığını söylüyor ve `/Outlines` API'si yok.

**Parçalama birimi.** A ~15 sayfalık sabit dilim, B alt başlık. B alındı: sabit sayfa
dilimi kavramı ortadan böler.

**Kural dosyası biçimi.** A Markdown şablon, B YAML. B alındı, yorum satırı gerekiyor.

**Şema doğrulayıcı.** İkisi de `zod` dedi, ama B 3000 kayıtta hızını ölçmediğini
belirtti ve JSON Schema üretme ihtiyacını hatırlattı. Tarama kararı verdi: **Zod v4**,
çünkü `z.toJSONSchema` aynı tanımdan yapay zekâya verilecek şemayı da üretiyor — üç iş
tek kaynaktan. `ajv` yalnız hız gerçekten ölçülüp sorun çıkarsa ikinci aşamada gelir.
TypeBox elendi: `sinclairzx81/typebox` 1.x hattına geçmiş ve TypeScript 6 + yalnız ESM
şartı koyuyor, eski `@sinclair/typebox` ayrı bir depoya taşınmış.

**Her iki üye de** brifingdeki "anladıkları bir daha gelmez" ifadesinin aralıklı
tekrarın tanımıyla çeliştiğini bağımsız olarak işaretledi. Yukarıdaki iki kipli çözüm
bu uyarıya cevaptır.

## 8. Kaynağa dönüş dalgası — plan

Beş iş. Sıra, birbirine bağımlılığa göre seçildi; J1 ile J2 bağımsız, J3 J2'nin
çözücüsünü kullanır, J4 J2'nin varlık paketlemesini bekler.

### J1 — Şıksız soru

Her sorunun beş şıkkı olmak zorunda değil. Şemaya `kind` girer:

    kind: 'coktan-secmeli' | 'acik-uclu'   (öntanımlı: coktan-secmeli)

`acik-uclu` olduğunda `choices` boş, `correct` ve `distractors` yok; yerine
`beklenenCevap: string` gelir. Oturum akışı: kök → _cevabı gör_ → çözüm →
kendini puanla. `session:answer` çağrılmaz, `session:reveal` zaten var.

`contentHash` alanları `{stem, choices, correct, solution}`; `kind` ve
`beklenenCevap` hash'e girmez, mevcut sorular bozulmaz.

### J2 — Kaynak kesiti

`source.kesit` eklenir:

    kesit: { pdfSayfa: number, bbox: [x0, y0, x1, y1], ref: ImageRef }

Üretimi deterministik: `py/kaynak_kes.py` alıntıyı `page.search_for` ile PDF
sayfasında arar, bulunan dikdörtgenleri birleştirir, kenar payı ekler, webp
olarak `assets/kaynak/` altına yazar. Model çağrılmaz.

`ImageRef` deseni `assets/(img|tbl|kaynak)/` olacak şekilde genişler.

Alıntı bulunamazsa kesit yazılmaz; soru kesitsiz yaşar, rapora düşer (J5).

### J3 — Kitap görüntüleyici

Çözümdeki sayfa numarası tıklanabilir. Tıklayınca kitap görünümü açılır:

- Çift sayfa; 14 dendiğinde 14-15 açılır.
- Sayfa çevirirken `rotateY` ile kitap sayfası efekti, süre `--tk-t-*`.
- İlgili cümlenin ya da şeklin etrafında iki kez yanıp sönen anahat.

PDF'i renderer `pdfjs-dist` ile okur; dosyayı `quizloop://kaynak/<modul>`
adresinden alır. PDF kullanıcının diskinde yoksa görüntüleyici açılmaz,
kesit görseli (J2) gösterilir. Modül paketi PDF taşımaz.

### J4 — Görsel ve tablo soruları

`rules.yaml` içindeki `uretim.yasakli: [table, image]` görsel geçişte kalkar.
`build/gorsel/` altında 187 birim istemi hazır, `build/figures/index.json`
şekil koordinatlarını taşıyor.

Öncesinde `pack` düzeltilir: şu an `assets/` klasörünü siliyor, kapakları ve
kesitleri de götürüyor. `img`, `tbl`, `kaynak`, `bolum` ve `kapak` birlikte
paketlenir.

### J5 — Kaynak ayıklama kalitesi

`kaynak_kes.py` çözemediği her alıntıyı `build/kaynak-raporu.json` içine
yazar: soru kimliği, sayfa, alıntı, sebep (sayfada yok, sayfa aralığı yanlış,
kırpılmış alıntı). Rapor J2'nin çıktısıdır, J3'ün anahat vurgusu aynı
çözücüyü kullanır.

## 9. Son Dalgalar — Plan (2026-09-23)

Sıra: J9 (Dalga 4 kalanı) → J10 (Dalga 5) → J11 (ertelenenler). Her iş paketlenmiş
uygulamada CDP ile sürülerek sınanır; birim testi yetmez.

### J9 — Dalga 4 kalanı

1. Bağımlılık: `@visx/group`, `scale`, `shape`, `heatmap`, `axis` (beş paket, sınır altı)
   ve `@tanstack/react-virtual`. Hepsi renderer'da, `devDependencies`.
2. İstatistik: `StatsOverview` 26 haftalık günlük seri, kart durum dağılımı ve bölüm
   bazında ilerleme taşır. Ekran: ısı haritası (hafta × gün), 30 günlük çubuk grafik,
   durum dağılımı. Renkler yalnız `--tk-*` değişkenlerinden.
3. Soru bankası ekranı: `module:questions` her soruyu tek satır özetle döndürür.
   Liste sanal; seçim **indeks tabanlı** (`aria-activedescendant`), ↑ ↓ PgUp PgDn
   Home End ile gezilir, Enter ayrıntıyı açar, F bayrağı açar/kapar, `/` aramaya odaklar.
   Süzgeç: tümü / işaretliler (J11'in işaretli sorular ekranı budur).
4. Bayrak dışa aktarma: `flags:export` → kayıt diyaloğu → `flags.json`
   (`modul`, `surum`, soru kimliği, not, kaynak). `quizforge flags` bu dosyayı okur,
   soruları birimlerine eşler, o birimleri yeniden üretim kuyruğuna koyar.
5. Klavye: Kütüphane ve Bölümler ↑ ↓ Enter; Özet ekranında Enter yeni oturum, Esc
   kütüphane. _Kabul_: fare olmadan açılıştan özete tam oturum.

### J10 — Dalga 5

1. `electron-updater` (main, `dependencies`). Windows paketlide gerçek güncelleme;
   Linux ve macOS'ta GitHub `releases/latest` sorgusu, yeni sürümde bildirim +
   indirme bağlantısı. Renderer'a `update:status` olayı, başlık çubuğunda şerit.
2. Çıkış akışı `latest*.yml` ve `*.blockmap` dosyalarını da yükler; güncelleyici
   onları okur.
3. README yeniden yazılır (kurulum, modüller, quizforge, güncelleme, lisans).
4. İlk sürüm: `v0.1.0` etiketi → Actions → taslak → yayın.
5. Ölçüm: kurulumdan ilk soruya süre; Dalga 3'ün 300 ms / 400 MB kabulü de aynı
   turda ölçülür. Sonuç `docs/olcumler/` altına.

### J11 — Ertelenenler

1. İşaretli sorular ekranı: J9-3'teki süzgeç.
2. Taşıma: Ayarlar → "Taşıma paketi". Dışa aktar: seçilen klasöre `quizloop.db`
   (`VACUUM INTO`), `settings.json` ve kurulu modüller. İçe aktar: paketi doğrular,
   modülleri kopyalar, eski veritabanını `.bak-tasima` diye saklar, uygulamayı
   yeniden başlatır.
3. `b55-p1324-1328`: boş `p1327-1.png` yeniden kırpılır ya da görsel soru düşürülür.
4. Zorluk etiketleri: `istem` mi `etiketleme` mi kararı kullanıcıda.

## 10. Görsel Ve Tablo Dalgası — Plan (2026-09-30)

Ölçüm: 3030 sorunun 427'sinde kökte, 394'ünde çözümde görsel var; tablo sorusu, şık
görseli, alt metin ve işaretleme türü yok. Kitapta 504 şekil, 287 tablo. `build/`
silinmiş, modüldeki `kesit` alanları kaybolmuş (`pack` yalnız `assets/img` taşıyor).
Karar: [0008](kararlar/0008-gorsel-tablo-turleri.md).

Sıra:

1. **Şema** — `Stem.alt/table/masks`, `Choice.alt/box`, `image.alt`, ortak `Table`
   (`rowHeader`), yeni tür `isaretleme` (kök görseli + kutulu şıklar). Geriye uyumlu.
2. **Arayüz** — büyütme penceresi (tık/Enter açar, Esc kapar, tekerlek yakınlaştırır),
   alt metinler, erişilebilir tablo (`caption`, `scope`), kökte tablo, maskeli görsel,
   işaretleme sorusu (görsel üstünde harfli kutular, tık ya da A–E; çözümde etiket açılır),
   Soru Bankası görünümü, dil anahtarları, testler.
3. **quizforge** — `geri-al` (modülü `build/units` ve `build/figures`'a geri yükler);
   sözleşmede `tablo`, `cozumTablosu`, `gorselAlt`, `maskeler`, `isaretler`;
   `--tur tablo|etiket` brifleri; verify: alt metin, kutu sınırı, sızıntı (doğru etiket
   kökte geçmez), tablo hücrelerinin sayfa metninde bulunması; `pack` kesitleri ve
   `assets/kaynak`'ı korur; `rules.yaml` yasak listesi temizlenir.
4. **Veri** — `py/etiket.py`: şekil bölgesini kırpar, OCR etiketlerini normalize kutuya
   çevirir (`build/etiket/index.json`); `py/tablo.py`: tablo sayfalarını ve başlıklarını
   listeler, sayfa görüntüsünü basar.
5. **Üretim** — oturum ajanlarıyla (API maliyeti yok) tablo ve işaretleme turları,
   `ingest` → `verify` → `pack` → `kaynak_kes.py`.
6. **Doğrulama** — paketli uygulamada ekran görüntüsü, beş denetim, `ui:scan`; sürüm 0.3.0.

## Tek Dosyalık Modül Paketi (.qlmod)

- Biçim: modül klasörünün zip'i (fflate), kökte `module.json`. Uzantı `.qlmod`.
- `module.json` yeni alan: `tags` (küçük harf, en çok 12). quizforge `rules.yaml` → `module.etiketler`.
- Kaynak paket: kurulum başarılıysa sabit diskteki `.qlmod` çöp kutusuna taşınır; USB, kart, harici ya da ağ sürücüsündeyse ya da algılama başarısızsa yerinde kalır (`src/main/modules/source.ts`).
- Üretim: `quizforge pack --arsiv` → `dist/modules/quizloop-<id>-<surum>.qlmod` (git-ignored).
- Kurulum: Kütüphane'de `Modül dosyası seç`, sürükle-bırak, ya da dosyaya çift tık
  (electron-builder `fileAssociations`; tek örnek kilidi, `second-instance` / `open-file`).
  Ana süreç geçici klasöre açar (zip-slip denetimi), `installFrom` ile kurar, arayüze`module:installed` olayı yollar.
- Kartta etiketler küçük rozet olarak görünür.

## 11. Uzun İşlerde İlerleme Çubuğu — Plan (2026-10-01)

Kullanıcı boş beklemez: bir saniyeyi aşabilen her iş adım adı ve yüzdeyle ilerleme gösterir.

- Uzun işler: modül kurma (seç, bırak, çift tık, örnek), modül kaldırma, taşıma paketi dışa ve içe aktarma.
- `main/work.ts`: `Work` nesnesi `CH.workProgress` ile `{ task, step, done, total, percent, status }` yollar; aynı tam yüzde tekrar yollanmaz.
- `main/fstree.ts`: `copyTree` ve `removeTree` dosya listesini çıkarır, dosya başına async kopyalar ya da siler, her dosyada ilerler. Senkron `cpSync`/`rmSync` olay döngüsünü kilitlediği için ilerleme mesajı ekrana ulaşmaz.
- Kurulum ağırlıkları: okuma 0–10, açma 10–35 (fflate işçide, ara yüzde yok), yazma 35–60, kopya 60–85, eşitleme 85–100.
- Arayüz: teknesyum-ui `ilerleme` şablonu (`components/ProgressBar.tsx` + `progressbar.css`), `components/WorkProgress.tsx` modal panelde gösterir; `done` ya da `error` sonrası kapanır.
- Adım yazıları `locale` anahtarı olarak gelir (`work.*`), `{done}`/`{total}` yer tutucularıyla.

## 12. Kur'an Hafızlık Modülü (2026-10-04, Onaylandı; H0–H2 Bitti)

Görüş: `docs/danisma/003-fable-hafizlik-modulu.md`. Karar: `docs/kararlar/0010-hafizlik-modulu.md`.

**Amaç.** Hafızın ezberini sağlamlaştıran modül: Arapça bir parça gösterilir, devamı sorulur;
cevapta ayetin tam meali ve kelime kelime meali açılır. Bölümler cüz cüz (30 bölüm).

**Soru birimi.** Diyanet mushafının secavend durağıyla ayrılan parça (karar 0010). 10.509
parça, cüz başına 280–576.

**Soru tipleri.**

- Parça başına tek kart, `coktan-secmeli` (A–D): parça gösterilir, hafız içinden okur, şıkları
  açar, seçer. Çeldiriciler önce benzer (müteşâbih) parçalardan, yoksa yakın parçalardan.
- `--siksiz`: kartlar `acik-uclu` üretilir, hafız kendini derecelendirir.
- Kural: hiçbir şık uydurma ya da değiştirilmiş Arapça içermez; her şık Kur'an'da aynen geçer.

**Kayıt eşlemesi.** `conceptId` = `sure:ayet/sıra`. `tags`: `cuz:01`, `sure:002`, `sayfa:042`,
`donus:17`, `kesim:bas`, `tip:devam`, `gecis:sure`, `mutesabih`. `solution`: yer satırı → ayetin Arapça tam metni →
tam meal → kelime kelime `table`.

**Üretim.** `npx tsx tools/quizforge/src/cli.ts hafizlik` → `modules/kuran-hafizlik/` ve
`dist/modules/quizloop-kuran-hafizlik-1.5.0.qlmod`. Kod `tools/quizforge/src/hafizlik/`. Metin, meal ve
çıktı depoya girmez.

**Dalgalar.**

- H0 — Doğrulama: bitti (kaynak, kelime kelime Türkçe meal, yazı tipi).
- H1 — Çekirdek: bitti (üretici, bütünlük, devam soruları, RTL + yazı tipi).
- H2 — Meal: bitti (tam meal + kelime tablosu, `--meal <no>`).
- H3 — Sayfa katmanı: sayfa başı/sonu, konum, sure başı soruları.
- H4 — İleri: geri okuma, fasıla tamamlama, müteşâbih sayımı.
- H5 — Ses: kari kaydıyla dinletme; lisans ve boyut o zaman.

**Risk.** Yapan hafız değil: bir hafıza 20 dakika kullandırmak şart, henüz yapılmadı.

## 13. İngilizce Modülü — Plan (2026-10-05, Taslak)

Görüş: `docs/danisma/009-fable-ingilizce-modulu.md`. Lisans taraması:
`docs/taramalar/ingilizce-kaynak-lisans.md`. Kaynaklar: 0 depo incelendi — taslak.

**Vaat.** Modül alıcı becerileri taşır: kelime, dil bilgisi tanıma, okuduğunu anlama. Konuşma,
dinleme ve yazma ölçülmez. "Bitiren C2 olur" denmez; söylenen "C2 düzeyinde kelime ve dil
bilgisi, C1–C2 okuma"dır. Dinleme ancak motor ses taşıyınca eklenir (İ5).

**Yapı.** Seviye başına bir modül, altı paket: `ingilizce-a1` … `ingilizce-c2`. Bölüm sırası:
Kelime → Dil Bilgisi → Kalıp Ve Eşdizim (B1'den) → Okuma (A2'den) → Seviye Sonu Sınavı.
Türkçe konuşana özgü hatalar ayrı bölüm değil, `tr-girisim` etiketidir.

**Hacim (hedef).** A1 900, A2 1.200, B1 1.800, B2 2.300, C1 3.000, C2 2.500; toplam ~11.700 soru.
Günde 20 yeni kartla yaklaşık iki yıl.

**Kaynak.**

| İş | Kaynak | Lisans | Durum |
|---|---|---|---|
| Kelime seviyesi A1–B2 | CEFR-J Wordlist | ücretsiz, atıf şartı | LICENSE'tan teyit |
| Kelime seviyesi C1–C2 | Octanove C1/C2 | CC BY-SA 4.0 | teyit |
| İngilizce tanım, eş anlam | Open English WordNet | CC BY 4.0 | tamam |
| Türkçe karşılık | Wiktionary (Kaikki dökümü) | CC BY-SA 4.0 | kapsam ölçülecek |
| Örnek cümle | Tatoeba EN–TR | CC BY 2.0 FR | çift sayısı ölçülecek |
| Dil bilgisi seviye haritası | CEFR-J Grammar Profile | CEFR-J ile aynı | teyit |
| Sıklık | wordfreq verisi | CC BY-SA 4.0 | tamam |
| Okuma A2–B2 | VOA Learning English özgün metni | kamu malı, AP hariç | parça parça |
| Okuma C1–C2 | Standard Ebooks | CC0 | tamam |

Pakete girmeyenler: Oxford 3000/5000, EVP/EGP, COCA, EFLLex, UD GUM (telif ya da ticari olmayan
şart). Modül içeriği CC BY-SA 4.0 ile, atıf listesiyle dağıtılır; kod AGPL kalır.

**Kaynak Kuralı.** `source.file` = veri kümesi adı + commit + SHA-256, `pages` = kayıt numarası,
`quote` = kaydın kendisi. Modelin yazdığı cümlede `file` = depodaki kural dosyası
(`kaynak/dilbilgisi/<seviye>-<konu>.md`), etiket `uretilmis`.

**Soru Kalıpları.**

- Kelime: bağlam cümlesinde kelime → Türkçe karşılık (A1–B1); İngilizce tanım → kelime (B2+).
  Çeldirici aynı seviye, aynı sözcük türü, yakın sıklık; eş anlamlılar dışlanır.
- Dil bilgisi: boşluklu cümle, dört biçim; çeldirici kuralın bilinen karışma kümesinden.
  İkinci kalıp "hangi cümle doğru", üçüncü açık uçlu dönüştürme.
- Okuma: 80–200 kelimelik parça, parça başına 3–5 soru; `verify` alıntıyı parçada arar.

**Açıklama Dili.** A1–B1 Türkçe; B2 Türkçe + İngilizce tanım; C1–C2 İngilizce.

**Üretim Hattı.** Kurallı seçim → alt ajan cümle ve açıklama yazar → ikinci ajan şıkları kör
çözer, tek doğruya varamazsa soru düşer → `verify`. Şema değişmez.

**Dalgalar.**

- İ0 — Lisans teyidi (LICENSE dosyaları) ve veri ölçümü: Wiktionary Türkçe kapsamı, Tatoeba çift
  sayısı, CEFR-J ile Octanove'nin seviye başına kelime sayısı. Karar kaydı `0018`.
- İ1 — A1 pilotu, 300 soru: üç kalıp, kör çözüm düşme oranı, bir öğrenciyle deneme.
- İ2 — A1 ve A2 tam.
- İ3 — B1 ve B2; eşdizim ve okuma bölümleri.
- İ4 — C1 ve C2.
- İ5 — Motor: yazarak cevap (`acceptedAnswers`), ses (`audioRef`), seviye belirleme sınavı.

**Risk.** Seviye etiketi tek omurgadan gelir (CEFR-J + Octanove); CEFR-J Japon müfredatından
türemiştir, Türk öğrenciye göre sapabilir. Algoritmik çeldirici iki doğrulu soru üretir; kör
çözüm bunun için var. Tatoeba çevirilerinin kalitesi dengesiz.

## 14. Günlük Soru Saatleri — Plan (2026-12-15)

**Amaç.** "Günde X soru" hedefi olan kullanıcı, bildirim saatlerini kendi seçer (en çok 4). Her
seçili saatte hedef bitmemişse bildirim gelir; bildirime dokununca hedefi açık ilk modülün oturumu
açılır. Kalan soru, kalan saatlere bölünür: "Bu saat için 10 soru".

**Dosyalar.**

- `shared/ipc.ts`: `Settings.goalTimes: string[]` ("HH:MM"); `Reminder.moduleId`; `notify.onTap`.
- `core/settings.ts`: varsayılan `["19:00"]`, zod doğrulaması, en çok 4 saat.
- `renderer/src/remind.ts`: sabit 19 yerine saat listesi; pay hesabı saf fonksiyon, testli.
- `renderer/src/screens/Goals.tsx`: bildirim panelinde saat ekle, değiştir, sil.
- `android/shell.ts`: dokunma dinleyicisi `localNotificationActionPerformed`.
- `renderer/src/App.tsx`: dokununca oturuma git; masaüstü ve web için `Notification.onclick`.
- `locale/tr.json`, `locale/en.json`: yeni metinler.

**Sınır.** Masaüstü ve web bildirimi uygulama açıkken gelir (mevcut davranış); Android planlanmış
bildirim kullanır ve uygulama kapalıyken de gelir.

## 15. HiperTekrar — Plan (2026-12-15)

Hızlı tekrar modu. Soru çözümüyle birlikte açılır, kullanıcı yalnızca iki düğmeden birine basar.

- Motor: `session.solve(id)` soruyu çözülmüş sayar ve doğru cevabı döner. Bu soruya puan ve "ilk seferde" sayısı yazılmaz.
- Düğmeler: Anladım (3, emekli) ve Anlamadım (1, oturumda yeniden gelir). Kısmen bu modda yok; normal oturum değişmez.
- Anladım ya da Anlamadım'a basınca puan ekranı atlanır, sıradaki soru çözümüyle açılır.
- Giriş: Kütüphane kartında, bölüm ekranının başında ve her bölüm kartında "HiperTekrar" düğmesi. Rota `hyper: true` taşır.
- Klavye: 1 Anlamadım, 3 ya da Boşluk Anladım.
