/* MILKeX — passaggio tra le schermate: la pagina si scompone in pixel a partire dal punto toccato e quella nuova si ricompone da lì.
   La stessa retinatura (Bayer 4×4) dell'avvio e delle casse; il fronte dell'onda è viola e arancione. Se il caricamento dura, cinque
   quadretti corrono al centro. Usato da common.js, dai giochi, da MILKeX Mobile e dal sito delle simulazioni. */
(() => {
  if (window.MX_PIX) return;
  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), R = document.documentElement, S = 12, F = .07;
  const u32 = s => (0xff000000 | parseInt(s.slice(5, 7), 16) << 16 | parseInt(s.slice(3, 5), 16) << 8 | parseInt(s.slice(1, 3), 16)) >>> 0;
  let px = null, py = null;
  addEventListener("pointerdown", e => { px = e.clientX; py = e.clientY; }, { capture: true, passive: true });
  addEventListener("keydown", () => { px = py = null; }, { capture: true, passive: true });
  const off = () => R.classList.contains("noanim") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.MX_PIX = {
    at: () => px == null ? null : [px / innerWidth, py / innerHeight],
    // full: parte già coperta (arrivo su una pagina nuova)
    veil(at, full, cls) {
      const dark = R.dataset.theme === "dark", cv = document.createElement("canvas"); cv.id = "navq"; cv.setAttribute("aria-hidden", "true"); if (cls) cv.className = cls;
      const w = cv.width = Math.ceil(innerWidth / S), h = cv.height = Math.ceil(innerHeight / S), [ax, ay] = at || [.5, .5], ox = ax * w, oy = ay * h;
      cv.style.cssText = `position:fixed;left:0;top:0;width:${w * S}px;height:${h * S}px;z-index:${cls ? 8200 : 6000};pointer-events:none;image-rendering:pixelated;visibility:visible`;
      const ctx = cv.getContext("2d"), im = ctx.createImageData(w, h), C = new Uint32Array(im.data.buffer), TH = new Float32Array(w * h), far = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy)) || 1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) TH[y * w + x] = Math.hypot(x - ox, y - oy) / far * .76 + B[(y & 3) << 2 | x & 3] * .24;
      const bg = u32(dark ? "#100c1b" : "#f6f1e8"), a1 = u32(dark ? "#a184ec" : "#7a4fd0"), a2 = u32(dark ? "#f2914f" : "#db6a2c"), dim = u32(dark ? "#2a2140" : "#e0d6c6");
      let raf = 0, t0 = performance.now(), held = 0;
      const paint = (u, out) => { for (let i = 0; i < C.length; i++) { const d = u - TH[i]; C[i] = out ? d > F ? 0 : d > 0 ? d > F * .45 ? a1 : a2 : bg : d > F ? bg : d > 0 ? d > F * .45 ? a1 : a2 : 0; } ctx.putImageData(im, 0, 0); };
      const run = (ms, out, end) => { cancelAnimationFrame(raf); t0 = performance.now(); const f = t => { const k = Math.min(1, Math.max(0, t - t0) / ms), e = 1 - (1 - k) ** 2; paint(e * (1 + F * 1.1), out); k < 1 ? raf = requestAnimationFrame(f) : end && end(); }; f(t0); };
      const wait = () => { held = performance.now(); const x0 = (w >> 1) - 5, y0 = h >> 1; const f = t => { if (t - held > 320) { const n = Math.floor(t / 110) % 7; for (let i = 0; i < 5; i++) C[y0 * w + x0 + i * 2] = i === n ? a2 : i === n - 1 ? a1 : dim; ctx.putImageData(im, 0, 0); } raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
      const still = off(); if (full) { C.fill(bg); ctx.putImageData(im, 0, 0); if (!still) wait(); } else if (still) paint(2, false); else paint(0, false);
      return { el: cv,
        cover(end) { still ? end && end() : run(210, false, () => { wait(); end && end(); }); },
        open(end) { const fin = () => { cv.remove(); end && end(); }; if (still) return fin(); run(330, true, fin); setTimeout(fin, 900); },
        remove() { cancelAnimationFrame(raf); cv.remove(); } };
    },
    // cambio di schermata nella stessa pagina: copre, cambia, scopre
    // salta: il passaggio lo sta già facendo qualcun altro (lo zoom dalla stanza dei giochi)
    swap(fn, cls, end) { if (this.salta) { fn(); if (end) end(); return; } const v = this.veil(this.at(), false, cls); document.body.append(v.el); let done = false; const go = () => { if (done) return; done = true; fn(); setTimeout(() => v.open(end), 60); }; v.cover(go); setTimeout(go, 700); }
  };
})();
