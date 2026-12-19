# 0039 — Yoğun Bakım Modülleri

- tarih: 2026-10-21
- durum: kabul
- kaynak: TUKMOS Yoğun Bakım Çekirdek Müfredatı v.2.3 (12.10.2017), açık ya da serbest okunan
  yoğun bakım kılavuzları, yerelde metni çıkarılmış yoğun bakım kitabı

Sahibin cümlesi (kitap ve dernek adı 0032 gereği çıkarıldı): "[dernek] ybü klavuzu ve gerekli
gördüğün yoğun bakım kaynaklarını derle ve kapsamlı bir yoğun bakım modülü oluştur 2 modül
oluşturacaksın 1.si genel bilgi öğreticek 2.si vaka sorucak planı yap başla".

## Kararlar

1. İki modül kurulur:
   - `yogun-bakim-temel` — "Yoğun Bakım Temel Bilgi": öğretir. Her kavramın Anlat anlatımı
     vardır; sorular kısa bilgi sorusudur (çoktan seçmeli, işaretleme, az açık uçlu).
   - `yogun-bakim-vaka` — "Yoğun Bakım Vaka": vizit sesinde zincirli vaka soruları (3–5 halka),
     standart vaka başlığıyla (standart §5).
2. Omurga müfredattır. Bölümler TUKMOS Yoğun Bakım klinik yetkinlik sistemlerinden kurulur.
   Vaka modülünde önce TT ve ETT düzeyli, A kodlu yetkinlikler; temel modülde bütün sistemler.
3. Derneğin indirilebilir bir "kılavuzu" yoktur; tek yapısal çıktısı yerel kitaptır. Kitap
   birinci kaynaktır ve pakete gömülür (standart 1.2.0).
4. Kitap 2022 tarihlidir. Sonradan değişen önerilerde (sepsis 2026, resüsitasyon 2025,
   sedasyon 2025 güncellemesi) güncel kılavuz geçer; soru o kılavuzun alıntısıyla yazılır,
   anlatıma "kitapta eski öneri" notu düşülür.
5. Kılavuzlar `indir` ile SHA-256 sabitlenir, külliyata çevrilir. Her soru kitap sayfasına ya da
   kılavuz yerine birebir alıntıyla bağlanır; alıntılanamayan soru yazılmaz.
6. Mevcut kitap modülü (bölüm sırasıyla) değişmez; yeni modüllerin yazarı onu hammadde olarak
   okuyabilir.
7. Modüller kişiseldir; kataloğa ve açık kanala konmaz (0032). Kaynak listesi, plan ve
   üretim durumu yerelde, `sources/yogun-bakim/` altında kalır.
8. Üretim hattı `tools/quizforge` içinde yeni bir `yogunbakim` hattıdır; `anestezi` hattının
   soru denetimini, zincir bağını ve paketlemesini, `antimikrobiyal` hattının indirme ve
   külliyat kodunu yeniden kullanır. Uygulama (`src/`) değişmez.

## Ajanın Yorumu (Sahibin Cümlesi Değil)

- Bu oturum iskeletten sorumludur; üretim ayrı bir modül oturumunda yürür. Uygulamada gereken
  bir şey çıkarsa `docs/iskelet-talepleri/` yoluyla gelir.
- Lisansı açık olmayan kılavuzlardan metin, tablo ya da şekil pakete kopyalanmaz; alıntı
  kaynağa iz için kısa tutulur.
