/* MILKeX Games: l'aspetto comune di tutte le interfacce, in pixel 3D come le mascotte e Muurtal Kombat.
   Pannelli, tasti e righe sono superfici scolpite calcolate qui una volta sola (luce in alto a sinistra, sei toni con la retinatura, spessore sotto, contorno scuro)
   e usate come cornici CSS: non costano niente mentre si gioca. Le regole dei singoli giochi decidono posizioni e misure; colori, superfici e titoli stanno qui.
   MX_GUI3 → { text, tex, orb, puff } */
(() => {
  if (window.MX_GUI3) return;
  const { min, max, round, abs, sqrt, cos, floor, ceil, PI, hypot } = Math, B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5);
  const rgb = h => { if (h.length < 7) h = "#" + [...h.slice(1)].map(c => c + c).join(""); return [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)); }, mix = (a, b, k) => a.map((v, i) => round(v + (b[i] - v) * k)), u32 = c => (0xff000000 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0;
  const ramp = h => { const c = rgb(h); return [mix(c, [16, 8, 38], .62), mix(c, [16, 8, 38], .38), mix(c, [16, 8, 38], .17), c, mix(c, [255, 240, 214], .22), mix(c, [255, 246, 228], .5)].map(u32); }, INK = u32(rgb("#140c1e"));
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  // distanza dal bordo di un rettangolo con gli angoli tondi, e da che parte guarda la superficie
  function edge(x, y, w, h, r) { const ax = abs(x - w / 2) - (w / 2 - r), ay = abs(y - h / 2) - (h / 2 - r), sx = x < w / 2 ? -1 : 1, sy = y < h / 2 ? -1 : 1; if (ax > 0 && ay > 0) { const L = hypot(ax, ay) || 1; return [r - L, ax / L * sx, ay / L * sy]; } return ax > ay ? [r - ax, sx, 0] : [r - ay, 0, sy]; }
  /* superficie scolpita. col: colore; s: lato della cornice (in pixel del disegno); r: raggio; bev: larghezza della parte curva; dep: spessore sotto; press: tasto premuto;
     well: scavata invece che in rilievo; fr + inn: cornice in rilievo larga fr con un piano interno di colore inn; ring: filo colorato (scelta attiva) */
  function plate(o) {
    const { r = 4, bev = 6, well, fr, press } = o, dep = o.dep || 0, S = o.pw, HH = o.ph, c = mk(S, HH), x = c.getContext("2d"), im = x.createImageData(S, HH), d = new Uint32Array(im.data.buffer), C = ramp(o.col), N = o.inn && ramp(o.inn), G = o.ring && ramp(o.ring), K = ramp(o.side || o.col), off = press ? dep - 1 : 0, fh = HH - dep;
    for (let y = 0; y < HH; y++) for (let X = 0; X < S; X++) {
      const i = y * S + X, b = B4[(y & 3) << 2 | X & 3], [e, nx, ny] = edge(X + .5, y + .5 - off, S, fh, r);
      if (e <= 0) { const [q] = edge(X + .5, y + .5 - dep, S, fh, r); if (q > 0 && y > fh / 2) d[i] = q < 1 ? INK : K[max(0, min(5, round(.75 + (X < S / 2 ? .3 : 0) + b)))]; continue; }
      if (e < 1) { d[i] = INK; continue; }
      const up = -nx * .42 - ny * .9; let v;
      if (G && e < 3) { d[i] = G[max(0, min(5, round(3 + up * 1.4 + b)))]; continue; }
      const e0 = G ? e - 2 : e;
      if (fr) {
        if (e0 < fr) { const u = (e0 - 1) / (fr - 1), t = cos(u * PI); v = 2.7 + up * t * 2; d[i] = C[max(0, min(5, round(v + b * .5)))]; continue; }
        if (e0 < fr + 1) { d[i] = INK; continue; } const k = e0 - fr - 1; v = 3 - (k < 3 ? max(0, up) * (3 - k) * .5 : 0); d[i] = N[max(0, min(5, round(v + (k < 3 ? b * .2 : 0))))]; continue;
      }
      const u = min(1, (e0 - 1) / bev), t = cos(u * PI / 2); v = 3 + (well ? -1 : 1) * up * t * (well ? 1.5 : 2.3); if (!well && e0 < 2 && up > .3) v += .8; if (well) v = min(v, 3.4); else if (bev < 4) v = min(v, 4); d[i] = C[max(0, min(5, round(v + (t > .04 ? b * (bev < 4 || well ? .25 : .45) : 0))))];
    }
    x.putImageData(im, 0, 0); return c;
  }
  const tex = o => { const s = o.s || 8; return `url(${plate(Object.assign({ pw: s * 2 + 8, ph: s * 2 + 8 }, o)).toDataURL()}) ${s} fill / ${s * 2}px / 0 repeat`; };
  // un disegno piatto prende rilievo: lontano dal bordo la superficie è più alta. D: larghezza della parte curva
  function puff(c, D = 6) {
    const w = c.width, h = c.height, x = c.getContext("2d", { willReadFrequently: true }), im = x.getImageData(0, 0, w, h), d = im.data, Z = new Float32Array(w * h), on = i => d[i * 4 + 3] > 110;
    for (let i = 0, y = 0; y < h; y++) for (let X = 0; X < w; X++, i++) Z[i] = !on(i) ? 0 : !X || !y ? 1 : min(D, Z[i - 1] + 1, Z[i - w] + 1, Z[i - w - 1] + 1.41);
    for (let i = w * h - 1, y = h - 1; y >= 0; y--) for (let X = w - 1; X >= 0; X--, i--) if (Z[i]) Z[i] = X === w - 1 || y === h - 1 ? 1 : min(Z[i], Z[i + 1] + 1, Z[i + w] + 1, Z[i + w + 1] + 1.41);
    const g = (X, y) => X < 0 || y < 0 || X >= w || y >= h ? 0 : Z[y * w + X];
    for (let i = 0, y = 0; y < h; y++) for (let X = 0; X < w; X++, i++) {
      const q = i * 4; if (!Z[i]) { if (d[q + 3]) d[q + 3] = 0; continue; } const k = 1 - Z[i] / D, nx = (g(X - 1, y) - g(X + 1, y)) / 2, ny = (g(X, y - 1) - g(X, y + 1)) / 2, l = Z[i] >= D ? 0 : (-nx * -.5 + ny * -.9) * -1 * (.35 + k * .65), b = B4[(y & 3) << 2 | X & 3], v = l + (b * .3);
      const m = Z[i] < 1.5 ? 1 : 1; for (let j = 0; j < 3; j++) { const a = d[q + j], t = -v; d[q + j] = max(0, min(255, round((t > 0 ? a + (255 - a) * t * .55 * m : a * (1 + t * .55)) / 17 + b * .8) * 17)); } d[q + 3] = 255;
    }
    x.putImageData(im, 0, 0); return c;
  }

  // ------------------------------------------------------------------ scritte scolpite
  // t: testo · h: altezza sullo schermo · c, c2: colore in alto e in basso · e: colore dello spessore · w: larghezza massima (va a capo) · a: "l" a sinistra
  // nel carattere Geist la ω minuscola è disegnata come Ω: quelle scritte usano il carattere di sistema
  const FONT = (h, t) => `800 ${h}px ${/ω/.test(t) ? "" : '"Geist",'}"Segoe UI",system-ui,"Cambria Math",sans-serif`; let ready = false; const fonts = document.fonts && document.fonts.load ? document.fonts.load(FONT(20), "Mimì 0").then(() => { ready = true; }, () => { ready = true; }) : Promise.resolve(ready = true);
  function text(t, o = {}) {
    const c = mk(1, 1); t = String(t); c.className = "g3x"; c.setAttribute("role", "img"); c.setAttribute("aria-label", t); draw(c, t, o); if (!ready) fonts.then(() => draw(c, t, o)); return c;
  }
  function draw(c, t, o) {
    const D0 = max(1, window.devicePixelRatio || 1), h0 = o.h || 40, z = o.z || max(1, round(D0 * min(2, h0 / 23)) / D0); let H = max(9, round((o.h || 40) / z)); const x = c.getContext("2d", { willReadFrequently: true }), W0 = (o.w || 9999) / z - 4;
    const lines = () => { x.font = FONT(H, t); if ("letterSpacing" in x) x.letterSpacing = "1px"; const L = []; let l = ""; for (const w of t.split(" ")) { const n = l ? l + " " + w : w; if (l && x.measureText(n).width > W0) { L.push(l); l = w; } else l = n; } L.push(l); return L; };
    let L = lines(); while (H > 10 && (max(...L.map(l => x.measureText(l).width)) > W0 || o.one && L.length > 1)) { H--; L = lines(); }
    const D = o.d === undefined ? max(2, round(H * .13)) : o.d, lh = ceil(H * 1.08), W = ceil(max(...L.map(l => x.measureText(l).width))) + 4, h = lh * L.length + D + 3; c.width = W; c.height = h; c.style.width = W * z + "px"; c.style.height = h * z + "px";
    x.font = FONT(H, t); if ("letterSpacing" in x) x.letterSpacing = "1px"; x.textBaseline = "alphabetic"; x.fillStyle = "#fff"; x.textAlign = o.a === "l" ? "left" : "center"; L.forEach((l, i) => x.fillText(l, o.a === "l" ? 2 : W / 2, i * lh + round(H * .9) + 1));
    const im = x.getImageData(0, 0, W, h), d = new Uint32Array(im.data.buffer), n = W * h, on = new Uint8Array(n); for (let i = 0; i < n; i++) on[i] = d[i] >>> 24 > 118 ? 1 : 0;
    const A = ramp(o.c || "#ffd76a"), B = ramp(o.c2 || o.c || "#f0742f"), E = ramp(o.e || "#8a3414"), out = new Uint32Array(n), at = (X, y) => X < 0 || y < 0 || X >= W || y >= h ? 0 : on[y * W + X];
    for (let y = 0; y < h; y++) for (let X = 0; X < W; X++) {
      const i = y * W + X, b = B4[(y & 3) << 2 | X & 3];
      if (on[i]) { const u = (y % lh) / lh, P = (u - .3) * 1.9 + b * .7 > .5 ? B : A, up = !at(X, y - 1) || !at(X - 1, y), dn = !at(X, y + 1) || !at(X + 1, y); out[i] = P[up && !dn ? 5 : dn && !up ? 2 : at(X, y - 2) && at(X - 2, y) ? 3 : 4]; continue; }
      let k = 0; for (let q = 1; q <= D; q++) if (at(X, y - q)) { k = q; break; } if (k) { out[i] = E[k === 1 ? 3 : k < D ? 2 : 1]; continue; }
      let nr = 0; for (let a = -1; a < 2 && !nr; a++) for (let q = -1; q <= D + 1; q++) if (at(X + a, y - q)) { nr = 1; break; } if (nr) out[i] = INK;
    }
    d.set(out); x.putImageData(im, 0, 0);
  }

  // ------------------------------------------------------------------ pulsanti tondi scolpiti (la mappa di Muulecole): piedistallo, anello e cupola
  const ORB = new Map();
  function orb(col, o = {}) {
    const k = col + JSON.stringify(o); let c = ORB.get(k); if (c) return c; const R = o.r || 15, D = o.dep || 5, W = R * 2 + 2, H = R * 2 + D + 2; c = mk(W, H); const x = c.getContext("2d"), im = x.createImageData(W, H), d = new Uint32Array(im.data.buffer), C = ramp(col), A = ramp(o.ring || "#cdb8f2"), S = ramp(o.side || o.ring || "#6a52a8"), sp = o.off;
    for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) {
      const i = y * W + X, b = B4[(y & 3) << 2 | X & 3], dx = X + .5 - W / 2, dy = y + .5 - (R + 1), r = hypot(dx, dy);
      if (r > R) { const q = abs(dx) <= R && dy > 0 && dy - D <= sqrt(max(0, R * R - dx * dx)); if (q) { const e = min(R - abs(dx), D + sqrt(R * R - dx * dx) - dy); d[i] = e < 1 ? INK : S[max(0, min(5, round(1.6 - dx / R * 1.5 + b)))]; } continue; }
      if (r > R - 1) { d[i] = INK; continue; } const nx = dx / r || 0, ny = dy / r || 0, up = -nx * .5 - ny * .85;
      if (r > R - 4) { const u = (R - 1 - r) / 3; d[i] = A[max(0, min(5, round(3 + up * cos(u * PI) * 1.8 + b * .8)))]; continue; }
      const Q = R - 5; if (r > Q) { d[i] = INK; continue; }
      const hx = dx / Q, hy = dy / Q, hz = sqrt(max(0, 1 - hx * hx - hy * hy)); let v = sp ? 2.6 - up * (r / Q) ** 3 * 1.6 : 1.1 + max(0, -hx * .42 - hy * .62 + hz * .66) * 3.7; if (!sp && hypot(hx + .4, hy + .48) < .2) v = 5.4; if (!sp && r > Q - 1.6 && up < -.5) v += 1.3; d[i] = C[max(0, min(5, round(v + b * .9)))];
    }
    x.putImageData(im, 0, 0); ORB.set(k, c); return c;
  }

  // ------------------------------------------------------------------ le regole
  const DK = "--g-tx:#f6f1ff;--g-2:#d0c6ea;--g-mut:#b3a6d0;--g-bt:#fff;--g-gold:#ffd35c;--g-acc:#ff9a4c;--g-vio:#c0a6ff;--g-well:#150e29;--g-line:#4a3a7c;--g-in:#2b2050;--g-pan:#211839;--g-shade:rgba(9,5,20,.72);";
  const LT = "--g-tx:#1d1726;--g-2:#443c52;--g-mut:#625970;--g-bt:#2a1f3d;--g-gold:#9a430f;--g-acc:#b8511a;--g-vio:#6338c4;--g-well:#e6dac6;--g-line:#c9b6ea;--g-in:#f3ead9;--g-pan:#fdf8ee;--g-shade:rgba(42,31,61,.42);";
  const surf = L => { const btn = L ? "#d9caf6" : "#55409a", side = L ? "#9d86d6" : "#2e2160"; return {
    btn: { col: btn, side, dep: 3, bev: 4 }, btp: { col: btn, side, dep: 3, bev: 4, press: 1 }, go: { col: "#ee7a33", side: "#a5450f", dep: 3, bev: 4 }, gop: { col: "#ee7a33", side: "#a5450f", dep: 3, bev: 4, press: 1 }, ok: { col: "#3fae6a", side: "#1f6b3d", dep: 3, bev: 4 }, ko: { col: "#d8344b", side: "#861426", dep: 3, bev: 4 },
    pan: { s: 12, r: 7, fr: 5, col: L ? "#c9b4f0" : "#6a52b4", inn: L ? "#fdf8ee" : "#211839", side: L ? "#8f78c8" : "#35266a", dep: 4 }, box: { s: 8, r: 5, fr: 3, col: L ? "#c9b4f0" : "#5d479f", inn: L ? "#fdf8ee" : "#211839", side: L ? "#8f78c8" : "#2e2160", dep: 2 },
    row: { col: L ? "#f1e6d3" : "#30245a", side: L ? "#b9a488" : "#191033", r: 4, bev: 3, dep: 2 }, on: { col: L ? "#d5c3f7" : "#5f45a8", side: L ? "#9d86d6" : "#2e2160", r: 4, bev: 3, dep: 2, ring: "#ffc24a" }, well: { col: L ? "#e6dac6" : "#1a1232", r: 4, bev: 4, well: 1 }, gold: { col: "#ffc24a", side: "#a8641c", r: 4, bev: 4, dep: 2 } }; };
  const vars = L => Object.entries(surf(L)).map(([k, o]) => `--x-${k}:${tex(o)};`).join("");
  const SANS = 'font-family:"Geist",system-ui,sans-serif;', MONO = 'font-family:"Geist Mono",ui-monospace,monospace;letter-spacing:0;text-transform:none;font-style:normal;';
  const SK = k => `background:none;border:2px solid transparent;border-image:var(--x-${k});border-radius:10px;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none;`, imp = s => s.replace(/;/g, "!important;");
  const BTN = SK("btn") + "color:var(--g-bt);font-weight:600;letter-spacing:0;text-transform:none;font-style:normal;text-shadow:none;transition:none;" + SANS, GO = SK("go") + "color:#240f03;", PAN = SK("pan") + "color:var(--g-tx);" + SANS, BOX = SK("box") + "color:var(--g-tx);", ROW = SK("row") + "color:var(--g-tx);", ON = SK("on") + "color:var(--g-tx);";
  // titoli: finché la scritta scolpita non è pronta (o senza script) si vede questa, con lo stesso spessore
  const TTL = SANS + "font-weight:800;font-style:normal;letter-spacing:-.01em;line-height:1.12;background:none;-webkit-text-fill-color:currentColor;color:#ffc65a;text-shadow:0 1px 0 #c9661f,0 2px 0 #a5450f,0 3px 0 #8a3414,0 0 3px #140c1e;filter:none;";
  const SUB = SANS + "font-style:normal;color:var(--g-mut);", WELL = SK("well") + 'color:var(--g-tx);font-family:"Geist",system-ui,sans-serif;';
  const GOB = ".mxover button:not(.mxcb,.alt,.yes,.no,.mxecor),.mxfl .flover button:not(.gq button,.mxcb,.mxecor),.mxft .ftover button.go:not(.alt),.mxch .chgo,.sid .sd-btn,.mxft .ftname button,.mxwait button,.mxname button,.mxsv .bt.go,.mxkt .bt.go,.mxml .ugo";
  const PLAIN = ".mxhome,.mxsnd,.mxfl .flx,.mxch .pill,.mxft .tb,.mxft .ftover button.ghost,.mxft .ftover button.go.alt,.sid .sd-fold,.sid .sd-help,.mxch .seg button,.mxfl .flover .gq button,body:has(.screen.lab) .cowtool,body:has(.screen.lab) .qdark,.cowhelp .hx,.sid .sd-bm button,.sid .sd-tut .ta button:not(.sd-btn),.mxsv .bt:not(.go),.mxkt .bt:not(.go),.mxsv .ib,.mxkt .ib,.mxml .upill,.mxml .uaid button,.mxquiz .b button.alt";
  const CHB = ".mxgame .mxcb,.sid .mxcb,.mxkt .mxcb,.mxsv .mxcb,.mxml .mxcb,body:has(.screen.lab) .labchest";
  const HEAD = ".mxfl .flover h2,.mxft .ftover h2,.mxch .chcard h2,.mxover h2,.sid .sd-modal h3,#mxchoose h3,.cowhelp h3,.mxquiz h3,.sid .sd-tut h4", R = [
    [":is(.mxgame,.sid,.mxkt,.mxsv,.mxsndpop,#mxchoose,.cowhelp,.labchest,.cowdock,.qdark,.mxwait,#mxhelp,.kx,.kxst)", () => DK + vars(0)], [":root:not([data-theme='dark']) :is(.mxfl,.mxch,.sid,#mxchoose,.cowhelp,body:has(.screen.lab) .labchest,.cowdock,#mxhelp)", () => LT + vars(1)],
    [".mxch", "--c-pan:var(--g-pan);--c-ink:var(--g-tx);--c-2:var(--g-2);--c-mut:var(--g-mut);--c-line:var(--g-line);--c-acc:var(--g-acc);--c-vio:var(--g-vio);"], [".sid", "--paper:var(--g-pan);--paper2:var(--g-in);--ink:var(--g-tx);--mut:var(--g-mut);--line:var(--g-line);--acc:#e8742f;--vio:var(--g-vio);--grad:linear-gradient(#ee7a33,#ee7a33);--sh:none;--glassbg:var(--g-pan);"],
    [".mxfl", "--q-ink:var(--g-tx);--q-mut:var(--g-mut);--q-acc:var(--g-acc);--q-vio:var(--g-vio);--q-glass:var(--g-pan);--q-line:var(--g-line);"], [".mxft", "--f-ink:var(--g-tx);--f-mut:var(--g-mut);--f-acc:var(--g-acc);--f-vio:var(--g-vio);--f-glass:var(--g-pan);--f-line:var(--g-line);"], [".cowhelp", "--milk:var(--g-pan);--panel2:var(--g-in);--line:var(--g-line);--line-2:var(--g-line);--ink:var(--g-tx);--ink-2:var(--g-2);--ink-3:var(--g-mut);"],
    // tasti
    [".mxquiz .b button", BTN], [PLAIN, imp(BTN)], [CHB, imp(BTN) + "--mxcf:none;"], [GOB, imp(BTN) + imp(GO)], [":is(.mxfl .flover,.mxover,.mxgame,.sid,.mxkt,.mxsv,div) .mxquiz .b button.alt", imp(BTN)], [":is(.mxgame,.sid,.mxkt,.mxsv) .mxecor", imp(SK("row")) + "color:var(--g-tx)!important;font-weight:600;"], [".mxquiz .b button.yes", imp(SK("ok")) + "color:#04200f!important;"], [".mxquiz .b button.no", imp(SK("ko")) + "color:#fff!important;"], [".mxft .ftover button.go.alt", "padding-inline:26px;"],
    [":is(" + PLAIN + "," + CHB + "):active:not(:disabled)", "border-image:var(--x-btp)!important;transform:none!important;"], [":is(" + GOB + "):active:not(:disabled)", "border-image:var(--x-gop)!important;transform:none!important;"], ["@hover", ":is(" + PLAIN + "," + CHB + "," + GOB + ",.mxsv .tabs button,.mxkt .tabs button,.mxkt .tg button,.mxkt .kg button,.mxch .hm button,.mxch .bots button,.mxch .abb.ok,.mxch .deck .abb,.mxft .ch,.sid .sd-opts button,#mxchoose button):hover:not(:disabled)", "filter:brightness(1.1);transform:none;"],
    [":is(.mxgame,.sid,.mxsv,.mxkt,.cowhelp,#mxchoose) button:focus-visible", "outline:3px solid var(--g-gold)!important;outline-offset:2px;"],
    [".mxch .seg button.on,.mxfl .flover .gq button.on,.sid .sd-bm button.on,.mxft #ftEco.on", imp(ON)], [".sid .sd-tabs,.sid .sd-bm,.mxfl .flover .gq", "background:none;border:0;border-radius:0;padding:0;gap:6px;"], [".mxfl .flover .gq", "font:500 14px 'Geist',system-ui,sans-serif;letter-spacing:0;text-transform:none;color:var(--g-mut);flex-wrap:wrap;justify-content:center;"], [".mxfl .flover .gq button", "font-size:14px;padding:8px 13px;margin:0;"],
    [".sid .sd-tabs button,.mxsv .tabs button,.mxkt .tabs button", WELL + "color:var(--g-mut);font-weight:600;padding:8px 14px;"], [".sid .sd-tabs button", "font-size:14px;"], [".sid .sd-tabs button.on,.mxsv .tabs button.on,.mxkt .tabs button.on", SK("btn") + "color:var(--g-bt);"], [".sid .sd-tabs button .dot", "border-radius:50%;background:#e8742f;"], [".sid .sd-bm button", "font-size:13px;"],
    [".mxml .uaid button.on", imp(GO)], [".mxml .uaid i,.mxml .ugr", SK("gold") + "color:#2a1504;"], [".mxml .uaid i", "border-width:0;min-width:24px;height:24px;line-height:21px;right:-5px;top:-9px;"], [".mxml .uaid i,.mxml .ugr", "border:1px solid transparent;border-image:var(--x-gold);"],
    // pannelli
    [".mxover>div,.mxfl .flover>div,.mxft .ftover>div,.mxch .chcard,.sid .sd-modal>div,.sid .sd-tut .tb,.sid .sd-fxp,.sid .sd-panel,#mxchoose .mxc,.cowhelp .hc,.mxsv .pan,.mxkt .pan,.mxml .ucd", PAN], [".mxover>div.mxintro", imp(PAN)], [".mxsv .pan,.mxkt .pan,.mxml .ucd", "padding:26px 24px 28px;"], [".sid .sd-panel", "padding:12px 12px 16px;"],
    [".sid .sd-count,.sid .sd-title,.sid .sd-time,.mxfl .pill,.mxch .ck,.mxch .say,.mxch .promo,.mxhud .lives,.mxwait,.mxsndpop,.mxml .ubx,.mxml .mxsndpop", imp(BOX)], [".sid.fx1 .glass,.sid.fx0 .glass", "background:none!important;"], [".sid .pane,.sid .sd-modal>div,.sid .sd-tut .tb", "background-image:none;"],
    [".sid .sd-modal,#mxchoose,.cowhelp,.mxch .cho.dim,.mxsv .svo,.mxkt .kto,.mxml .uov", "background:var(--g-shade);backdrop-filter:none;-webkit-backdrop-filter:none;"], [".mxdim", "backdrop-filter:none;-webkit-backdrop-filter:none;"], [".sid .sd-tut .hole", "border-radius:12px;outline:3px solid #e8742f;transition:none;"],
    [".mxhud", 'background:none;border:0 solid transparent;border-bottom-width:2px;border-image:var(--x-pan);border-image-outset:20px 20px 10px;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none;font:500 14px "Geist Mono",ui-monospace,monospace!important;color:var(--g-mut)!important;'], [".mxhud b,.mxhud .hc .sc b", "font:700 20px 'Geist Mono',ui-monospace,monospace;color:var(--g-gold);"], [".mxhud .hc .sc", "font-size:14px;"],
    // righe, carte, elenchi
    [".mxch .hm button,.mxch .bots button,.mxch .abb,.mxch .deck .abb,.mxch .lob li,.mxft .ch,.mxft .ftll li,.sid .sd-row,.sid .sd-enc details,.sid .sd-stats div,.sid .sd-nobel,.sid .sd-opts button,.sid .sd-why,.mxfl .flover .leg,#mxchoose button:not(.no),.cowhelp .hr,.mxch .rl,.mxch.wide .mvs,.mxsv .it,.mxsv .lob li,.mxkt .lob li,.mxkt .tg button,.mxkt .kg button,.mxml .ugs span,.mxml .urule", ROW], [".mxch .rl", "margin-top:8px;padding:14px;"],
    [".mxch .bots button.on,.mxch .abb.on,.mxch .deck .abb.on,.mxft .ch.sel,.mxch .pl.turn .av,.mxsv .it.me,.mxkt .lob li.me,.mxkt .tg button.on,.mxkt .kg button.on", ON], [".sid .sd-row.next", "border-image:none;background:transparent;border:2px dashed var(--g-line);"],
    [".sid .sd-opts button.ok", "border-image:var(--x-ok);color:#04200f;"], [".sid .sd-opts button.ko", "border-image:var(--x-ko);color:#fff;"], [".mxch .pl .av,.sid .sd-row .ic,.sid .sd-enc summary i,.sid .sd-modal .big,.cowhelp .hi,.mxch .pcs div", "border-radius:8px;"], [".mxsv .it canvas", "background:var(--g-well);border-radius:7px;"],
    [".sid .sd-row .ic,.sid .sd-enc summary i,.sid .sd-modal .big", SK("btn") + "color:var(--g-bt);"], [".sid .sd-row:disabled .ic", "border-image:var(--x-well);color:var(--g-mut);"],
    [".sid .sd-node .o", SK("row") + "color:var(--g-tx);transition:none;"], [".sid .sd-node.done .o", "border-image:var(--x-btn);color:var(--g-bt);"], [".sid .sd-node.ready .o", "border-image:var(--x-go);color:#240f03;"], [".sid .sd-node.lock .o", "border:2px solid transparent;border-image:var(--x-well);"],
    [".sid .sd-node.open .o::after", "border-radius:3px;inset:auto 2px -10px 2px;height:6px;background:linear-gradient(90deg,#e8742f var(--p,0%),#140c1e 0);mask:none;-webkit-mask:none;"], [".sid .sd-node b,.sid .sd-node small", "position:relative;top:4px;"], [".sid .sd-row .pr", "height:5px;opacity:1;background:#e8742f;"], [".sid .sd-row .c", MONO + "color:var(--g-gold);font-size:13px;"], [".sid .sd-row .c.no", "color:var(--g-mut);"], [".sid .sd-boost,.sid .sd-modal .eff", imp(SK("go")) + "color:#240f03!important;"],
    [".mxfl .tun i,.mxquiz .tm,.mxml .ubar,.mxkt .st i", "height:12px;border-radius:6px;background-color:#140c1e;border:0;box-shadow:inset 0 2px 0 #000,0 1px 0 var(--g-line);overflow:hidden;"], [".mxfl .tun i b,.mxquiz .tm i,.mxml .ubar i", "background:linear-gradient(#ffc08a 0 3px,#ee7a33 3px 8px,#b0501a 8px);border-radius:0;"], [".mxkt .st i", "background-image:linear-gradient(#ffc08a 0 3px,#ee7a33 3px 8px,#b0501a 8px);"], [".mxml .ubar u", "top:0;height:12px;"],
    [".mxft .ftask", imp(ON)], [".mxft .mv .kk i,.mxft .mv .kk i.ic,.mxft .mv kbd", SK("well") + "color:var(--g-tx);"],
    [".mxft .ftsel.scroll .ftact", "background:none;border:2px solid transparent;border-image:var(--x-pan);"], [".mxft .ftsel.wide.scroll .ftact", "background:none;border:0;border-image:none;"], [".mxname input,.mxsv input,.mxkt input,.mxml .mxname input", imp(WELL) + "padding:12px 14px!important;"], [".mxname input:focus", "outline:2px solid #e8742f;"],
    [".mxsndpop button", "background:none!important;border:0!important;border-image:none!important;box-shadow:none;color:var(--g-tx)!important;"], [".sid .sd-time .e.done i", "background:var(--g-vio);border-color:var(--g-vio);"], [".sid .sd-time .e.now i", "background:#e8742f;"],
    // casse e collezione
    [".kx .kxt", "border-bottom:0;box-shadow:0 2px 0 #140c1e,0 5px 0 #8f78d6,0 8px 0 #54409a,0 10px 0 #140c1e;position:relative;z-index:1;padding-bottom:12px;"], [".kx .kxb,.kx .kxit button,.kxst .en button", BTN], [".kx .kxgo,.kxst .en button.a", BTN + GO + "padding:9px 14px;"], [".kx .kxgo.no,.kx .kxgo.no:active", "border-image:var(--x-well);color:var(--g-mut);"], [".kx :is(.kxb,.kxit button):active,.kxst .en button:active", "border-image:var(--x-btp);transform:none;box-shadow:none;"], [".kx .kxgo:not(.no):active,.kxst .en button.a:active", "border-image:var(--x-gop);"],
    [".kx .kxw,.kx .kxw *,.kx .kxh3 *", "font-style:normal;"], [".kx .kxw", BOX], [".kx .kxn button", WELL + "color:var(--g-mut);font-weight:600;"], [".kx .kxn button.on", SK("btn") + "color:var(--g-bt);"], [".kx .kxc,.kx .kxf", PAN + "padding:12px 12px 16px;"], [".kx .kxc:hover", "box-shadow:none;filter:brightness(1.08);"], [".kx .kxv", "border:2px solid #140c1e!important;border-radius:6px;box-shadow:0 0 0 2px var(--b,#54409a);"], [".kx .kxc h3", "margin-inline:0;"], [".kx .kxc p,.kx .kxm,.kx .kxo,.kx .kxc .kxgo", "margin-left:2px;margin-right:2px;"], [".kx .kxf>div", "padding:4px 0;"], [".kx .kxm", "height:10px;border-radius:5px;overflow:hidden;box-shadow:0 0 0 2px #140c1e;"],
    [".kx .kxit", ROW + "padding:14px;"], [".kx .kxit.on", ON + "padding:14px;"], [".kx .kxit canvas[data-i],.kx .kxit .kxq", "border-radius:6px;box-shadow:0 0 0 2px #140c1e,0 0 0 4px var(--r);"], [".kx .kxit.on button", SK("gold") + "color:#2a1504;"],
    [".kxst .cd", SK("pan") + "color:var(--g-tx);padding:26px 22px 28px;filter:drop-shadow(0 0 18px var(--r));"], [".kxst .cd>canvas:first-child", "border-radius:6px;"], [".kxst .cd .nw", WELL + "color:var(--g-gold);"],
    // Muu-Chess: scacchiera di caselle intagliate, con la cornice in rilievo
    [".mxch .bd", "margin-block:6px 11px;border-radius:3px;background:linear-gradient(#fff5,#fff0 7%,#0000 93%,#2a103a55) 0 0/12.5% 12.5%,linear-gradient(90deg,#fff4,#fff0 6%,#0000 94%,#2a103a44) 0 0/12.5% 12.5%,conic-gradient(var(--sqD) 25%,var(--sqL) 0 50%,var(--sqD) 0 75%,var(--sqL) 0) 0 0/25% 25%;box-shadow:0 0 0 2px #140c1e,0 0 0 3px var(--fr1),0 0 0 6px var(--fr2),0 0 0 7px #140c1e,0 5px 0 7px var(--fr3),0 7px 0 7px #140c1e;"], [".mxch", "--fr1:#b7a0ee;--fr2:#7a62c4;--fr3:#3d2d78;"], [".mxch .pc image,.mxch svg image", "image-rendering:pixelated;"], [".mxch .pc.drag svg", "filter:drop-shadow(0 6px 0 rgba(20,10,40,.35));"],
    // Muulecole
    [".mxml .umap::before", "background:none;border:2px solid transparent;border-image:var(--x-pan);border-image-outset:20px 20px 0;box-shadow:none;"], [".mxml .uwh", SK("pan") + "padding:20px 26px 24px;"], [".mxml .ubd", "border:0;box-shadow:none;background:none;border-radius:0;"],
    // titoli e testi
    [HEAD, TTL + "animation:g3t .01s;"], [".mxover h2.goth", "font-family:'Geist',system-ui,sans-serif!important;color:#ff8a7a;text-shadow:0 1px 0 #b3182e,0 2px 0 #8c1226,0 3px 0 #5c0a18,0 0 3px #140c1e;animation:g3t .01s;"], [HEAD.split(",").map(s => s + " em").join(","), "font-style:normal;background:none;color:inherit;-webkit-text-fill-color:inherit;"], [HEAD.split(",").map(s => s + ".g3h").join(","), "text-shadow:none;line-height:0;padding:0;"], [HEAD.split(",").map(s => s + ".g3h::after," + s + ".g3h::before").join(","), "display:none;"],
    [".mxfl .flover h2,.mxft .ftover h2,.mxch .chcard h2,#mxchoose h3", "font-size:44px;"], [".mxover h2.goth", "font-size:52px!important;"], [".mxover h2:not(.goth),.sid .sd-modal h3,.mxquiz h3,.mxfl .mxquiz h3,.cowhelp h3,.mxft .ftsel.wide>h2", "font-size:32px;"], [".sid .sd-tut h4,.mxft .ftsel.wide.lean>h2", "font-size:26px;"],
    [".mxch .chud h1,.sid .sd-title", SANS + "font-weight:800;font-style:normal;letter-spacing:-.01em;font-size:20px;color:var(--g-tx);"], [".mxch .chud h1 i,.sid .sd-title i", "font-style:normal;color:var(--g-acc);-webkit-text-fill-color:currentColor;"],
    [".mxch .chcard h3,.sid .sd-era-h,.mxch .hm b,.sid .sd-nobel b,.mxft .ch b,#mxchoose button b,#mxchoose button b.gth,.cowhelp .ht b,.mxft .mv b", SANS + "font-weight:600;font-style:normal;font-size:16px;color:var(--g-tx);"], [".mxft .ch b", "font-size:14px;"], [".mxft .ftsel.lean .ch b", "font-size:12.5px;"], [".mxfl .flover>div,.mxft .ftover>div", SANS],
    [".mxfl .flover .kick,.mxft .ftover .kick,.sid .sd-modal .k,.sid .sd-tut .k,.sid .sd-fxp .k,#mxchoose .k,.cowhelp .hkick,.mxquiz .k,.mxintro .clock,.mxft .mv h4", MONO + "font-size:13px;color:var(--g-vio);"], [".mxintro .clock", "color:#ff9a9a;"],
    [".mxfl .flover .sub,.mxft .ftover .sub,.mxintro .sub,.cowhelp .hs,.mxch .msg,.mxch .say,#mxchoose button span,.mxch .rl em,.mxname label", SUB], [".mxfl .flover .sub,.mxft .ftover .sub,.mxintro .sub", "font-size:16px;margin:8px 0 12px;"], [".mxft .ftsel.wide>.sub", "font-size:14px;margin:2px 0 8px;"], [".mxch .msg", "font-size:15px;"], [".mxch .msg b", "font-weight:600;"],
    [".mxover p,.mxover small,.mxover ol,.mxover button,.mxintro .legend,.mxintro .legend .li span,.mxintro .legend .lt,.mxquiz .q,.mxquiz .r", 'font-family:"Geist",system-ui,sans-serif!important;font-style:normal!important;letter-spacing:0;'], [".mxover p", "font-size:15px!important;color:var(--g-2)!important;text-wrap:pretty;"], [".mxover button", "font-size:16px!important;font-weight:600!important;"],
    [".mxintro .legend .lt", "font-size:15px;font-weight:600;color:var(--g-tx);"], [".mxintro .legend .li span", "font-size:13px;color:var(--g-mut);"], [".mxintro .legend .li b", "font-weight:600;"], [".mxquiz .q", "font-size:17px;line-height:1.45;color:var(--g-tx)!important;"], [".mxquiz .r", "color:var(--g-2)!important;font-size:15px;line-height:1.45;"],
    [".mxfl .pill", MONO + "font-size:13px;align-items:center;"], [".mxfl .pill b,.mxfl .flover .big,.mxft .ftover .big,.sid .sd-count b,.sid .sd-stats b,.sid .sd-row .n,.mxch .elo", MONO + "font-weight:700;color:var(--g-gold);"], [".mxfl .pill b", "font-size:18px;"], [".sid .sd-row .n", "font-size:20px;"], [".sid .sd-count b", "font-size:28px;"], [".sid .sd-count b small", "font-style:normal;"], [".mxfl .flover .big,.mxft .ftover .big", "font-size:44px;"],
    [".mxft .tb", "font-size:14px;padding:8px 14px;"], [".mxover .mxu,.mxfl .mxu,.mxch .mxu", "color:var(--g-acc);"], [".mxcd b", TTL + "font-size:min(32vw,176px);text-shadow:0 4px 0 #c9661f,0 8px 0 #a5450f,0 12px 0 #8a3414,0 0 12px #140c1e;"],
    [".cowhelp .hhead", "background:none;border-bottom:2px solid var(--g-line);"], [".cowhelp .hc", "padding:10px 10px 22px;"], ["body:has(.screen.lab) #mxhelp", BTN], [".g3s", SANS + "display:block;font-weight:600;line-height:1.3;"], [".g3x", "display:block;image-rendering:pixelated;margin:0 auto;max-width:100%;position:static!important;inset:auto!important;"]];
  const split = s => { const o = []; let d = 0, k = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === "(" || c === "[") d++; else if (c === ")" || c === "]") d--; else if (c === "," && !d) { o.push(s.slice(k, i)); k = i + 1; } } o.push(s.slice(k)); return o; };
  const pre = s => split(s).map(x => x.startsWith(":root") ? x.replace(":root", ":root:not(#_)") : x === "html" ? x : ":root:not(#_) " + x).join(","), val = v => typeof v === "function" ? v() : v;
  const build = () => "@keyframes g3t{from{outline-color:transparent}to{outline-color:transparent}}\n" + R.map(r => r[0] === "@hover" ? `@media (hover:hover){${pre(r[1])}{${r[2]}}}` : `${pre(r[0])}{${val(r[1])}}`).join("\n")
    + `\n@media (max-width:699px){${pre(".mxover h2.goth")}{font-size:clamp(34px,12vw,48px)!important}${pre(".mxfl .flover h2,.mxft .ftover h2,.mxch .chcard h2,#mxchoose h3")}{font-size:38px}${pre(".sid .sd-modal h3,.mxquiz h3,.cowhelp h3")}{font-size:27px}${pre(".mxch .chud h1,.sid .sd-title")}{font-size:16px}${pre(".mxhud b,.mxhud .hc .sc b")}{font-size:17px}${pre(".mxfl .pill")}{font-size:12px;gap:6px}${pre(".mxfl .pill b")}{font-size:15px}${pre(".sid .sd-count b")}{font-size:22px}${pre(".mxsv .pan,.mxkt .pan,.mxml .ucd")}{padding:22px 18px 26px}${pre(".mxft .ftsel .ch b,.mxch .bots b")}{font-size:11.5px;font-weight:600;letter-spacing:-.03em}}\n@media (max-height:500px){${pre(".mxft .ftover h2,.mxfl .flover h2,.mxover h2.goth")}{font-size:26px!important}}`;
  // quando un titolo compare sullo schermo diventa una scritta scolpita (l'animazione vuota serve solo a saperlo)
  document.addEventListener("animationstart", e => {
    if (e.animationName !== "g3t") return; const h = e.target; if (h.querySelector("canvas,svg,img,.katex,input")) return; const t = (h.innerText || h.textContent).replace(/\s+/g, " ").trim(); if (!t) return; const cs = getComputedStyle(h), red = h.classList.contains("goth"), al = cs.textAlign;
    const c = text(t, { h: parseFloat(cs.fontSize) * 1.02, w: max(120, h.clientWidth || h.parentElement.clientWidth - 40), a: al === "center" ? "c" : "l", ...(red ? { c: "#ffb09a", c2: "#e0304a", e: "#5c0a18" } : {}) }); if (al !== "center") c.style.margin = "0"; h.replaceChildren(c); h.classList.add("g3h");
  });
  const go = () => { const s = document.createElement("style"); s.id = "mxgui"; s.textContent = build(); document.head.append(s); };
  // titoli dei giochi: i nomi scritti tutti in maiuscolo tornano leggibili; le righe piccole restano testo normale
  const NAMES = { "MUMÙ KART": "Mumù Kart", "COPPA MUUBEL": "Coppa Muubel" }, nice = s => { s = String(s); if (s !== s.toUpperCase() || s.length < 3) return s; if (NAMES[s]) return NAMES[s]; const m = /^(STANZA DI )(.+)$/.exec(s); return m ? "Stanza di " + m[2] : s[0] + s.slice(1).toLowerCase(); };
  const small = (t, px, c, a) => { const e = document.createElement("span"); e.className = "g3s"; e.textContent = t; e.style.cssText = `font-size:${px}px;${c ? "color:" + c + ";" : ""}${a === "l" ? "text-align:left;" : ""}`; return e; };
  const title = (s, sc = 4, c) => { if (c) { const e = small(s, 16, "#cdbff0"); e.style.margin = "0 0 10px"; return e; } const e = text(nice(s), { h: max(32, sc * 10.5), w: min(innerWidth, 480) - 84 }); e.style.margin = "0 auto 12px"; return e; };
  /* scritte dentro le partite (Muurvivor, Mumù Kart): una tela sottile sopra il gioco, con i pixel più fini, che si ridisegna solo quando cambia qualcosa.
     tx(c, s, x, y, o) ha le stesse coordinate e opzioni di MX_PX.text; flush() a fine fotogramma */
  function hud(cv) {
    const top = mk(1, 1), x = top.getContext("2d"), H = new Map(); top.setAttribute("aria-hidden", "true"); top.style.cssText = "position:absolute;left:0;top:0;pointer-events:none;z-index:1;image-rendering:auto"; cv.after(top); let L = [], key = "", R = [], Z = 1, W = 0, V = 0;
    const spr = (s, o) => { const sc = o.s || 1, k = s + "|" + sc + "|" + o.c + "|" + (o.c2 || "") + Z + ready; let c = H.get(k); if (c) return c; const q = max(1, round(Z / (sc > 1 ? 2 : 2.6))); c = mk(1, 1); draw(c, s, { h: 10.4 * sc * Z, z: q, d: sc > 1 ? max(2, round(sc * 1.1)) : 1, c: o.c || "#ffffff", c2: o.c2 || o.c || "#ffffff", e: sc > 1 ? "#4a2a5c" : "#140c1e" }); c.z = q; if (H.size > 220) H.clear(); H.set(k, c); return c; };
    return {
      tx(c, s, X, Y, o = {}) { s = String(s); if (!s) return; const m = c.getTransform(); L.push([s, round((X + m.e) * Z), round((Y + m.f) * Z), o, round(c.globalAlpha * 20) / 20]); },
      flush() {
        const z = cv.width ? round(cv.clientWidth * min(3, window.devicePixelRatio || 1) / cv.width) || 1 : 1; if (z !== Z || W !== cv.width || V !== cv.height) { Z = z; W = cv.width; V = cv.height; top.width = W * Z; top.height = V * Z; top.style.width = cv.style.width; top.style.height = cv.style.height; key = ""; R = []; L = []; return; }
        const k = L.map(l => l[0] + l[1] + "," + l[2] + (l[3].c || "") + l[4]).join("|") + ready; if (k === key) { L = []; return; } key = k; for (const r of R) x.clearRect(...r); R = []; x.imageSmoothingEnabled = false;
        for (const [s, X, Y, o, a] of L) { const c = spr(s, o), w = c.width * c.z, h = c.height * c.z, px = round(o.a === "c" ? X - w / 2 : o.a === "r" ? X - w + c.z * 2 : X - c.z * 2), py = round(Y - (10.4 * (o.s || 1) * Z * .19) - c.z); x.globalAlpha = a; x.drawImage(c, px, py, w, h); R.push([px - 1, py - 1, w + 2, h + 2]); } x.globalAlpha = 1; L = [];
      } };
  }
  window.MX_GUI3 = { hud, text, tex, plate, orb, ramp, puff, title, small, nice }; go();
})();
