'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
let lang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
try { lang = localStorage.lang === 'es' || localStorage.lang === 'en' ? localStorage.lang : lang; } catch {}
let tab = 'synth', os = /Mac/.test(navigator.platform || navigator.userAgent) ? 'mac' : 'win', files = null;

// ---------------------------------------------------------------- sonido: guitarra y Quimera suenan a la vez y el mando reparte
// cada archivo es un bucle con un cuarto de segundo de margen a cada lado, asi el relleno del AAC no se oye al repetir
const TAKES = [[['1-quimera', 'Quimera'], ['1-tape', 'Tape from 84'], ['1-robot', 'Robot in Love'], ['1-film', 'Burnt Film']], [['2-baritone', 'Sunken Baritone'], ['2-gunpowder', 'Pink Gunpowder'], ['2-organ', 'Neighborhood Organ'], ['2-halves', 'Two Halves']]], EDGE = .25, LEN = 1121484 / 44100;
let take = 0, SOUNDS = TAKES[0];
let ac, dryG, wetG, an, dry, wet, t0 = 0, cur = 0, mix = 70, state = 'stop', job = 0; const cache = {};
const load = n => cache[n] ??= fetch(`muestras/${n}.m4a`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).catch(e => { delete cache[n]; throw e; });
const source = (buf, out, at) => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = EDGE; s.loopEnd = EDGE + LEN; s.connect(out); s.start(0, EDGE + at % LEN); return s; };
const gains = () => { if (!ac) return; const a = mix / 100 * Math.PI / 2; dryG.gain.setTargetAtTime(Math.cos(a), ac.currentTime, .02); wetG.gain.setTargetAtTime(Math.sin(a), ac.currentTime, .02); };
function setState(s) { state = s; $('#play span').textContent = TXT[lang][{ stop: 'play', play: 'stop', load: 'loading' }[s]]; $('#playIcon').setAttribute('d', s === 'play' ? 'M3 3h10v10H3z' : 'M4 2.5v11l9-5.5z'); }
function stop() { job++; dry?.stop(); wet?.stop(); dry = wet = null; setState('stop'); hush(); }
// En iPhone este tipo de sonido se calla con el interruptor de silencio. Se pide el modo de reproduccion, como un reproductor de musica; en los iPhone que no lo tienen, un audio en silencio consigue lo mismo
let quiet = null; const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const hush = () => { if (state === 'stop' && songState === 'stop') quiet?.pause(); };
function audio() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; else if (IOS) { quiet ??= Object.assign(new Audio('muestras/silencio.wav'), { loop: true }); quiet.play().catch(() => {}); } } catch {}
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); dryG = ac.createGain(); wetG = ac.createGain(); an = ac.createAnalyser(); an.fftSize = 2048; dryG.connect(an); wetG.connect(an); an.connect(ac.destination); gains(); ac.onstatechange = () => { if (ac.state === 'interrupted') { stop(); songStop(); } }; }   // una llamada o el bloqueo lo cortan: se para y el siguiente toque vuelve a sonar
  return ready();
}
const ready = () => Promise.race([ac.resume().catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
async function play() {
  songStop(); const on = audio(), me = ++job; setState('load');
  try { const [d, w] = await Promise.all([load(`${take + 1}-dry`), load(SOUNDS[cur][0]), on]); if (me !== job) return; t0 = ac.currentTime; dry = source(d, dryG, 0); wet = source(w, wetG, 0); setState('play'); draw(); }
  catch { if (me === job) setState('stop'); }
}
async function pick(d) {
  cur = (cur + d + SOUNDS.length) % SOUNDS.length; names(); if (state === 'stop') return; if (!dry) return play();
  const me = ++job; try { const w = await load(SOUNDS[cur][0]); if (me !== job) return; wet.stop(); wet = source(w, wetG, ac.currentTime - t0); } catch {}
}
const names = () => { $('#name').textContent = SOUNDS[cur][1]; $('#count').textContent = `${cur + 1}/${SOUNDS.length}`; };
function guitar(i) { const on = state !== 'stop'; stop(); take = i; SOUNDS = TAKES[i]; cur = 0; names(); $$('[data-take]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.take === i)); if (on) play(); }
$$('[data-take]').forEach(b => b.onclick = () => { if (+b.dataset.take !== take) guitar(+b.dataset.take); });
$('#play').onclick = () => state === 'stop' ? play() : stop(); $('#prev').onclick = () => pick(-1); $('#next').onclick = () => pick(1);

const cv = $('#scope'), g = cv.getContext('2d'), wave = new Float32Array(2048);
function draw() {
  const r = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
  g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.fillStyle = '#34383d'; g.fillRect(0, h / 2, w, 1); g.strokeStyle = '#91c9e5'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath();
  if (state === 'play') { an.getFloatTimeDomainData(wave); let z = 0; for (let i = 1; i < 1000; i++) if (wave[i - 1] < 0 && wave[i] >= 0) { z = i; break; } const n = 1000; for (let i = 0; i < n; i += 2) { const y = h / 2 - Math.max(-1, Math.min(1, wave[z + i] * 1.6)) * h * .44; i ? g.lineTo(16 + i / n * (w - 32), y) : g.moveTo(16, y); } }
  else { g.moveTo(16, h / 2); g.lineTo(w - 16, h / 2); }
  g.stroke(); if (state === 'play') requestAnimationFrame(draw);
}
new ResizeObserver(() => { if (state !== 'play') { cv.width = 0; draw(); } }).observe(cv);

// ---------------------------------------------------------------- una mezcla ya hecha: suena sola, sin pasar por el mando. PEAKS es su volumen a lo largo del tiempo
const PEAKS = [98,38,51,76,51,64,28,21,25,41,66,56,61,54,87,44,46,52,49,50,39,23,77,50,56,94,61,62,64,29,29,29,32,26,44,89,89,58,69,67,73,69,66,60,33,82,49,57,69,52,65,35,39,36,55,79,50,75,55,98,46,57,52,71,16,14,24,37,44,35,87,49,43,55,51,70,52,82,38,67,78,70,62,40,54,44,25,29,48,31,92,32,66,71,54,62,20,17,18,41,59,48,68,57,88,45,57,35,41,50,57,56,85,75,63,85,77,80,60,45,29,35,46,37,74,72,89,67,55,67,56,69,58,56,64,79,46,55,68,46,46,28,33,34,62,69,48,97,54,96,50,54,31,72,17,15,20,58,65,39,90,72,81,82,65,61,74,99,64,67,83,67,57,66,80,73,70,68,71,59], SONG = 1292703 / 44100, sw = $('#songWave'), sg = sw.getContext('2d');
let song = null, songState = 'stop', songAt = 0, songT = 0, songJob = 0;
const songPos = () => song ? (ac.currentTime - songT) % SONG : songAt, clock = t => `0:${String(Math.floor(t)).padStart(2, '0')}`;
function songDraw() {
  const r = devicePixelRatio || 1, w = sw.clientWidth, h = sw.clientHeight, p = songPos(); if (sw.width !== Math.round(w * r) || sw.height !== Math.round(h * r)) { sw.width = Math.round(w * r); sw.height = Math.round(h * r); }
  sg.setTransform(r, 0, 0, r, 0, 0); sg.clearRect(0, 0, w, h); const n = Math.max(1, Math.min(PEAKS.length, Math.floor(w / 4)));
  for (let i = 0; i < n; i++) { const a = Math.floor(i * PEAKS.length / n), v = Math.max(...PEAKS.slice(a, Math.max(a + 1, Math.floor((i + 1) * PEAKS.length / n)))), b = Math.max(2, (v / 99) ** 1.6 * h); sg.fillStyle = (i + .5) / n < p / SONG ? '#91c9e5' : '#34383d'; sg.fillRect(i * w / n, (h - b) / 2, Math.max(1, w / n - 2.5), b); }
  $('#songTime').textContent = `${clock(p)} / ${clock(SONG)}`; sw.setAttribute('aria-valuenow', Math.floor(p)); sw.setAttribute('aria-valuetext', clock(p)); if (song) requestAnimationFrame(songDraw);
}
function songSet(s) { songState = s; $('#songPlay').setAttribute('aria-label', `${TXT[lang][{ stop: 'play', play: 'stop', load: 'loading' }[s]]}: ${TXT[lang].songTitle}`); $('#songPlay path').setAttribute('d', s === 'play' ? 'M3 3h10v10H3z' : 'M4 2.5v11l9-5.5z'); }
function songStop() { songJob++; if (song) { songAt = songPos(); song.stop(); song = null; } songSet('stop'); songDraw(); hush(); }
async function songPlay() {
  stop(); const on = audio(), me = ++songJob; songSet('load');
  try { const [b] = await Promise.all([load('mezcla'), on]); if (me !== songJob) return; song = ac.createBufferSource(); song.buffer = b; song.loop = true; song.loopStart = EDGE; song.loopEnd = EDGE + SONG; song.connect(ac.destination); song.start(0, EDGE + songAt); songT = ac.currentTime - songAt; songSet('play'); songDraw(); }
  catch { if (me === songJob) songSet('stop'); }
}
function songSeek(t) { const on = songState === 'play'; if (on) songStop(); songAt = Math.max(0, Math.min(SONG - .05, t)); on ? songPlay() : songDraw(); }
$('#songPlay').onclick = () => songState === 'stop' ? songPlay() : songStop();
sw.onclick = e => songSeek(e.offsetX / sw.clientWidth * SONG); sw.onkeydown = e => { const d = { ArrowRight: 2, ArrowUp: 2, ArrowLeft: -2, ArrowDown: -2, Home: -99, End: 99 }[e.key]; if (d) { e.preventDefault(); songSeek(songPos() + d); } };
new ResizeObserver(() => { if (!song) songDraw(); }).observe(sw);

// ---------------------------------------------------------------- el mando del plugin
const knob = $('#knob'); {
  let s = '<svg viewBox="-130 -130 260 260"><circle r="100" fill="#0c0d0f"/>'; const at = (a, r) => [Math.sin(a) * r, -Math.cos(a) * r].map(v => v.toFixed(2));
  for (let i = 0; i < 44; i++) { const a = i / 44 * 2 * Math.PI, p = at(a, 78), q = at(a, 96); s += `<path d="M${p}L${q}" stroke="#4a4e52" stroke-width="2.6"/>`; }
  for (let i = 0; i <= 10; i++) { const p = at((-140 + 28 * i) * Math.PI / 180, 114); s += `<circle class="led" cx="${p[0]}" cy="${p[1]}" r="4.2"/>`; }
  knob.innerHTML = s + '<circle r="73" fill="#cfc9b4"/><circle r="66" fill="#e9e3d0"/><circle id="dot" cy="-48" r="9" fill="#101114"/></svg>';
}
function setMix(v) {
  mix = Math.round(Math.max(0, Math.min(100, v))); $('#dot').setAttribute('transform', `rotate(${-140 + 2.8 * mix})`); $$('.led').forEach((l, i) => l.setAttribute('fill', i * 10 <= mix ? '#91c9e5' : '#6c7276'));
  $('#value').textContent = `${mix} %`; knob.setAttribute('aria-valuenow', mix); knob.setAttribute('aria-valuetext', `${mix} %`); gains();
}
let grab = null; knob.onpointerdown = e => { knob.setPointerCapture(e.pointerId); grab = [e.clientX, e.clientY, mix]; };
knob.onpointermove = e => { if (grab) setMix(grab[2] + ((e.clientX - grab[0]) + (grab[1] - e.clientY)) / 2); }; knob.onpointerup = knob.onpointercancel = () => grab = null; knob.ondblclick = () => setMix(70);
knob.onkeydown = e => { const d = { ArrowUp: 2, ArrowRight: 2, ArrowDown: -2, ArrowLeft: -2, PageUp: 10, PageDown: -10, Home: -100, End: 100 }[e.key]; if (d) { e.preventDefault(); setMix(mix + d); } };

// ---------------------------------------------------------------- pantallas
function show(t) { tab = t; $$('[data-tab]').forEach(b => { const on = b.dataset.tab === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }); $('#view').setAttribute('aria-labelledby', 't-' + t); $('#viewText').textContent = TXT[lang].tab[t]; const i = $('#viewImg'); i.src = `img/${t}.jpg`; i.alt = TXT[lang].alt[t]; }
$$('[data-tab]').forEach((b, i, all) => { b.onclick = () => show(b.dataset.tab); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = all[(i + d + 3) % 3]; show(n.dataset.tab); n.focus(); } }; });
const el = (t, x) => Object.assign(document.createElement(t), { textContent: x });
function guide(o) {
  os = o; const G = TXT[lang].guide, g = G[o]; $$('[data-os]').forEach(b => b.setAttribute('aria-pressed', b.dataset.os === o)); $('#guideTitle').textContent = G.title; $('#helpTitle').textContent = G.help;
  $('#steps').replaceChildren(...g.steps.map(t => { const li = el('li', ''); li.append(el('span', t)); return li; })); $('#needs').textContent = g.needs; $('#help').replaceChildren(...g.help.flatMap(([a, b]) => [el('dt', a), el('dd', b)]));
  $('#pdf').textContent = `${G.pdf}, ${o === 'win' ? 'Windows' : 'Mac'}`; $('#pdf').href = `guia/Quimera-${o === 'win' ? 'Windows' : 'Mac'}.pdf`;
}
$$('[data-os]').forEach(b => b.onclick = () => guide(b.dataset.os));

// ---------------------------------------------------------------- acceso. Los instaladores estan cifrados: la clave solo sale de correo + codigo, asi que no hay nada que saltarse
const un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), S = crypto.subtle;
const open_ = async (key, iv, data) => S.decrypt({ name: 'AES-GCM', iv: un64(iv) }, await S.importKey('raw', key, 'AES-GCM', false, ['decrypt']), data);
let who = null;   // para contarle al dueño quien ha descargado
async function unlock(email, code) {
  const r = await fetch('d/acceso.json', { cache: 'no-store' }); if (!r.ok) throw 'net'; const a = await r.json();
  // Dos listas: la del correo del dueño (CORREO) y la de respaldo, publicada aqui. Quien sale de una queda fuera de las dos
  const ask = () => fetch(CORREO, { signal: AbortSignal.timeout(15000) }).then(r => r.json()), g = CORREO ? await ask().catch(() => new Promise(r => setTimeout(r, 1500)).then(ask)).catch(() => null) : { entradas: {}, fuera: [] };
  const base = await S.importKey('raw', new TextEncoder().encode(email.trim().toLowerCase() + '\n' + code.toUpperCase().replace(/[^A-Z0-9]/g, '')), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await S.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: un64(a.sal), iterations: a.vueltas }, base, 384)), id = [...bits.slice(0, 16)].map(b => b.toString(16).padStart(2, '0')).join('');
  if ([...(a.fuera || []), ...(g?.fuera || [])].includes(id)) throw 'wrong'; const mine = a.entradas[id] || g?.entradas[id]; if (!mine) throw g ? 'wrong' : 'net'; 
  // cada acceso trae la clave de esta version y, si la hubo, la anterior. Los archivos dicen cual es la suya; los de la 1.0 no lo dicen y usan la mas antigua
  const all = new Uint8Array(await open_(bits.slice(16), mine.iv, un64(mine.dato))), keys = {}; let last; for (let i = 0; i < all.length; i += 32) { last = all.slice(i, i + 32); keys[[...new Uint8Array(await S.digest('SHA-256', last)).slice(0, 4)].map(b => b.toString(16).padStart(2, '0')).join('')] = last; }
  return a.archivos.map(f => { const key = f.kid ? keys[f.kid] : last; if (!key) throw 'net'; return { ...f, key }; });
}
$('#form').onsubmit = async e => {
  e.preventDefault(); const T = TXT[lang], b = $('#enter'), err = $('#error'); err.textContent = ''; if (!$('#email').value.trim() || !$('#code').value.trim()) { err.textContent = T.empty; return; }
  b.disabled = true; b.firstChild.textContent = T.checking;
  try { files = await unlock($('#email').value, $('#code').value); who = { correo: $('#email').value, codigo: $('#code').value }; $('#form').hidden = true; $('#files').hidden = false; list(); $('.ok').focus(); } catch (x) { err.textContent = TXT[lang][x === 'wrong' ? 'wrong' : 'net']; }
  b.disabled = false; b.firstChild.textContent = TXT[lang].enter;
};
function list() {
  $('#list').replaceChildren(...[...files].sort((a, b) => (b.os === os) - (a.os === os)).map(f => {
    const row = Object.assign(document.createElement('div'), { className: 'file' }), info = document.createElement('div'), b = Object.assign(document.createElement('button'), { type: 'button', className: 'main', textContent: TXT[lang].get });
    info.append(Object.assign(document.createElement('b'), { textContent: f.os === 'win' ? 'Windows' : 'Mac' }), Object.assign(document.createElement('small'), { textContent: `${f.nombre}, ${Math.round(f.bytes / 1e6)} MB` })); row.append(info, b); b.setAttribute('aria-label', `${TXT[lang].get} ${f.nombre}`); b.onclick = () => get(f, b); return row; }));
}
async function get(f, b) {
  guide(f.os); $('#fileError')?.remove(); b.disabled = true;
  try {
    const r = await fetch(f.ruta); if (!r.ok) throw 0; const rd = r.body.getReader(), parts = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; b.textContent = `${Math.min(99, Math.floor(n / f.bytes * 100))} %`; }
    const plain = await open_(f.key, f.iv, await new Blob(parts).arrayBuffer()), u = URL.createObjectURL(new Blob([plain], { type: 'application/octet-stream' })); const a = Object.assign(document.createElement('a'), { href: u, download: f.nombre }); document.body.append(a); a.click(); a.remove(); if (CORREO && who) fetch(CORREO, { method: 'POST', keepalive: true, body: JSON.stringify({ orden: 'descarga', os: f.os, ...who }) }).catch(() => {}); setTimeout(() => URL.revokeObjectURL(u), 6e4); b.textContent = TXT[lang].again;
  } catch { b.textContent = TXT[lang].get; $('#list').append(Object.assign(document.createElement('p'), { id: 'fileError', className: 'error', textContent: TXT[lang].net })); }
  b.disabled = false;
}
function speak(l) {
  lang = l; try { localStorage.lang = l; } catch {} document.documentElement.lang = l; $$('[data-t]').forEach(e => e.textContent = TXT[l][e.dataset.t]); $$('[data-l]').forEach(e => e.setAttribute('aria-label', TXT[l][e.dataset.l])); $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
  $('#enter').firstChild.textContent = TXT[l].enter; knob.setAttribute('aria-label', TXT[l].knob); setState(state); sw.setAttribute('aria-label', TXT[l].songSeek); songSet(songState); show(tab); guide(os); if (files) list();
}
$$('[data-lang]').forEach(b => b.onclick = () => speak(b.dataset.lang));
speak(lang); guitar(0); setMix(70); draw();
function invited() { const c = decodeURIComponent(location.hash.slice(1)); if (!/^QMR-[A-Z0-9-]{19}$/i.test(c)) return; $('#code').value = c.toUpperCase(); history.replaceState(null, '', location.pathname); $('#download').scrollIntoView(); $('#email').focus({ preventScroll: true }); }
invited(); addEventListener('hashchange', invited);
