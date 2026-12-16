# Découpe une planche d'icônes d'équipement (1 ligne de 5 sur fond blanc) : python3 eq_cut.py <slot> <image>
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
slot, src = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGBA"); a = np.array(im)
rgb = a[..., :3].astype(int); white = (rgb.min(-1) > 232) & ((rgb.max(-1) - rgb.min(-1)) < 18)
# fond = blanc relié au bord
lab, n = ndimage.label(white); border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
sz = ndimage.sum(white, lab, range(1, n + 1)); holes = [k + 1 for k in range(n) if sz[k] > 1500 and rgb[lab == k + 1].mean() > 243]
bg = np.isin(lab, list(border) + holes); a[..., 3] = np.where(bg, 0, 255)
fg = ~bg; a[..., 3] = np.where(fg, 255, 0)
lab2, m = ndimage.label(ndimage.binary_dilation(fg, iterations=3))
sizes = ndimage.sum(fg, lab2, range(1, m + 1)); big = list(np.argsort(sizes)[::-1][:5] + 1)
cx = {b: ndimage.center_of_mass(fg, lab2, b)[1] for b in big}; big.sort(key=lambda b: cx[b])
grp = np.zeros_like(lab2)
coms = ndimage.center_of_mass(fg, lab2, range(1, m + 1))
for k in range(1, m + 1):
    near = min(big, key=lambda b: abs(coms[k - 1][1] - cx[b])) if k not in big else k
    grp[lab2 == k] = big.index(near) + 1
for i in range(5):
    b = a.copy(); b[..., 3] = np.where((grp == i + 1) & fg, 255, 0); part = Image.fromarray(b); part = part.crop(part.getbbox())
    S = max(part.size); sq = Image.new("RGBA", (S, S), (0, 0, 0, 0)); sq.paste(part, ((S - part.width) // 2, (S - part.height) // 2))
    sq.resize((96, 96), Image.LANCZOS).save(f"/home/claude/hds/eq/{slot}-{i + 1}.png")
print("ok")
