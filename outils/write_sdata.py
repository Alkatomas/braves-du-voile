"""Regroupe les sprites des héros (sprites/u*.png et autres sprites référencés par ART) dans sdata1..N.js."""
import os, re, json, base64, io
from PIL import Image
def enc(fp):
    b = io.BytesIO(); Image.open(fp).save(b, "WEBP", lossless=True, method=6); return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
H = "/home/claude/hds"
src = open(f"{H}/game.js").read() + open(f"{H}/art.js").read()
paths = sorted(set(p for p in re.findall(r'"(sprites/[^"]+\.png)"', src) if os.path.exists(f"{H}/{p}") and not p.split("/")[-1].startswith("e-")))
N = 120; files = []
for i in range(0, len(paths), N):
    d = {p: enc(f"{H}/{p}") for p in paths[i:i + N]}
    fn = f"sdata{i // N + 1}.js"; files.append(fn)
    open(f"{H}/{fn}", "w").write("window.SDATA=Object.assign(window.SDATA||{}," + json.dumps(d) + ");")
for f in os.listdir(H):
    if re.fullmatch(r"sdata\d+\.js", f) and f not in files: os.remove(f"{H}/{f}")
json.dump(files, open(f"{H}/sdata.json", "w"))
print(len(paths), "sprites ->", files)
