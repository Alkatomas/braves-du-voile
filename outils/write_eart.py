# Embarque les sprites d'ennemis dans un seul fichier (eart.js) pour rester sous la limite de fichiers de l'artifact
import json, base64, os, io
from PIL import Image
H="/home/claude/hds"
a=json.load(open(f"{H}/artx.json"))
paths=set((a.get("E") or {}).values())
for l in (a.get("EV") or {}).values(): paths.update(l)
out={}
for p in sorted(paths):
    fp=f"{H}/{p}"
    if os.path.exists(fp):
        b=io.BytesIO(); Image.open(fp).convert("RGBA").save(b,"WEBP",lossless=True,quality=100,method=6)
        out[p]="data:image/webp;base64,"+base64.b64encode(b.getvalue()).decode()
open(f"{H}/eart.js","w").write("window.EDATA = "+json.dumps(out,separators=(",",":"))+";\n")
print(len(out),"sprites ->",os.path.getsize(f"{H}/eart.js")//1024,"Ko")
