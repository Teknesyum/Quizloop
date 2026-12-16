export interface NewsEntry {
  version: string
  tr: string[]
  en: string[]
}

export const NEWS: NewsEntry[] = [
  {
    version: '0.8.3',
    tr: [
      'Günlük hedef için bir ya da birkaç saat seçebilirsin; o saatte bildirim gelir, dokununca modülün oturumu açılır.',
      'HiperTekrar modu: cevap hemen gösterilir, Anladım’a basınca sıradaki soruya geçilir, Anlamadım dersen soru oturumda yeniden gelir. Kütüphane’den ya da her bölümden başlatılır.',
      'Puanlama iki seçeneğe indi: Anlamadım ve Anladım. Kısmen seçeneği, sayacı ve Kısmenleri Çöz düğmesi kaldırıldı.',
      'Gömülü İngilizce Lite, Arapça ve Genel Kültür modülleri modül standardı 1.3.0’a güncellendi.'
    ],
    en: [
      'Pick one or more times of day for your daily goal; a notification arrives then and opens the module’s session.',
      'HyperReview mode: the answer shows right away, Got it moves to the next question and Lost brings it back later in the session. Start it from the Library or any chapter.',
      'Self-grading has two options, Lost and Got it. The Partly option, its counter and the Solve Partly Known button are gone.',
      'Built-in English Lite, Arabic and General Knowledge modules follow module standard 1.3.0.'
    ]
  },
  {
    version: '0.8.2',
    tr: [
      'Oturumda Bölümler düğmesi modülün bölümlerini listeliyor; yalnızca birini seçersen sorudan çıkarsın.',
      'Her sorunun sağ üstünde Paylaş düğmesi var; soruyu QuizLoop imzasıyla gönderir.',
      'Sorulara 1-10 yıldız verebilir, Soru Bankası’nda yıldıza göre süzebilirsin (örneğin 7 yıldızlı sorular).',
      'Puanın yanındaki emoji son cevaplarının gidişatını gösteriyor.',
      'Kitabı Göster, doğru cevaptan sonra sayfayı ekrana sığdırıp ortalayarak, kaydırmadan açıyor.',
      'Sol üstteki QuizLoop yazısı oturumu bitirip ana menüye götürüyor.',
      'Yan yana basılan tablolar aynı genişlikte.',
      'Paylaş metninde iki noktadan sonra büyük harf, bağlantılar arasında boşluk var; açıklaması olmayan soruda Anlat düğmesi gizleniyor.',
      'Üç nokta menüsünde maddeler ince çizgiyle ayrıldı, Basit listede bölüm adları genişledi, şıklar varsayılan olarak kendiliğinden açılıyor.',
      'Güncelsiniz bildirimi başlık çubuğunun altında görünüyor; Biliyorum’a basınca oturumun takılması düzeltildi.'
    ],
    en: [
      'The Chapters button in a session lists the module’s chapters; you leave the question only if you pick one.',
      'Every question has a Share button at the top right that sends it with a QuizLoop line.',
      'Rate questions from 1 to 10 stars and filter the Bank by rating, such as 7-star questions.',
      'The emoji next to the score follows how your last answers went.',
      'Show Book opens the page after a correct answer, fitted and centred without scrolling.',
      'Clicking QuizLoop at the top left ends the session and returns to the main menu.',
      'Tables printed side by side share one width.',
      'Share text capitalises after a colon and spaces the links apart; the Tell button hides when a question has no explanation.',
      'Menu items are separated by a thin line, chapter names in the Simple list are wider and options open by default.',
      'The up-to-date notice appears under the title bar; marking I Know It no longer stalls the session.'
    ]
  },
  {
    version: '0.8.1',
    tr: [
      'Kütüphane ve bölüm ekranında Detaylı ve Basit görünüm var; varsayılan Basit, yani eski liste.',
      'Dallara ayrılmış modüllerde bölümler dal sekmeleriyle gruplanıyor.',
      'Kod sorularında Kodu Göster düğmesi kodu parça parça, her parçanın altında kısa açıklamayla gösteriyor.',
      'Anlat ekranı uzun dersleri başlık başlık, adım adım ilerletiyor.',
      'Bağlı soruların ortadaki halkası artık tek başına yeni kart olarak gelmiyor.',
      'Kılavuza dayanan sorularda ilgisiz kitap sayfasını açan düğme gizlendi.'
    ],
    en: [
      'The library and chapter screens have Detailed and Simple views; Simple, the old list, is the default.',
      'Modules split into branches group their chapters under branch tabs.',
      'Coding questions have a Show Code button that shows the code in parts, each with a short note.',
      'The Tell screen moves through long lessons heading by heading.',
      'The middle link of linked questions no longer comes alone as a new card.',
      'Questions based on a guideline no longer show a book button that opened an unrelated page.'
    ]
  },
  {
    version: '0.8.0',
    tr: [
      'QuizLoop artık Google Play’de herkese açık.',
      'Üç modül kurulu geliyor: Arapça, İngilizce Lite ve 18 bölümde 742 soruluk yeni Genel Kültür. Örnek modüller kaldırıldı.',
      'Ana ekranda son üç oturumun ve günlük hedef çubuğu var; Geçmiş ekranında eski oturumlarını ve verdiğin cevapları görebilirsin.',
      'Oturumda ilerleme çubuğu, üç nokta menüsünde Ayarlar; istersen şıklar kendiliğinden açılıyor.',
      'Kitap görünümünde bölgeye yumuşak yakınlaşma ve iki parmakla büyütme.',
      'Her modülün oturum başına soru sayısı ayrı ayarlanabiliyor.',
      'Bize Ulaş formu uygulamanın ekran görüntüsünü ekliyor; istemezsen kaldırabilirsin.',
      'Birbirine bağlı sorular art arda geliyor; vaka sorularında başlık ve önemli terimler renkli.'
    ],
    en: [
      'QuizLoop is now public on Google Play.',
      'Three modules come installed: Arabic, English Lite and a new General Knowledge with 742 questions in 18 chapters. The sample modules are gone.',
      'The home screen shows your last three sessions and a daily goal bar; the History screen lists past sessions and your answers.',
      'Sessions have a progress bar and Settings in the three-dot menu; choices can open on their own.',
      'The book view zooms smoothly to the region and supports pinch to zoom.',
      'Questions per session can be set for each module.',
      'Contact Us attaches a screenshot of the app, which you can remove.',
      'Linked questions come one after another; case questions show their header and key terms in colour.'
    ]
  },
  {
    version: '0.7.70',
    tr: [
      'Bize Ulaş artık uygulamanın içinde bir form: notunu, istersen sana ulaşma yolunu ve bir görüntü yazıp doğrudan bize gönderebilirsin.',
      'Paylaş, web sürümünü ve masaüstü ile Android uygulamasının indirme sayfasını birlikte gönderiyor.',
      'Bitir demeden uygulama kapansa da verdiğin cevaplar kaybolmuyor; Karışık oturumdaki cevaplar sorunun kendi bölümüne işleniyor.',
      'Android uygulaması yaklaşık 3 MB küçüldü.'
    ],
    en: [
      'Contact Us is now a form inside the app: write your note, optionally how to reach you and an image, and send it straight to us.',
      'Share sends the web version and the download page for the desktop and Android apps together.',
      'Your answers are kept even if the app closes before you press Finish; answers in a Mixed session count toward each question’s own chapter.',
      'The Android app is about 3 MB smaller.'
    ]
  },
  {
    version: '0.7.69',
    tr: [
      'Kitabı içinde olan modüllerde görseller doğrudan kitaptan çiziliyor; modül paketleri küçülüyor.',
      'Eski modüller görselleriyle eskisi gibi açılıyor.',
      'Uygulamadan yeni bir modül kurarken uygulama güncellemesi gerekiyorsa bunu söylüyor.'
    ],
    en: [
      'In modules that carry their book, images are drawn straight from the book, so module packages get smaller.',
      'Older modules open with their images as before.',
      'Installing a module that needs a newer app now says so.'
    ]
  },
  {
    version: '0.7.68',
    tr: [
      'Telefonda Paylaş ve Bize Ulaş sağ üstteki üç nokta menüsünde.',
      'Bir bölümde az kavram olsa da soruların hepsi oturuma giriyor; aynı kavramın soruları araya başka soru girerek gelir.',
      'Görselde işaretleme soruları doğrudan işaretlemeyle başlar; görsel basılı tutunca büyür, büyümüş görselde de kutu seçilir.',
      'Kitabı otomatik açma, açılan kitap panelinin sol üstünde bir anahtar oldu.',
      'Anlat düğmesi her soruda görünür; anlatımı olmayan soruda bunu söyler.'
    ],
    en: [
      'On a phone, Share and Contact Us are in the three-dot menu at the top right.',
      'Every question of a chapter enters the session even when it has few concepts; questions of one concept come with others in between.',
      'Marking questions start in marking mode; press and hold enlarges the image, and boxes can be picked in the enlarged view.',
      'Opening the book automatically is now a switch at the top left of the book panel.',
      'The Explain button shows on every question and says so when a question has no explanation.'
    ]
  },
  {
    version: '0.7.67',
    tr: [
      'Telefonda tablolar ekrana sığıyor; uzun satır başlıkları artık alt satıra geçiyor.',
      'Kitap sayfasında boş kalan şekiller çiziliyor.',
      'Telefonda saat ve gezinme tuşları artık yazının ve düğmelerin üstüne binmiyor.',
      'Dokunduğun şık, sonraki soruda seçili gibi kalmıyor.'
    ],
    en: [
      'Tables fit the phone screen; long row headings now wrap.',
      'Figures that stayed blank on a book page are drawn.',
      'On a phone the clock and the navigation keys no longer sit on top of text and buttons.',
      'The option you tapped no longer looks selected on the next question.'
    ]
  },
  {
    version: '0.7.66',
    tr: [
      'Paylaş: Ayarlar, Hakkında bölümünden QuizLoop bağlantısını bir arkadaşına gönderebilirsin.',
      'Üst çubuktaki boyut denetimi yenilendi.'
    ],
    en: [
      'Share: send the QuizLoop link to a friend from Settings, About.',
      'The size control in the top bar was renewed.'
    ]
  },
  {
    version: '0.7.65',
    tr: [
      'Bize Ulaş: Ayarlar, Hakkında bölümünden ve Kataloglar ekranından sorun, öneri ya da şikâyet yazabilirsin.'
    ],
    en: [
      'Contact Us: write a problem, an idea or a complaint from Settings, About or the Catalogs screen.'
    ]
  },
  {
    version: '0.7.64',
    tr: [
      'Kataloglar: yayıncının verdiği tek adresi yapıştır, kanallarından istediğine abone ol.',
      'Abone olduğun modül, kanalı güncellendikçe kendiliğinden güncellenir.',
      'Aboneliği istediğin zaman bırakırsın; modül ve ilerlemen kütüphanede kalır.'
    ],
    en: [
      'Catalogs: paste the one address a publisher gives you and subscribe to its channels.',
      'A subscribed module updates itself whenever its channel does.',
      'Unsubscribe whenever you like; the module and your progress stay in the library.'
    ]
  },
  {
    version: '0.7.63',
    tr: ['Her güncellemeden sonraki ilk açılışta gelen yenilikler bu pencerede özetlenir.'],
    en: ['On the first launch after every update, this window sums up what is new.']
  },
  {
    version: '0.7.62',
    tr: [
      '"Kaldığın Yerden Devam Et" kütüphanenin en üstünde, en büyük düğme.',
      'Kitap için tek düğme: sayfayı sorunun altında açar ve gizler, sayfa tam boy görünür.',
      'Bölümlerin liste görünümünde "Kısmenleri Çöz" düğmesi var.',
      'Telefonda oturum sırasında üst çubuk kaydırınca gider, ekran soruya kalır.'
    ],
    en: [
      '"Continue Where You Left Off" leads the library as its largest button.',
      'One book button: it opens and hides the page under the question, at full height.',
      'The list view of chapters has the "Solve Partly Known" button.',
      'On a phone the title bar scrolls away during a session, leaving the screen to the question.'
    ]
  },
  {
    version: '0.7.61',
    tr: ['Soru çözüldükten sonra yanlış bir şıkka tıklayınca neden yanlış olduğu açılır.'],
    en: ['After a question is solved, clicking a wrong choice shows why it is wrong.']
  }
]

function parts(version: string): number[] {
  return version.split('.').map((p) => Number.parseInt(p, 10) || 0)
}

export function compareVersions(a: string, b: string): number {
  const x = parts(a)
  const y = parts(b)
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0)
    if (d !== 0) return d
  }
  return 0
}

export function newsSince(seen: string, current: string, limit = 3): NewsEntry[] {
  return NEWS.filter(
    (n) =>
      compareVersions(n.version, current) <= 0 &&
      (seen === '' || compareVersions(n.version, seen) > 0)
  ).slice(0, limit)
}
