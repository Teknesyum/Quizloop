import io, json, re, sys, zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

tip, ham, out = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3])
ic = sys.argv[4] if len(sys.argv) > 4 else ""
out.parent.mkdir(parents=True, exist_ok=True)
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
BOY = 3000


def docx_paragraflar(veri):
    with zipfile.ZipFile(io.BytesIO(veri)) as z:
        kok = ET.fromstring(z.read("word/document.xml"))
    for p in kok.iter(W + "p"):
        parca = []
        for el in p.iter():
            if el.tag == W + "t":
                parca.append(el.text or "")
            elif el.tag in (W + "tab", W + "br"):
                parca.append(" ")
        t = re.sub(r"\s+", " ", "".join(parca)).strip()
        if t:
            yield t


def docx_parcalar(veri):
    tampon, boy = [], 0
    for t in docx_paragraflar(veri):
        tampon.append(t)
        boy += len(t)
        if boy >= BOY:
            yield tampon
            tampon, boy = [], 0
    if tampon:
        yield tampon


def xlsx_parcalar(yol):
    import openpyxl

    kitap = openpyxl.load_workbook(str(yol), read_only=True, data_only=True)
    for sayfa in kitap.worksheets:
        satirlar = []
        for satir in sayfa.iter_rows(values_only=True):
            h = [re.sub(r"\s+", " ", str(v)).strip() for v in satir if v is not None and str(v).strip()]
            if h:
                satirlar.append(" | ".join(h))
        if satirlar:
            yield sayfa.title, satirlar


parcalar = []
if tip == "xlsx":
    for ad, satirlar in xlsx_parcalar(ham):
        parcalar.append({"baslik": ad, "metin": "\n".join(satirlar)})
else:
    veri = ham.read_bytes()
    if tip == "zip":
        with zipfile.ZipFile(io.BytesIO(veri)) as z:
            adlar = []
            for bilgi in z.infolist():
                ad = bilgi.filename
                if not bilgi.flag_bits & 0x800:
                    ad = ad.encode("cp437").decode("cp857", "replace")
                if ad.lower().endswith(".docx") and ic.lower() in ad.lower():
                    adlar.append((ad, bilgi))
            if not adlar:
                sys.exit(f"zip icinde '{ic}' ile eslesen docx yok")
            secilen = [(ad, z.read(bilgi)) for ad, bilgi in adlar]
    else:
        secilen = [(ham.name, veri)]
    for ad, govde in secilen:
        for p in docx_parcalar(govde):
            parcalar.append({"baslik": Path(ad).stem, "metin": "\n".join(p)})

with open(out, "w", encoding="utf-8") as f:
    for i, p in enumerate(parcalar):
        f.write(json.dumps({"yer": i + 1, **p}, ensure_ascii=False) + "\n")
print(json.dumps({"sayfa": len(parcalar), "dolu": len(parcalar)}))
