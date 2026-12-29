'use strict';
// El fondo de bloques, la linea de luz y la tele: las mismas cuentas que el plugin (src/DesignSystem/Blocks.h y Tv.h).
// Los bloques se colocan segun donde caen el texto, la tele y los mandos, asi que valen para cualquier pantalla
const Escena = (() => {
  const $ = s => document.querySelector(s), cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const K = [13, 15, 16], B = [126, 193, 224], P = [235, 234, 231], D = [28, 45, 54], mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  const stage = $('.stage'), bg = $('#bloques'), glow = $('#luzLinea'), line = $('#trazo'), tv = $('#tv'), scr = $('#cristal');
  const G = 1 << 17, grain = new Float32Array(G), film = new Float32Array(3072); { let s = 7; const rn = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0, (s >>> 8) / 16777216); for (let i = 0; i < G; i++) grain[i] = rn() + rn() - 1;
    const R = [[10, 12, 14], [24, 41, 51], [66, 105, 126], [126, 170, 192], [198, 220, 230], [248, 250, 251]]; for (let i = 0; i < 1024; i++) { const x = i / 1023 * 5, j = Math.min(4, x | 0); film.set(mix(R[j], R[j + 1], x - j), i * 3); } }
  let L = null, li, bl, ys, amt = .7, onda = null, level = 0;

  // ---------------------------------------------------------------- sitio de cada cosa
  function measure() {
    const o = stage.getBoundingClientRect(), r = q => { const b = $(q).getBoundingClientRect(); return { x: b.left - o.left, y: b.top - o.top, w: b.width, h: b.height, r: b.right - o.left, b: b.bottom - o.top }; };
    const t = r('#tv'), deck = r('.deck'), song = r('#song .name'), sound = r('.sound'), lang = r('.lang'), k = t.w / 262.5, W = Math.round(stage.clientWidth), H = Math.round(stage.clientHeight), small = W <= 900;
    return { W, H, t, deck, song, sound, lang, k, small, blue: small ? t.y + 118 * k : deck.y, mid: t.x + t.w / 2, corner: lang.x - (small ? 20 : 40), cornerB: small ? lang.b + 20 : t.y + 73 * k };
  }
  function block(X, Y, g) {
    const { t, deck, song, sound, k, small, blue, mid, corner, cornerB } = L; let c = K, a = .05;
    if (X >= corner && Y < cornerB) { c = P; a = .14; }
    if (Y >= blue && Y < deck.b) { if (small) { c = B; a = .11; } else if (X < mid + 60) { const f = Math.max(t.x - 100 * k, sound.r), v = cl(ss(f, t.x + 24 * k, X + Math.min(0, Y - deck.b) * .2) + g * .17 * ss(f - 10, f + 60, X)); c = mix(B, D, v); a = .11 + .07 * v; } }
    if (!small && X >= mid) {
      const y1 = t.y + 76 * k, y2 = t.y + 171 * k; if (Y >= y1 && Y < y2 && !(X >= corner && Y < cornerB)) { const v = cl(ss(t.r - 90, t.r + 100, X) + .05 + g * .3 * (1 - ss(t.r, t.r + 130, X))); c = mix(c, P, v); a = .12; }
      if (Y >= y2 && Y < deck.b - 22) { const v = cl(ss(t.r + 130, t.r - 150, X) + g * .17 * ss(t.r + 190, t.r + 60, X)); c = mix(B, D, v); a = .11 + .07 * v; } }
    if (!small && Y >= deck.b && X < song.r + 190) { const e = song.r + 20, v = cl(ss(e - 20, e + 130, X) + g * .34 * ss(e - 40, e + 10, X) * ss(e + 170, e + 90, X)); c = mix(P, K, v); a = .13; }
    block.a = a; return c;
  }
  function backdrop() {
    const { W, H } = L, z = Math.min(1, Math.sqrt(1.7e6 / (W * H))), w = Math.round(W * z), h = Math.round(H * z), N = w * h, n = new Float32Array(N); let s = 5; const rn = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0, (s >>> 8) / 16777216); for (let i = 0; i < N; i++) n[i] = rn() - .5;
    const box = r => { const t = new Float32Array(N), o = new Float32Array(N), k = 1 / (2 * r + 1); for (let y = 0; y < h; y++) { const q = y * w; let c = 0; for (let x = -r; x <= r; x++) c += n[q + (x + w) % w]; for (let x = 0; x < w; x++) { t[q + x] = c * k; c += n[q + (x + r + 1) % w] - n[q + (x - r + w) % w]; } } const c = new Float32Array(w); for (let y = -r; y <= r; y++) { const q = (y + h) % h * w; for (let x = 0; x < w; x++) c[x] += t[q + x]; } for (let y = 0; y < h; y++) { const q = y * w, a = (y + r + 1) % h * w, b = (y - r + h) % h * w; for (let x = 0; x < w; x++) { o[q + x] = c[x] * k; c[x] += t[a + x] - t[b + x]; } } return o; };
    const a = box(1), b = box(2); bg.width = w; bg.height = h; const c2 = bg.getContext('2d'), im = c2.createImageData(w, h), d = im.data;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const g = (a[i] - b[i]) * 5.2 + n[i] * .35, c = block(x / z, y / z, g), k = g * block.a * 158, j = i * 4; d[j] = c[0] + k; d[j + 1] = c[1] + k; d[j + 2] = c[2] + k; d[j + 3] = 255; }
    c2.putImageData(im, 0, 0); for (let i = N / 1000 | 0; i--;) { const v = rn() < .75 ? 225 : 20; c2.fillStyle = `rgba(${v},${v},${v},${.25 + .6 * rn()})`; c2.fillRect(rn() * w | 0, rn() * h | 0, 1, 1); }
  }

  // ---------------------------------------------------------------- la linea: entra por la izquierda, pasa por detras de la tele y sube
  const PT = [[-90, 200], [0, 226], [106, 264], [214, 274], [310, 258], [380, 240], [450, 244], [520, 250], [610, 250], [700, 250], [765, 238], [840, 186], [925, 130], [1010, 118], [1095, 146], [1180, 164], [1270, 166]];
  const path = x => { let i = 1; while (i < 14 && x > PT[i + 1][0]) i++; const a = PT[i - 1][1], b = PT[i][1], c = PT[i + 1][1], d = PT[i + 2][1], t = (x - PT[i][0]) / (PT[i + 1][0] - PT[i][0]); return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); };
  function route() {
    // a la izquierda va mas tendida, por encima de los mandos
    const { W, t, k, deck, small } = L; ys = new Float32Array(W + 8);
    for (let i = 0; i < W + 8; i++) { const X = i - 4, u = X < t.x && !small ? 488.4 * X / t.x : X > t.r ? 750.9 + (X - t.r) * Math.min(429 / Math.max(1, W - t.r), 1.25 / k) : 488.4 + (X - t.x) / k, y = path(u); ys[i] = t.y + ((small ? 250 + (y - 250) * .5 : 204 + (y - 204) * (1 - .52 * ss(t.x, t.x * .7, X))) - 91) * k + (small ? 0 : (deck.y - (t.y + 113 * k)) * ss(t.r, t.x * .7, X)); }
    let lo = 1e9, hi = 0; for (const y of ys) { lo = Math.min(lo, y); hi = Math.max(hi, y); } L.top = Math.max(0, Math.round(lo - 130)); L.band = Math.round(hi + 90) - L.top; glow.width = W; glow.height = L.band; glow.style.cssText = `top:${L.top}px;height:${L.band}px`;
    li = new Float32Array(W * L.band); bl = new Float32Array(li.length); for (let y = 0, i = 0; y < L.band; y++) for (let x = 0; x < W; x++, i++) { const c = block(x + .5, y + L.top + .5, 0), v = ss(.22, .52, (c[0] + 2 * c[1] + c[2]) / 1020); li[i] = v; bl[i] = ss(20, 60, c[2] - c[0]) * v; }
    line.parentNode.setAttribute('viewBox', `0 0 ${W} ${L.H}`); let s = ''; for (let x = -4; x < W + 4; x += 4) s += (s ? 'L' : 'M') + x + ' ' + ys[x + 4].toFixed(1); line.setAttribute('d', s); L.im = null;
  }
  function light(frame) {
    const { W, band: H, top } = L, on = amt ** .8, e = level, lit = on * (.82 + .3 * e), hw = 7 + 7 * on, wide = 42 * (1 + .6 * e), g = glow.getContext('2d'), im = L.im ??= g.createImageData(W, H), d = im.data; d.fill(0);
    const u = Math.min(1, on * 1.5); line.style.stroke = `rgb(${78 + 177 * u | 0},${122 + 133 * u | 0},${150 + 105 * u | 0})`; line.style.strokeOpacity = .45 + .55 * Math.min(1, on * 1.6); line.style.strokeWidth = 1.4 + .8 * on;
    const reach = Math.max(wide * 3.3, hw * 4), below = Math.max(wide * 1.4, hw * 4), off = frame * 7919, fade = L.fade ??= Float32Array.from({ length: H }, (_, r) => ss(0, 22, r) * ss(H, H - 16, r));
    if (lit > .004) for (let x = 0; x < W; x++) {
      const y0 = ys[x + 4] - top, sl = Math.hypot(1, (ys[x + 7] - ys[x + 1]) / 6), k = 1 / sl, fl = 1 / (1 + .8 * (sl - 1)), a = Math.max(0, y0 - reach * sl | 0), b = Math.min(H, (y0 + below * sl | 0) + 3), m = cl(Math.ceil(y0), a, b);
      for (let half = 0; half < 2; half++) {
        const w2 = half ? wide * .28 : wide, sg = half ? -1 : 1, from = half ? m : a, to = half ? b : m, e0 = (from - y0) * k * sg, ds = Math.exp(sg * k / w2), dh = Math.exp(sg * k / hw); let s = (half ? .2 : .6) * Math.exp(e0 / w2), h = .85 * Math.exp(e0 / hw);
        for (let r = from; r < to; r++, s *= ds, h *= dh) {
          const q = (s * fl + h) * lit * fade[r]; if (q < .004) continue; const i = r * W + x, t = cl(q + grain[(i + off) & (G - 1)] * .24 * Math.sqrt(q)); if (t < .004) continue;
          const lt = li[i], bb = bl[i], a1 = Math.min(1, t * 1.5) * (1 - lt), a2 = Math.min(1, t * 1.05) * (lt - bb), a3 = Math.min(1, t * .95) * bb, c = (t * 800 | 0) * 3, q2 = 1 - a2, q3 = 1 - a3, al = (a1 * q2 + a2) * q3 + a3, j = i * 4, f = 1 / al;
          d[j] = ((film[c] * a1 * q2 + 28 * a2) * q3 + 244 * a3) * f; d[j + 1] = ((film[c + 1] * a1 * q2 + 136 * a2) * q3 + 251 * a3) * f; d[j + 2] = ((film[c + 2] * a1 * q2 + 200 * a2) * q3 + 254 * a3) * f; d[j + 3] = al * 255;
        }
      }
    }
    g.putImageData(im, 0, 0);
  }

  // ---------------------------------------------------------------- la pantalla. Cada punto del cristal sabe que trozo de imagen ensena
  const LINES = 64, TN = 512, R = 4096, beam = new Float32Array(R), core = new Float32Array(R); let T = null; for (let i = 0; i < R; i++) { const r = i * 1.5 / R; core[i] = Math.exp(-r * r / .00042); beam[i] = 1.05 * core[i] + .52 * Math.exp(-r / .055) + .17 * Math.exp(-r / .2); }
  const glass = (x, y) => { const dx = x - 576, dy = y - 434.3, q = dy / 207.5, u = dx / (281.5 - (dy < 0 ? 6 : 11) * q * q), v = dy / (207.5 - (dy < 0 ? 4.5 : 12) * Math.min(1.2, u * u)), a = Math.abs(u) * 281 - 261, b = Math.abs(v) * 207 - 187; return [u, v, Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - 20]; };
  function tube() {
    const w = Math.round(Math.min(620, L.t.w * 576 / 700 * Math.min(L.small ? 1.25 : 2, devicePixelRatio || 1))), h = Math.round(w * 428 / 576), N = w * h; if (T?.w === w) return; scr.width = w; scr.height = h;
    T = { w, h, U: new Float32Array(N), V: new Float32Array(N), A: new Float32Array(N), P: new Float32Array(N), C: new Float32Array(N), K: new Uint8Array(N), im: scr.getContext('2d').createImageData(w, h) }; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const [u, v, d] = glass(288 + (x + .5) * 576 / w, 220 + (y + .5) * 428 / h); T.U[i] = u; T.V[i] = v; const ln = (v + 1) * .5 * LINES; T.K[i] = cl(ln | 0, 0, LINES - 1); T.C[i] = .66 + .34 * Math.cos((ln - Math.floor(ln) - .5) * 6.283); T.A[i] = ss(-.5, -6, d) * (1 - .45 * cl((u * u + v * v) * .5) ** 1.5); }
  }
  const Y = new Float32Array(TN + 16), S = new Float32Array(TN + 16);
  function screen(live, shake, time, frame) {
    const { w, h, U, V, A, P, C, K: row, im } = T, d = im.data, pw = .3 + .7 * amt ** .8, keep = live ? .72 : 0, gh = .678, gw = .92, last = onda.length - 1.001;
    for (let i = 0; i < TN + 16; i++) { const q = cl((i - 8) / TN) * last, k = q | 0; Y[i] = -.62 * (onda[k] + (onda[k + 1] - onda[k]) * (q - k)); } for (let i = 2; i < TN + 14; i++) S[i] = 1 / Math.hypot(1, (Y[i + 2] - Y[i - 2]) * gh * TN / (8 * gw));
    const jit = Array.from({ length: LINES }, (_, i) => shake * .014 * (Math.sin(i * .9 + time * 21) * .6 + grain[(i * 97 + frame * 31) & (G - 1)])), head = time * .55 % 1.25;
    for (let i = 0, N = w * h; i < N; i++) {
      const a = A[i], j = i * 4; if (a <= 0) { d[j + 3] = 0; continue; } const v = V[i], u = (U[i] + 1) * .5 + jit[row[i]], q = cl(u * TN + 8, 0, TN + 13), m = q | 0, sl = S[m] || 1, r = Math.abs(v - (Y[m] + (Y[m + 1] - Y[m]) * (q - m))) * gh * sl, r2 = Math.abs(v - Y[Math.min(TN + 13, m + 4)]) * gh * sl; let sw = 1; if (live) { let z = head - u; if (z < 0) z += 1.25; sw = .42 + .75 / (1 + z * (2.6 + 3.4 * z)); }
      const b1 = Math.min(R - 1, r * R / 1.5 | 0), b2 = Math.min(R - 1, r2 * R / 1.5 | 0); let I = beam[b1] * (.45 + .55 * sl) * sw * pw; const o = P[i] * keep; P[i] = I = I > o ? I : o; const e = (core[b2] - core[b1]) * 22 * pw * a, sc = C[i];
      const t = (cl((I + .075 * pw) * (sc + (1 - sc) * cl(I * .7)) * a + grain[(i * 7 + frame * 7919) & (G - 1)] * (.035 + .12 * Math.sqrt(I)) * a * pw) * 1023 | 0) * 3; d[j] = film[t] - 10 + e; d[j + 1] = film[t + 1] - 12; d[j + 2] = film[t + 2] - 14 - e * .4; d[j + 3] = 255;
    }
    scr.getContext('2d').putImageData(im, 0, 0); $('#reflejo').style.opacity = .18 + .82 * pw;
  }

  // ---------------------------------------------------------------- de aqui para fuera
  let key = '', asked = 0;
  function layout() { const M = measure(), k = JSON.stringify([M.W, M.H, M.t, M.deck, M.song, M.lang, M.sound].map(o => typeof o === 'object' ? Object.values(o).map(Math.round) : o)); if (k === key) return; key = k; L = M; backdrop(); route(); tube(); stage.classList.add('listo'); still(); }
  // en reposo solo se dibuja cuando algo cambia
  const still = () => { if (!asked) asked = requestAnimationFrame(() => { asked = 0; if (!L || !onda) return; level = 0; light(0); screen(false, 0, 0, 0); }); };
  let n = 0, skip = 0, cost = 0, slow = 0, shake = 0; const calm = matchMedia('(prefers-reduced-motion:reduce)');
  function frame(wave, now) {   // a 30 imagenes por segundo y la linea a 15; en un equipo lento, menos, para no gastar mas de la mitad del tiempo
    if (now - skip < Math.max(30, cost * 2.2) || !L) return; const begun = performance.now(); skip = now; let s = 0; for (const v of wave) s += v * v; const lv = cl(Math.sqrt(s / wave.length) * 2.2); shake = calm.matches ? 0 : Math.max(cl((lv - slow) * 2.5 - .15), shake * .78); slow += .15 * (lv - slow); level += (calm.matches ? 0 : lv - level) * .3; onda = wave; n++; const r = tv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; if (n & 1) light(n); screen(true, shake, now / 1000, n); cost += (performance.now() - begun - cost) * .1;
  }
  let wait; new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(layout, key ? 120 : 0); }).observe(stage); document.fonts?.ready.then(() => layout());
  return { frame, rest(w, m) { onda = w; amt = m / 100; still(); }, mix(m) { amt = m / 100; } };
})();
