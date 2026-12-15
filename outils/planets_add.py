"""Intègre une image de 4 planètes (2x2) : python3 planets_add.py image.png wid1 wid2 wid3 wid4
(GRID=1x2 pour une image de deux vignettes côte à côte)"""
import sys, json, os, io, base64
import numpy as np
from PIL import Image
from scipy import ndimage as nd
src, ids = sys.argv[1], sys.argv[2:6]
im = Image.open(src).convert("RGB"); A = np.array(im); H, W = A.shape[:2]
P = "/home/claude/hds/planets.json"; J = json.load(open(P)) if os.path.exists(P) else {}
for k, wid in enumerate(ids):
    if os.environ.get("GRID") == "1x2":  # deux vignettes côte à côte
        c = A[:, k * W // 2:(k + 1) * W // 2]
    else:
        y0, x0 = (k // 2) * H // 2, (k % 2) * W // 2
        c = A[y0:y0 + H // 2, x0:x0 + W // 2]
    white = (c.astype(int).min(2) > 238)
    lab, n = nd.label(white); edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    bg = np.isin(lab, list(edge))
    if wid in os.environ.get("HOLES", "").split(","):  # anneau : le blanc intérieur devient transparent
        szw = nd.sum(white, lab, range(1, n + 1)); bg |= np.isin(lab, [i + 1 for i, v in enumerate(szw) if v > float(os.environ.get("HOLEMIN", "0.01")) * white.size])
    fg = ~bg
    fg = nd.binary_opening(fg, iterations=2)
    lab2, n2 = nd.label(fg); sz = nd.sum(fg, lab2, range(1, n2 + 1)); fg = np.isin(lab2, [i + 1 for i, v in enumerate(sz) if v >= float(os.environ.get("MINFRAG", "0.05")) * sz.max()])  # retire les débris des planètes voisines
    from scipy.spatial import ConvexHull
    from PIL import ImageDraw
    ys, xs = np.where(fg); pts = np.c_[xs, ys]; hull = pts[ConvexHull(pts).vertices]
    hm = Image.new("L", (fg.shape[1], fg.shape[0]), 0); ImageDraw.Draw(hm).polygon([tuple(p) for p in hull], fill=1); hm = np.array(hm).astype(bool)
    if fg.sum() / hm.sum() > float(os.environ.get("HULL", "0.95")) and wid not in os.environ.get("NOHULL", "").split(","): fg = hm  # planète ronde : on bouche les trous blancs (neige, nuages)
    ys, xs = np.where(fg); c = c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; m = fg[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    rgba = np.dstack([c, (nd.gaussian_filter(m.astype(float), 1) * 255).astype(np.uint8)])
    out = Image.fromarray(rgba, "RGBA"); s = 220 / max(out.size); out = out.resize((round(out.width * s), round(out.height * s)), Image.LANCZOS)
    b = io.BytesIO(); out.save(b, "WEBP", quality=88); J[wid] = "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
    out.save(f"/tmp/planet_{wid}.png"); print(wid, out.size, len(b.getvalue()) // 1024, "Ko")
json.dump(J, open(P, "w"))
open("/home/claude/hds/planets.js", "w").write("window.PLANET=" + json.dumps(J) + ";")
