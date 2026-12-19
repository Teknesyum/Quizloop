import json, subprocess, sys, tempfile
from pathlib import Path
import pypdf

pdf, out = Path(sys.argv[1]), Path(sys.argv[2])
dil = sys.argv[3] if len(sys.argv) > 3 else ""
zorla = set()
for parca in (sys.argv[4] if len(sys.argv) > 4 else "").split(","):
    if parca.strip():
        a, _, b = parca.strip().partition("-")
        zorla.update(range(int(a), int(b or a) + 1))
out.parent.mkdir(parents=True, exist_ok=True)
r = pypdf.PdfReader(str(pdf))
BOS = 40
EN_BUYUK_KENAR = 3200


def norm(t):
    return t.replace("­\n", "").replace("­", "")


def ocr(sayfalar):
    import pypdfium2

    belge = pypdfium2.PdfDocument(str(pdf))
    sonuc = {}
    with tempfile.TemporaryDirectory() as gecici:
        for no in sayfalar:
            sayfa = belge[no - 1]
            olcek = min(3.0, EN_BUYUK_KENAR / max(sayfa.get_size()))
            sayfa.render(scale=olcek).to_pil().convert("RGB").save(Path(gecici) / f"{no:05d}.png")
        subprocess.run(
            ["powershell.exe", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File",
             str(Path(__file__).with_name("ocr.ps1")), gecici, "en-US" if dil == "en" else dil],
            check=True,
        )
        for no in sayfalar:
            yazi = Path(gecici) / f"{no:05d}.png.txt"
            sonuc[no] = yazi.read_text(encoding="utf-8") if yazi.exists() else ""
    return sonuc


metinler = []
for p in r.pages:
    try:
        metinler.append(norm(p.extract_text() or ""))
    except Exception:
        metinler.append("")
okunan = 0
if dil:
    hedef = [i + 1 for i, t in enumerate(metinler) if len(t.strip()) < BOS or i + 1 in zorla]
    if hedef:
        for no, t in ocr(hedef).items():
            if t.strip():
                metinler[no - 1] = t
                okunan += 1
with open(out, "w", encoding="utf-8") as f:
    for i, t in enumerate(metinler):
        f.write(json.dumps({"yer": i + 1, "baslik": "", "metin": t}, ensure_ascii=False) + "\n")
print(json.dumps({"sayfa": len(metinler), "dolu": sum(1 for t in metinler if t.strip()), "ocr": okunan}))
