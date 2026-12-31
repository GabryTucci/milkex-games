/* MILKeX — attrezzi per i giochi in pixel art (Muurtal Kombat, Muurvivor).
   - MX_PX.text: scritte con un carattere a pixel 5×7 disegnato qui (niente caratteri scaricati da altri siti);
   - MX_PX.post: porta un'immagine a 16 livelli per colore con la retinatura di Bayer, come le schede delle sale giochi;
   - MX_PX.lut / MX_PX.hard: bordi netti e pochi colori scelti, col contorno scuro di un pixel, come gli sprite veri. */
(() => {
  if (window.MX_PX) return;
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  // colonne da sinistra a destra, il bit più basso è la riga in alto
  const F = {};
  const RAW = "0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0008070300 001C224100 0041221C00 2A1C7F1C2A 08083E0808 0080703000 0808080808 0000606000 2010080402 " +
    "3E5149453E 00427F4000 7249494946 2141494D33 1814127F10 2745454539 3C4A494931 4121110907 3649494936 464949291E 0000140000 0040340000 0008142241 1414141414 0041221408 0201590906 " +
    "3E415D594E 7C1211127C 7F49494936 3E41414122 7F4141413E 7F49494941 7F09090901 3E41415173 7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F021C027F 7F0408107F 3E4141413E " +
    "7F09090906 3E4151215E 7F09192946 2649494932 03017F0103 3F4040403F 1F2040201F 3F4038403F 6314081463 0304780403 6159494D43 007F414141 0204081020 004141417F 0402010204 4040404040 " +
    "0003070800 2054547840 7F28444438 3844444428 384444287F 3854545418 00087E0902 18A4A49C78 7F08040478 00447D4000 2040403D00 7F10284400 00417F4000 7C04780478 7C08040478 3844444438 " +
    "FC18242418 18242418FC 7C08040408 4854545424 04043F4424 3C4040207C 1C2040201C 3C4030403C 4428102844 4C9090907C 4464544C44 0008364100 0000770000 0041360800 0201020402";
  RAW.split(" ").forEach((h, i) => { F[String.fromCharCode(32 + i)] = h.match(/../g).map(x => parseInt(x, 16)); });
  const more = { "·": "0000180000", "×": "0028102800", "²": "0019151200", "³": "0011151F00", "−": "0808080808", "→": "08082A1C08", "←": "081C2A0808", "↑": "04027F0204", "↓": "10207F2010", "°": "0006090906", "∞": "3844384438", "π": "047C047C44", "μ": "FC2020103C", "ψ": "1C207F201C", "γ": "0C30C0300C", "λ": "41221C2040",
    "Δ": "7058465870", "∇": "0E3A623A0E", "∂": "304A494A3C", "Σ": "6355494141", "√": "10204C0202", "ħ": "7F0A040478", "∫": "40807E0102", "φ": "38447E4438", "Ω": "5C6202625C", "★": "1C3E7F3E1C", "♥": "0E1F3E1F0E", "«": "1028102800", "»": "0028102810", "€": "143E555541", "±": "4848 5E4848".replace(" ", ""), "½": "0F10087452", "ω": "3840304038", "Ù": "3C4142403C", "È": "7C55565444", "À": "7815161478" };
  for (const k in more) F[k] = more[k].match(/../g).map(x => parseInt(x, 16));
  // lettere accentate: la lettera e l'accento sopra (minuscole) o attaccato (maiuscole)
  const ACC = { "à": ["a", 1], "è": ["e", 1], "é": ["e", 2], "ì": ["i", 1], "ò": ["o", 1], "ù": ["u", 1], "ö": ["o", 3], "ü": ["u", 3], "ä": ["a", 3], "ê": ["e", 2], "ç": ["c", 0] };
  for (const k in ACC) { const [b, a] = ACC[k], g = F[b].slice(); if (b === "i") { g[1] = 0x44; g[2] = 0x7C; g[3] = 0x40; }
    if (a === 1) { g[1] |= 1; g[2] |= 2; } else if (a === 2) { g[2] |= 2; g[3] |= 1; } else if (a === 3) { g[1] |= 1; g[3] |= 1; } F[k] = g; }
  F["’"] = F["‘"] = F["'"]; F["…"] = [0x40, 0, 0x40, 0, 0x40]; F["–"] = F["—"] = F["-"]; F["“"] = F["”"] = F['"'];
  const glyph = ch => { let g = F[ch]; if (!g) { const b = ch.normalize("NFD")[0]; g = F[b] || F["?"]; } return g; };
  const trim = new Map();   // colonne vuote ai lati: il passo è proporzionale
  const cols = ch => { let r = trim.get(ch); if (r) return r; const g = glyph(ch); if (ch === " ") r = [0, 0, 0]; else { let a = 0, b = 4; while (a < 4 && !g[a]) a++; while (b > a && !g[b]) b--; r = /\d/.test(ch) ? g : g.slice(a, b + 1); } trim.set(ch, r); return r; };
  const width = (s, sc = 1) => { let w = 0; for (const ch of String(s)) w += cols(ch).length + 1; return Math.max(0, w - 1) * sc; };
  // un colore solo, o due (sopra e sotto) come le scritte delle sale giochi; il contorno è di un pixel
  const cache = new Map();
  function sprite(s, col, col2, out) {
    const k = s + "|" + col + "|" + col2 + "|" + out; let c = cache.get(k); if (c) return c;
    const w = width(s), p = out ? 1 : 0; c = mk(Math.max(1, w + p * 2), 9 + p * 2); const x = c.getContext("2d");
    const each = fn => { let ox = p; for (const ch of s) { const g = cols(ch); g.forEach((b, i) => { for (let r = 0; r < 8; r++) if (b >> r & 1) fn(ox + i, p + r); }); ox += g.length + 1; } };
    if (out) { x.fillStyle = out; each((a, b) => x.fillRect(a - 1, b - 1, 3, 3)); }
    each((a, b) => { x.fillStyle = col2 && b - p > 3 ? col2 : col; x.fillRect(a, b, 1, 1); });
    if (cache.size > 500) cache.clear(); cache.set(k, c); return c;
  }
  // o: { s: grandezza di un pixel, c: colore, c2: colore della metà bassa, o: contorno, a: "l" | "c" | "r" }; y è la riga in alto
  function text(ctx, s, x, y, o = {}) {
    s = String(s); const sc = o.s || 1, sp = sprite(s, o.c || "#fff", o.c2 || "", o.o === undefined ? "#140c1e" : o.o || ""), p = o.o === null || o.o === "" ? 0 : 1, w = width(s, sc);
    const px = o.a === "c" ? x - w / 2 : o.a === "r" ? x - w : x;
    const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sp, Math.round(px - p * sc), Math.round(y - p * sc), sp.width * sc, sp.height * sc);
    ctx.imageSmoothingEnabled = sm; return w;
  }
  // testo su più righe, senza spezzare le parole
  function wrap(s, w, sc = 1) { const out = []; let l = ""; for (const p of String(s).split(" ")) { const n = l ? l + " " + p : p; if (width(n, sc) > w && l) { out.push(l); l = p; } else l = n; } if (l) out.push(l); return out; }

  // ---------- 16 livelli per canale con la retinatura 4×4 di Bayer
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], TB = B4.map(b => { const t = new Uint8Array(256), th = (b + .5) / 16; for (let v = 0; v < 256; v++) t[v] = Math.min(15, Math.floor(v / 17 + th)) * 17; return t; });
  function post(ctx, w, h) {
    const im = ctx.getImageData(0, 0, w, h), d = im.data;
    for (let y = 0, i = 0; y < h; y++) { const r = (y & 3) << 2; for (let x = 0; x < w; x++, i += 4) { const t = TB[r | x & 3]; d[i] = t[d[i]]; d[i + 1] = t[d[i + 1]]; d[i + 2] = t[d[i + 2]]; } }
    ctx.putImageData(im, 0, 0);
  }
  // ---------- tavolozza: per ogni colore a 12 bit il più vicino fra quelli scelti
  const rgb = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  function lut(list) {
    const P = [...new Set(list.filter(c => /^#[0-9a-f]{6}/i.test(c)).map(c => c.slice(0, 7).toLowerCase()))].map(rgb), T = new Uint32Array(4096);
    for (let i = 0; i < 4096; i++) { const r = (i >> 8) * 17, g = (i >> 4 & 15) * 17, b = (i & 15) * 17; let best = 0, bd = 1e9;
      for (let j = 0; j < P.length; j++) { const p = P[j], dr = r - p[0], dg = g - p[1], db = b - p[2], d = dr * dr * 3 + dg * dg * 5 + db * db * 2; if (d < bd) { bd = d; best = j; } }
      const p = P[best]; T[i] = 0xff000000 | p[2] << 16 | p[1] << 8 | p[0]; }
    return T;
  }
  // sfondi: retinatura e poi il colore più vicino della tavolozza T (amp: quanto si mescolano due colori vicini)
  const OFF = amp => B4.map(b => Math.round(((b + .5) / 16 - .5) * amp)), OC = {};
  function pal(ctx, w, h, T, amp) {
    const im = ctx.getImageData(0, 0, w, h), d = new Uint32Array(im.data.buffer), O = OC[amp] || (OC[amp] = OFF(amp));
    for (let y = 0, i = 0; y < h; y++) { const r = (y & 3) << 2; for (let x = 0; x < w; x++, i++) { const o = O[r | x & 3], v = d[i]; let R = (v & 255) + o, G = (v >> 8 & 255) + o, B = (v >> 16 & 255) + o;
      R = R < 0 ? 0 : R > 255 ? 255 : R; G = G < 0 ? 0 : G > 255 ? 255 : G; B = B < 0 ? 0 : B > 255 ? 255 : B; d[i] = T[(R & 0xf0) << 4 | G & 0xf0 | B >> 4]; } }
    ctx.putImageData(im, 0, 0);
  }
  // bordi netti: ogni pixel è pieno o vuoto. o: { lut, ink: contorno, flat: tutto di un colore, dither: metà dei pixel; da: la trasparenza diventa retinatura; deep: 16 livelli per colore }
  function hard(ctx, w, h, o) {
    const im = ctx.getImageData(0, 0, w, h), d = new Uint32Array(im.data.buffer), T = o.lut, n = w * h;
    const c32 = s => { const p = rgb(s); return (0xff000000 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0; }, flat = o.flat ? c32(o.flat) : 0;
    if (o.da) { for (let y = 0, i = 0; y < h; y++) { const r = (y & 3) << 2; for (let x = 0; x < w; x++, i++) { const v = d[i]; if (!v) continue; d[i] = v >>> 24 > (B4[r | x & 3] + .5) * 15 ? (o.deep ? ((v & 0xf0f0f0) >>> 4) * 17 | 0xff000000 : v | 0xff000000) : 0; } } ctx.putImageData(im, 0, 0); return; }
    for (let i = 0; i < n; i++) { const v = d[i]; if (v >>> 24 < 118) d[i] = 0; else d[i] = flat || (T ? T[(v & 0xf0) << 4 | v >> 8 & 0xf0 | v >> 20 & 0xf] : v | 0xff000000); }
    if (o.ink) { const ink = c32(o.ink), src = d.slice();
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (src[i]) continue;
        if (x && src[i - 1] || x < w - 1 && src[i + 1] || y && src[i - w] || y < h - 1 && src[i + w]) d[i] = ink; } }
    if (o.dither) for (let y = 0; y < h; y++) for (let x = (y + (o.dither === 2 ? 1 : 0)) & 1; x < w; x += 2) d[y * w + x] = 0;
    ctx.putImageData(im, 0, 0);
  }
  window.MX_PX = { mk, text, width, wrap, cols, post, pal, lut, hard, rgb };
})();
