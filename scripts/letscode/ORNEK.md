# LetsCode Taslak Biçimi

Her bölüm bir dosya: `scripts/letscode/NN-slug.json`.

```json
{
  "chapter": "İkili Arama",
  "concept": "ikili-arama",
  "tell": "Kavram anlatımı (markdown). İlk paragraf bir iki cümle öz, sonra `- ` maddeler, kilit sözcük **kalın**.",
  "questions": [
    {
      "key": "kitap-rafi",
      "difficulty": "kolay",
      "kind": "coktan-secmeli",
      "stem": "Mustafa'nın ... hikâye ... Hangi yaklaşımı kullanırsın?",
      "vurgu": ["sıralı"],
      "choices": ["DOĞRU şık (her zaman ilk)", "yanlış 1", "yanlış 2", "yanlış 3"],
      "why": ["yanlış 1 neden yanlış", "yanlış 2 neden yanlış", "yanlış 3 neden yanlış"],
      "steps": ["Ana hat adım 1", "adım 2", "adım 3"],
      "complexity": "O(log n) zaman, O(1) alan",
      "hint": "Sık yapılan hata ya da akılda tutma ipucu",
      "code": "def ara(dizi, hedef):\n    ...",
      "devam": "sonraki-sorunun-key-i (isteğe bağlı)"
    },
    {
      "key": "acik-ornek",
      "difficulty": "orta",
      "kind": "acik-uclu",
      "stem": "...",
      "beklenen": "Beklenen cevap: yaklaşımın adı + bir iki cümle ana hat",
      "steps": ["..."],
      "complexity": "...",
      "code": "..."
    }
  ]
}
```

## Kod Parçaları (zorunlu)

"code" alanı düz dizgi DEĞİL, parça dizisidir. Uygulamada "Kodu Göster" her parçayı ayrı blok olarak, altında açıklamasıyla gösterir:

```json
"code": [
  {"kod": "def ara(dizi, hedef):
    sol, sag = 0, len(dizi) - 1", "md": "**Sınırlar:** arama aralığı tüm dizi; iki uç kapalı aralık olarak tutulur."},
  {"kod": "    while sol <= sag:
        orta = (sol + sag) // 2", "md": "**Döngü:** aralık boşalana kadar sürer; `<=` tek elemanlı aralığı da dener."},
  {"kod": "        if dizi[orta] == hedef:
            return orta", "md": "**Bulundu:** ..."},
  {"kod": "        if dizi[orta] < hedef:
            sol = orta + 1
        else:
            sag = orta - 1
    return -1", "md": "**Yarıyı at:** ..."}
]
```

- 3-6 parça; parçalar art arda birleşince çalışan tam kod olur (girinti korunur).
- Her "md" o parçanın ne işe yaradığını ve NEDEN öyle yazıldığını 1-2 cümleyle söyler; kalın başlıkla başlar.
