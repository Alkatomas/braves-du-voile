// Moteur de sprites chibi façon RPG mobile 2017 — dessin vectoriel rendu en basse résolution, puis contour pixel
(function () {
  const W = 48, H = 58, OUT = [26, 16, 32];
  function sh(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return "#" + ((1 << 24) | (f(r) << 16) | (f(g) << 8) | f(b)).toString(16).slice(1); }

  function render(S, fr) {
    const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
    const b = fr.bob || 0, atk = fr.atk || 0;
    const E = (cx, cy, rx, ry, col, rot) => { x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy, rx, ry, rot || 0, 0, 7); x.fill(); };
    const R = (x0, y0, w, h, col) => { x.fillStyle = col; x.fillRect(x0, y0, w, h); };
    const P = (pts, col) => { x.fillStyle = col; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); };
    const L = (x1, y1, x2, y2, col, w) => { x.strokeStyle = col; x.lineWidth = w || 1; x.lineCap = "round"; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); };
    const o = S;
    const skin = o.skin, skinS = sh(skin, -0.22), hair = o.hair, hairS = sh(hair, -0.35), hairL = sh(hair, 0.25);
    const top = o.top, topS = sh(top, -0.25), pants = o.pants || "#3a3030", pantsS = sh(pants, -0.25), boots = o.boots || "#3a2a20";
    const U = b; // décalage du haut du corps (respiration)

    // ---- arrière ----
    if (o.hairBack) o.hairBack(x, U, { hair, hairS, hairL, o, E, R, P, L });
    if (o.back === "rifle") { L(10, 45 + U, 37, 21 + U, "#2b2d33", 3); L(30, 27 + U, 38, 20 + U, "#1c1d22", 2); R(33, 22 + U, 2, 2, "#5ee6d0"); L(13, 44 + U, 17, 42 + U, "#6b4a2a", 3); }
    if (o.coat) { const cc = o.coat, cs = sh(cc, -0.28); P([[14, 30 + U], [34, 30 + U], [37, 52], [11, 52]], cs); }

    // ---- bras arrière ----
    x.save(); x.translate(16, 31 + U); x.rotate(0.12 - atk * 0.2);
    R(-3, 0, 5, 10, o.sleeveBack || topS); E(-0.5, 11, 2.3, 2.3, o.gloves ? sh(o.gloves, -0.2) : skinS);
    if (o.shield) { P([[-8, 2], [3, 2], [3, 14], [-2.5, 19], [-8, 14]], o.shield); P([[-8, 2], [-2.5, 2], [-2.5, 19], [-8, 14]], sh(o.shield, -0.15)); L(-2.5, 4, -2.5, 16, "#f5b642", 1.5); L(-6, 9, 1, 9, "#f5b642", 1.5); }
    x.restore();

    // ---- jambes ----
    if (o.float) {
      x.globalAlpha = 0.45; E(24, 55, 9, 2.2, o.glow || "#5ee6d0"); x.globalAlpha = 0.8; E(24, 54.5, 5, 1.3, "#e9fffb"); x.globalAlpha = 1;
      P([[18, 40 + U], [30, 40 + U], [27, 49 + U], [21, 49 + U]], pants); P([[18, 40 + U], [23, 40 + U], [22, 49 + U], [21, 49 + U]], pantsS);
      R(21, 49 + U, 6, 1, o.glow || "#5ee6d0"); L(24, 42 + U, 24, 48 + U, sh(pants, -0.25), 1);
    } else if (o.skirt) {
      R(18, 48, 4, 5, skinS); R(26, 48, 4, 5, skin);
      R(17, 51, 6, 6, boots); R(25, 51, 7, 6, sh(boots, 0.1));
      P([[17, 40 + U], [31, 40 + U], [34, 50], [14, 50]], o.skirt); P([[17, 40 + U], [23, 40 + U], [21, 50], [14, 50]], sh(o.skirt, -0.25));
      L(20, 41 + U, 22, 50, sh(o.skirt, -0.35), 1); L(27, 41 + U, 29, 50, sh(o.skirt, -0.35), 1);
    } else {
      P([[18, 41], [23, 41], [21, 52], [16, 52]], pantsS); P([[25, 41], [30, 41], [33, 52], [27, 52]], pants);
      P([[15, 50], [21, 50], [21, 57], [13, 57]], boots); P([[27, 50], [33, 50], [36, 57], [27, 57]], sh(boots, 0.12)); R(13, 56, 8, 1, sh(boots, -0.4)); R(27, 56, 9, 1, sh(boots, -0.3));
      if (o.highBoots) { P([[16, 46], [22, 46], [21, 51], [15, 51]], boots); P([[26, 46], [31, 46], [33, 51], [27, 51]], sh(boots, 0.12)); R(16, 46, 6, 1, sh(boots, 0.3)); R(26, 46, 6, 1, sh(boots, 0.35)); }
      R(18, 40 + U, 12, 4 - U, pants);
    }

    // ---- torse ----
    if (o.midriff) { R(17, 36 + U, 14, 5, skin); R(17, 36 + U, 5, 5, skinS); }
    const tb = o.midriff ? 36 : 42;
    P([[16, 30 + U], [32, 30 + U], [30, tb + U], [18, tb + U]], top);
    P([[16, 30 + U], [21, 30 + U], [20, tb + U], [18, tb + U]], topS);
    L(31, 31 + U, 30, tb - 1 + U, sh(top, 0.25), 1);
    if (o.stripes) for (let i = 18; i < 31; i += 2) L(i + 0.5, 31 + U, i + 0.5, tb + U, sh(top, -0.12), 1);
    if (o.placket) { L(24.5, 30 + U, 24.5, 35 + U, sh(top, -0.3), 1); R(24, 32 + U, 1, 1, "#ffffff"); }
    if (o.pockets) { R(18, 33 + U, 5, 3, topS); R(25, 33 + U, 5, 3, topS); R(18, 33 + U, 5, 1, sh(top, -0.4)); R(25, 33 + U, 5, 1, sh(top, -0.4)); }
    if (o.vest) { P([[15, 30 + U], [21, 30 + U], [22, 42 + U], [17, 42 + U]], o.vest); P([[27, 30 + U], [33, 30 + U], [31, 42 + U], [26, 42 + U]], sh(o.vest, 0.12)); }
    if (o.coat) { const cc = o.coat; P([[14, 30 + U], [20, 30 + U], [19, 50], [12, 51]], sh(cc, -0.12)); P([[28, 30 + U], [34, 30 + U], [36, 51], [29, 50]], cc); L(29, 31 + U, 30, 50, sh(cc, 0.25), 1); }
    if (o.jacket) { const j = o.jacket; P([[14, 30 + U], [21, 30 + U], [21, 43 + U], [16, 43 + U]], sh(j, -0.15)); P([[27, 30 + U], [34, 30 + U], [32, 43 + U], [27, 43 + U]], j); L(33, 32 + U, 32, 42 + U, sh(j, 0.3), 1); }
    if (o.belt) { R(17, (o.midriff ? 40 : 41) + U, 14, 2, o.belt); R(23, (o.midriff ? 40 : 41) + U, 3, 2, "#b9b2a0"); }
    if (o.holsters) { R(14, 42 + U, 4, 5, "#5a3a22"); R(31, 42 + U, 4, 5, "#6a4428"); R(14, 41 + U, 3, 2, "#2a2a2e"); R(32, 41 + U, 3, 2, "#2a2a2e"); }
    if (o.armor) { const pr = o.bulky ? 5 : 3.6; E(15.5, 31 + U, pr, pr * 0.85, sh(top, 0.15)); E(32.5, 31 + U, pr, pr * 0.85, sh(top, 0.3)); if (o.bulky) { L(12, 30 + U, 19, 29 + U, o.accent, 1); L(29, 29 + U, 36, 30 + U, o.accent, 1); } L(30, 31 + U, 29, 40 + U, "#ffffff", 1); R(19, 34 + U, 10, 1, topS); if (o.accent) { R(23, 32 + U, 2, 6, o.accent); } }
    if (o.core) { E(24, 35 + U, 2.2, 2.2, o.core); R(23, 34 + U, 1, 1, "#ffffff"); }
    if (o.veins) { L(18, 31 + U, 21, 38 + U, o.veins, 1); L(30, 31 + U, 27, 39 + U, o.veins, 1); L(20, 44, 21, 50, o.veins, 1); L(28, 44, 29, 50, o.veins, 1); }
    if (o.tails) { P([[16, 40 + U], [21, 40 + U], [18, 53], [12, 52]], sh(o.tails, -0.2)); P([[27, 40 + U], [32, 40 + U], [37, 52], [31, 53]], o.tails); }
    if (o.cape) { P([[14, 30 + U], [17, 30 + U], [14, 50], [10, 50]], o.cape); }
    if (o.collar) { P([[19, 27 + U], [29, 27 + U], [30, 32 + U], [18, 32 + U]], o.collar); L(19, 28 + U, 29, 28 + U, sh(o.collar, 0.3), 1); }
    if (o.scarf) { P([[15, 29 + U], [33, 29 + U], [30, 34 + U], [24, 36 + U], [18, 34 + U]], o.scarf); L(17, 31 + U, 31, 31 + U, sh(o.scarf, -0.2), 1); L(19, 33 + U, 29, 33 + U, sh(o.scarf, -0.2), 1); }

    // ---- tête ----
    R(22, 27 + U, 4, 4, skinS);
    E(14, 20 + U, 2, 3, skinS);
    if (o.earring) R(13, 23 + U, 1, 2, "#d9dde3");
    if (o.piercings) { R(12, 18 + U, 1, 1, "#d9dde3"); R(12, 20 + U, 1, 1, "#d9dde3"); }
    E(24.5, 18 + U, 11, 10.5, skin);
    P([[15, 22 + U], [34, 22 + U], [30, 28 + U], [25, 29.5 + U], [19, 27 + U]], skin);
    E(18, 23 + U, 3, 4, skinS); R(15, 15 + U, 4, 10, skinS);
    // yeux (3/4 vers la droite)
    const ey = 20 + U, eyes = o.visor || o.helmet ? [] : [[20, ey], [28, ey]];
    if (o.visor) { R(15, 18 + U, 19, 5, "#0b1f24"); R(16, 19 + U, 17, 3, sh(o.visor, -0.4)); R(16, 20 + U, 17, 1, o.visor); R(24 + Math.round((fr.pip || 0) * 6), 19 + U, 3, 3, "#e9fffb"); }
    for (const [ex, yy] of eyes) {
      if (fr.blink) { R(ex - 2, yy + 1, 5, 1, "#2a1a22"); continue; }
      R(ex - 2, yy - 3, 5, 1, "#1d1218"); R(ex + 3, yy - 2, 1, 1, "#1d1218");
      R(ex - 2, yy - 2, 5, 6, "#ffffff");
      R(ex - 1, yy - 2, 3, 6, sh(o.eye, -0.3)); R(ex - 1, yy, 3, 3, o.eye); R(ex - 1, yy + 3, 3, 1, sh(o.eye, 0.35));
      if (o.glass) { R(ex, yy - 1, 2, 3, sh(o.eye, -0.55)); R(ex - 1, yy - 2, 3, 1, "#ffffff"); R(ex - 1, yy + 1, 1, 2, "#e9fbff"); } else { R(ex, yy - 1, 2, 3, "#120a10"); R(ex - 1, yy - 2, 2, 2, "#ffffff"); R(ex + 1, yy + 2, 1, 1, "#ffffff"); }
    }
    if (!o.visor && !o.helmet) { R(18, 15 + U, 4, 1, o.brow || hairS); R(26, 15 + U, 5, 1, o.brow || hairS); }
    if (o.brows2) { R(18, 15 + U, 3, 1, o.brow || hairS); }
    if (o.lashes) { R(17, 17 + U, 1, 1, "#1d1218"); R(31, 17 + U, 1, 1, "#1d1218"); }
    if (!o.helmet && !o.nomouth) R(25, 26.5 + U, 3, 1, o.lips || sh(skin, -0.4));
    if (o.blush) { R(17, 24 + U, 2, 1, sh(skin, -0.12)); R(30, 24 + U, 2, 1, sh(skin, -0.12)); }
    if (o.scar) { L(31, 21 + U, 30, 26 + U, "#b02a2a", 1); R(31, 22 + U, 1, 1, "#e05050"); }
    if (o.mole) R(18, 24 + U, 1, 1, "#7a3a2a");
    if (o.scarCheek) { L(16, 23 + U, 21, 26 + U, sh(skin, 0.35), 1); }
    if (o.scarL) { L(19, 17 + U, 21, 24 + U, "#c07080", 1); }
    if (o.stripes2) { L(15, 21 + U, 17, 22 + U, o.stripes2, 1); L(15, 24 + U, 17, 24 + U, o.stripes2, 1); L(33, 21 + U, 31, 22 + U, o.stripes2, 1); R(24, 13 + U, 1, 3, o.stripes2); }
    if (o.panel) { L(15, 22 + U, 19, 27 + U, sh(skin, -0.12), 1); L(33, 22 + U, 30, 27 + U, sh(skin, -0.12), 1); }
    if (o.grease) { R(20, 37 + U, 2, 2, "#2a2420"); R(28, 34 + U, 1, 2, "#2a2420"); R(22, 47, 2, 1, "#2a2420"); R(31, 23 + U, 2, 1, sh(skin, -0.45)); }
    if (o.marks) { L(18, 23 + U, 17, 27 + U, "#141414", 1.2); L(20, 23 + U, 20, 26 + U, "#141414", 1); L(29, 23 + U, 30, 27 + U, "#141414", 1.2); L(27, 23 + U, 27, 26 + U, "#141414", 1); }
    if (o.freckles) { R(22, 24 + U, 1, 1, sh(skin, -0.2)); R(27, 24 + U, 1, 1, sh(skin, -0.2)); }

    // ---- cheveux avant ----
    if (o.hairFront) o.hairFront(x, U, { hair, hairS, hairL, o, E, R, P, L });
    if (o.horns) { const hn = o.horns; P([[15, 8 + U], [18, 6 + U], [12, -1 + U], [10, 1 + U]], hn); P([[31, 6 + U], [34, 8 + U], [39, 1 + U], [37, -1 + U]], sh(hn, 0.1)); L(13, 3 + U, 16, 6 + U, sh(hn, -0.25), 1); L(36, 3 + U, 33, 6 + U, sh(hn, -0.2), 1); }
    if (o.helmet) { const hm = o.helmet; E(24.5, 17 + U, 12.5, 12, hm); P([[12, 18 + U], [37, 18 + U], [35, 29 + U], [14, 29 + U]], hm); E(18, 20 + U, 5, 8, sh(hm, -0.18));
      R(15, 19 + U, 20, 3, "#120c10"); R(16, 20 + U, 18, 1, o.slit || "#ff8a3d"); L(24.5, 5 + U, 24.5, 13 + U, sh(hm, 0.45), 2); L(28, 8 + U, 33, 12 + U, "#ffffff", 1); R(22, 24 + U, 6, 1, sh(hm, -0.3)); R(23, 25 + U, 1, 3, sh(hm, -0.3)); R(26, 25 + U, 1, 3, sh(hm, -0.3)); }

    // ---- bras avant + arme ----
    x.save(); x.translate(32, 31 + U); x.rotate(-0.1 - atk * 1.35);
    R(-2, 0, 5, 10, o.sleeve || top); if (o.bandage) for (let i = 1; i < 10; i += 3) R(-2, i, 5, 1, sh(o.bandage, -0.2));
    if (o.jacket) R(-2, 0, 5, 10, o.jacket);
    if (o.rolled) { R(-2, 5, 5, 5, skin); R(-2, 5, 5, 1, sh(top, 0.2)); R(-1, 7, 2, 1, sh(skin, -0.3)); } if (o.coat) R(-2, 0, 5, 9, o.coat);
    const hand = o.gloves || skin; E(0.5, 11, 2.4, 2.4, hand);
    if (o.weapon === "blaster") { R(-1, 10, 3, 4, "#2b2d33"); R(0, 12, 3, 9, "#3a3d45"); R(0, 20, 3, 2, "#1c1d22"); R(1, 14, 1, 2, "#5ee6d0"); }
    if (o.weapon === "blade") { R(-0.5, 9, 3, 3, "#3a3d45"); R(0, 12, 2, 14, "#9fe8ff"); R(0.5, 12, 1, 14, "#e9fbff"); }
    if (o.weapon === "stone") { E(0.5, 13, 2.6, 2.3, "#8b8b8b"); R(0, 12, 1, 1, "#c0c0c0"); }
    if (o.weapon === "wrench") { R(0, 10, 2, 11, "#9aa3ad"); R(-1.5, 20, 5, 2, "#9aa3ad"); R(-1.5, 22, 1.5, 2, "#9aa3ad"); R(2, 22, 1.5, 2, "#9aa3ad"); R(1, 11, 1, 8, "#d0d6dd"); }
    if (o.weapon === "baton") { R(0, 10, 1, 13, "#e8e0ff"); x.globalAlpha = 0.6; E(0.5, 23, 2.5, 2.5, "#c08aff"); x.globalAlpha = 1; R(-1, 10, 3, 3, "#2a1a3a"); }
    if (o.weapon === "spear") { R(0, -8, 2, 30, "#c9a05a"); P([[1, -14], [3.5, -8], [-1.5, -8]], "#f4f1ff"); R(-1, -8, 4, 1, "#f5b642"); }
    if (o.weapon === "sword") { R(0, 9, 2, 3, "#5a3a22"); R(-1.5, 12, 5, 1, "#f5b642"); R(0, 13, 2.2, 13, "#dfe6f2"); R(1.2, 13, 1, 13, "#ffffff"); }
    if (o.weapon === "glow") { x.globalAlpha = 0.6; E(0.5, 13, 3.5, 3.5, "#9fffe0"); x.globalAlpha = 1; E(0.5, 13, 1.6, 1.6, "#ffffff"); }
    x.restore();

    // ---- post : seuil alpha + contour ----
    const id = x.getImageData(0, 0, W, H), d = id.data, op = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) { if (d[i * 4 + 3] > 110) { d[i * 4 + 3] = 255; op[i] = 1; } else d[i * 4 + 3] = 0; }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; if (op[k]) continue; if ((i > 0 && op[k - 1]) || (i < W - 1 && op[k + 1]) || (j > 0 && op[k - W]) || (j < H - 1 && op[k + W])) { d[k * 4] = OUT[0]; d[k * 4 + 1] = OUT[1]; d[k * 4 + 2] = OUT[2]; d[k * 4 + 3] = 255; } }
    x.putImageData(id, 0, 0);
    return c;
  }

  // ===== Coiffures =====
  const HAIR = {
    // tignasse en bataille (Kael jeune)
    messy: { front(x, U, h) { const { E, P } = h; E(24.5, 12.5 + U, 13, 8, h.hair);
      P([[11, 13 + U], [13, 21 + U], [16, 15 + U], [19, 19 + U], [21, 14 + U], [24, 18 + U], [27, 14 + U], [30, 19 + U], [32, 14 + U], [35, 20 + U], [38, 13 + U]], h.hair);
      P([[15, 9 + U], [15, 2 + U], [20, 6 + U], [23, 0 + U], [26, 5 + U], [31, 1 + U], [30, 6 + U], [35, 5 + U], [33, 10 + U]], h.hair);
      P([[11, 13 + U], [13, 21 + U], [16, 15 + U], [14, 9 + U]], h.hairS); P([[35, 20 + U], [38, 13 + U], [38, 18 + U]], h.hairS);
      h.L(20, 7 + U, 27, 6 + U, h.hairL, 1); h.L(25, 10 + U, 32, 10 + U, h.hairL, 1); h.L(17, 11 + U, 21, 10 + U, h.hairL, 1); } },
    // bataille + demi-chignon (Kael adulte)
    bun: { back(x, U, h) { h.E(16, 5 + U, 4.5, 4, h.hairS); h.E(16, 4 + U, 3.2, 2.8, h.hair); h.R(15, 3 + U, 2, 1, h.hairL); h.P([[13, 15 + U], [10, 27 + U], [15, 24 + U]], h.hairS); },
      front(x, U, h) { HAIR.messy.front(x, U, h); h.P([[33, 14 + U], [38, 25 + U], [35, 15 + U]], h.hair); h.P([[29, 13 + U], [31, 23 + U], [32, 14 + U]], h.hair); } },
    // carré long droit, pointes rouges (Alesha)
    bob: { back(x, U, h) { h.R(11, 12 + U, 27, 20, h.hairS); h.R(11, 27 + U, 5, 6, h.o.tips); h.R(33, 27 + U, 5, 6, h.o.tips); h.R(11, 31 + U, 5, 2, h.o.tipsS); h.R(33, 31 + U, 5, 2, h.o.tipsS); },
      front(x, U, h) { const { E, P } = h; E(24.5, 12.5 + U, 13, 8, h.hair);
        P([[12, 13 + U], [11, 32 + U], [15, 32 + U], [16, 19 + U], [22, 11 + U]], h.hair); P([[25, 11 + U], [33, 18 + U], [34, 32 + U], [38, 32 + U], [37, 13 + U]], h.hair);
        h.R(11, 27 + U, 4, 5, h.o.tips); h.R(34, 27 + U, 4, 5, h.o.tips); h.R(11, 31 + U, 4, 1, h.o.tipsS); h.R(34, 31 + U, 4, 1, h.o.tipsS);
        h.L(17, 9 + U, 23, 6 + U, h.hairL, 1); h.L(27, 7 + U, 32, 10 + U, h.hairL, 1); h.L(24.5, 6 + U, 24.5, 11 + U, h.hairS, 1); } },
    // chignon lâche + mèches (Mira)
    updo: { back(x, U, h) { h.E(12, 11 + U, 5.5, 5, h.hairS); h.E(11, 10 + U, 3.8, 3.5, h.hair); h.R(10, 8 + U, 3, 1, h.hairL); h.P([[12, 14 + U], [9, 31 + U], [15, 26 + U]], h.hairS); },
      front(x, U, h) { const { E, P } = h; E(24.5, 12 + U, 13.5, 8.5, h.hair);
        P([[12, 13 + U], [12, 27 + U], [15, 22 + U], [17, 15 + U]], h.hair);
        P([[18, 9 + U], [38, 13 + U], [37, 21 + U], [34, 17 + U], [30, 16 + U], [26, 18 + U], [22, 15 + U], [19, 17 + U]], h.hair);
        P([[34, 16 + U], [38, 31 + U], [36, 33 + U], [35, 20 + U]], h.hair); P([[12, 20 + U], [11, 30 + U], [14, 25 + U]], h.hair);
        h.L(20, 8 + U, 31, 9 + U, h.hairL, 1); h.L(23, 12 + U, 35, 14 + U, h.hairL, 1); h.L(36, 21 + U, 37, 29 + U, h.hairL, 1); h.L(16, 10 + U, 19, 8 + U, h.hairL, 1); } },
    // tresse longue (Elya)
    braid: { back(x, U, h) { h.R(13, 14 + U, 4, 18, h.hairS); for (let i = 0; i < 6; i++) h.E(14.5, 31 + U + i * 3, 2.4, 1.8, i % 2 ? h.hairS : h.hair); },
      front(x, U, h) { const { E, P } = h; E(24.5, 12.5 + U, 13, 8, h.hair); P([[12, 13 + U], [13, 24 + U], [16, 16 + U], [24, 13 + U], [33, 16 + U], [36, 24 + U], [37, 13 + U]], h.hair); h.L(18, 9 + U, 30, 8 + U, h.hairL, 1); h.L(24.5, 6 + U, 24.5, 13 + U, h.hairS, 1); h.R(21, 10 + U, 7, 1, "#f5b642"); } },
    // plaqué en arrière, mèche théâtrale (Vekar)
    slick: { back(x, U, h) { h.P([[13, 12 + U], [10, 22 + U], [14, 20 + U]], h.hairS); },
      front(x, U, h) { const { E, P } = h; E(24.5, 12 + U, 12.8, 7.2, h.hair); P([[12, 12 + U], [13, 19 + U], [16, 13 + U], [37, 12 + U]], h.hair); P([[29, 12 + U], [34, 22 + U], [31, 14 + U]], h.hair); h.L(16, 9 + U, 34, 9 + U, h.hairL, 1); h.L(18, 11 + U, 33, 12 + U, h.hairL, 1); } },
    none: { front() {} },
    sleek: { front(x, U, h) { const { E, P } = h; E(24.5, 12 + U, 12.6, 7.4, h.hair); P([[12, 12 + U], [13, 22 + U], [16, 14 + U], [33, 13 + U], [36, 20 + U], [37, 12 + U]], h.hair); h.L(17, 9 + U, 31, 8 + U, "#ffffff", 1); h.R(12, 15 + U, 2, 6, h.o.glow || "#5ee6d0"); } },
    // court soigné avec raie (Tariq)
    short: { front(x, U, h) { const { E, P } = h; E(24.5, 12 + U, 12.8, 7.5, h.hair);
      P([[12, 13 + U], [13, 21 + U], [15, 15 + U], [21, 15 + U], [24, 13 + U], [31, 15 + U], [36, 17 + U], [37, 12 + U]], h.hair);
      P([[22, 6 + U], [33, 5 + U], [37, 10 + U], [27, 9 + U]], h.hair); h.R(12, 13 + U, 3, 7, h.hairS);
      h.L(20, 6 + U, 20, 11 + U, h.hairS, 1); h.L(23, 8 + U, 33, 7 + U, h.hairL, 1); h.L(26, 11 + U, 34, 11 + U, h.hairL, 1); } }
  };

  // ===== Personnages =====
  const BASE = {
    kaelJeune: { skin: "#e8b98e", hair: "#6b4426", hs: "messy", eye: "#4f7f74", top: "#e6dcc6", placket: 1, pants: "#4a3a2c", boots: "#3a2a20", belt: "#3a281a", weapon: "blaster" },
    kael: { skin: "#d9a57c", hair: "#4e3322", hs: "bun", eye: "#4fb0e0", top: "#4a4d55", jacket: "#9a6438", collar: "#22232a", pants: "#2e2a2a", boots: "#2a201a", belt: "#2a1e14", scar: 1, weapon: "blaster", back: "rifle", brows2: 1 },
    mira: { skin: "#f0c6a8", hair: "#c8322a", hs: "updo", eye: "#3fbf3a", top: "#ece3cf", stripes: 1, coat: "#d4c19c", pants: "#e3d8c0", boots: "#6a4428", highBoots: 1, belt: "#5a3a22", holsters: 1, gloves: "#6a4428", mole: 1, earring: 1, lashes: 1, lips: "#c27060", weapon: "stone" },
    alesha: { skin: "#7fae58", hair: "#16141a", hs: "bob", tips: "#c4162e", tipsS: "#8a0f20", eye: "#8a5a3a", top: "#17151a", midriff: 1, scarf: "#c9b597", skirt: "#6a4a32", boots: "#2a2024", belt: "#4a3020", bandage: "#d6c4a8", sleeve: "#d6c4a8", sleeveBack: "#141216", marks: 1, piercings: 1, lashes: 1, lips: "#7a4a3a", weapon: "glow" },
    tariq: { skin: "#3f63b0", hair: "#141820", hs: "messy", scarCheek: 1, rolled: 1, eye: "#e2322a", top: "#4f555e", pockets: 1, pants: "#3a3f47", boots: "#22252b", belt: "#25282e", brow: "#0e1016", weapon: "blade" },
    serek: { skin: "#b85a40", hair: "#2a1a14", hs: "none", eye: "#ff8a3d", helmet: "#2a2830", slit: "#ff6b3d", armor: 1, top: "#26242c", pants: "#1c1a20", boots: "#141218", sleeve: "#26242c", sleeveBack: "#1c1a20", gloves: "#1c1a20", accent: "#ff6b3d", belt: "#3a2a24", weapon: "sword", shield: "#2e2c36", bulky: 1 },
    syntara: { skin: "#f2f5f9", hair: "#e4ebf2", hs: "sleek", eye: "#6fc4ff", glass: 1, top: "#f2f6fa", pants: "#e2e9f0", sleeve: "#f2f6fa", sleeveBack: "#d0d9e2", float: 1, glow: "#5ee6d0", core: "#5ee6d0", panel: 1, lips: "#c9d2dc", weapon: "glow" },
    elya: { skin: "#f0cfb4", hair: "#e9dcb0", hs: "braid", eye: "#4f7fd0", top: "#f4f1ff", armor: 1, accent: "#f5b642", pants: "#d6d2e8", boots: "#c9a05a", highBoots: 1, sleeve: "#f4f1ff", gloves: "#e8e4f6", cape: "#3a5ab0", belt: "#c9a05a", lashes: 1, lips: "#c27a6a", weapon: "spear", shield: "#f4f1ff" },
    vekar: { skin: "#e8d6d0", hair: "#e9e6f2", hs: "slick", eye: "#a45cff", top: "#2a1838", tails: "#1e1028", collar: "#5a2a7a", pants: "#1a1020", boots: "#120a16", sleeve: "#2a1838", gloves: "#f4f1ff", belt: "#5a2a7a", lips: "#8a5a6a", weapon: "baton", scarL: 1 },
    nari: { skin: "#d9a066", hair: "#a8703a", hs: "messy", eye: "#3fbf6a", stripes2: "#f5c542", horns: "#efe6d4", top: "#8a7a4a", pockets: 1, pants: "#6a5c36", boots: "#3a2a20", belt: "#3a2a1a", grease: 1, sleeve: "#8a7a4a", lashes: 1, weapon: "wrench" },
    noctis: { skin: "#1e1a24", hair: "#1e1a24", hs: "none", eye: "#ff4a8a", helmet: "#2a2232", slit: "#ff4a8a", armor: 1, top: "#2a2232", pants: "#1e1a24", boots: "#141018", sleeve: "#2a2232", sleeveBack: "#1e1a24", gloves: "#141018", veins: "#ff4a8a", core: "#9a5cff", weapon: "blade" }
  };
  function spec(k) { const o = Object.assign({}, BASE[k]); const hs = HAIR[o.hs]; o.hairFront = hs.front; o.hairBack = hs.back; return o; }
  // unité → personnage selon les étoiles
  function keyFor(id, s) {
    if (id === 1) return "kael";
    if (id === 79) return s >= 5 ? "kael" : "kaelJeune";
    if (id === 2) return "mira";
    if (id === 14) return "alesha";
    if (id === 12) return "tariq";
    if (id === 6) return "serek";
    if (id === 5) return "syntara";
    if (id === 3) return "elya";
    if (id === 8) return "vekar";
    if (id === 7) return "nari";
    return null;
  }
  function portraitFor(id, s) {
    if (id === 1) return "portraits/kael.jpg";
    if (id === 79) return s >= 5 ? "portraits/kael.jpg" : s >= 3 ? "portraits/kael-jeune.jpg" : null;
    if (id === 2) return "portraits/mira.jpg";
    if (id === 14) return "portraits/alesha.jpg";
    if (id === 12) return "portraits/tariq.jpg";
    return null;
  }
  const cache = {};
  function frames(k) {
    if (cache[k]) return cache[k];
    const o = spec(k);
    const fb = o.float ? 2 : 1;
    return (cache[k] = { idle: [render(o, { bob: 0, pip: 0 }), render(o, { bob: fb, pip: 1 }), render(o, { bob: fb, blink: 1, pip: 0.5 })], atk: render(o, { atk: 1, pip: 1 }) });
  }
  window.CHIBI = { keyFor, portraitFor, frames, render, spec };
})();
