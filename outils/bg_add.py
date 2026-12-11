"""Intègre un décor : python3 bg_add.py <clé> <image>. Garde la haute définition (1600 px de haut max)."""
import sys, json, os, subprocess
from PIL import Image
k, src = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
s = min(1.0, 1600 / im.height); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS) if s < 1 else im
out = f"bg/{k}-hd.webp"; im.save("/home/claude/hds/" + out, "WEBP", quality=90, method=6)
p = "/home/claude/hds/bg.json"; j = json.load(open(p)); j[k] = out; json.dump(j, open(p, "w"), ensure_ascii=False)
subprocess.run(["python3", "/home/claude/prompts/write_artjs.py"], check=True)
print(k, im.size, os.path.getsize("/home/claude/hds/" + out) // 1024, "Ko")
