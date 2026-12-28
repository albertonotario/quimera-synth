'use strict';
// La lista (correos, codigos y clave de los archivos) vive en un repositorio privado. En la web solo se publica acceso.json, donde no hay ningun correo.
const $ = s => document.querySelector(s), API = 'https://api.github.com/repos/albertonotario/', LISTA = 'quimera-invitados/contents/invitados.json', ACCESO = 'quimera-synth/contents/d/acceso.json';
const WEB = 'https://albertonotario.github.io/quimera-synth/', S = crypto.subtle, enc = new TextEncoder(), el = (t, p = {}) => Object.assign(document.createElement(t), p);
const b64 = u => { let s = ''; for (const x of new Uint8Array(u)) s += String.fromCharCode(x); return btoa(s); }, un64 = s => Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0));
let token = '', data = null, busy = false;

class Fallo extends Error { constructor(code) { super('GitHub ' + code); this.code = code; } }
async function gh(path, body) {
  let r; try { r = await fetch(API + path, { method: body ? 'PUT' : 'GET', cache: 'no-store', headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' }, body: body && JSON.stringify(body) }); } catch { throw new Fallo(0); }
  if (!r.ok) throw new Fallo(r.status); return r.json();
}
const read = async p => { const f = await gh(p); return { sha: f.sha, json: JSON.parse(new TextDecoder().decode(un64(f.content))) }; };
const write = (p, json, sha, message) => gh(p, { message, sha, content: b64(enc.encode(JSON.stringify(json, null, 1))) });
const why = e => ({ 0: 'No hay conexión con GitHub. Prueba otra vez.', 401: 'GitHub no acepta esa llave. Puede estar mal copiada o caducada.', 403: 'A la llave le falta el permiso Contents, en Read and write.', 404: 'La llave no llega a los dos repositorios. Revisa que estén elegidos quimera-synth y quimera-invitados.', 409: 'La lista ha cambiado mientras tanto. Prueba otra vez.', 422: 'La lista ha cambiado mientras tanto. Prueba otra vez.' }[e.code] || 'Algo ha fallado. Prueba otra vez.');

const newCode = () => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', out = []; while (out.length < 16) for (const x of crypto.getRandomValues(new Uint8Array(32))) if (x < 248 && out.length < 16) out.push(A[x % 31]); return 'QMR-' + out.join('').match(/.{4}/g).join('-'); };
async function entry(mail, code, d) {   // lo mismo que hace invitar/invitar.mjs
  const base = await S.importKey('raw', enc.encode(mail + '\n' + code.replace(/-/g, '')), 'PBKDF2', false, ['deriveBits']), k = new Uint8Array(await S.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: un64(d.sal), iterations: d.vueltas }, base, 384));
  const iv = crypto.getRandomValues(new Uint8Array(12)), c = await S.encrypt({ name: 'AES-GCM', iv }, await S.importKey('raw', k.slice(16), 'AES-GCM', false, ['encrypt']), un64(d.clave));
  return [[...k.slice(0, 16)].map(x => x.toString(16).padStart(2, '0')).join(''), { iv: b64(iv), dato: b64(c) }];
}
// Siempre parte de lo ultimo que hay en GitHub. Primero la lista privada y despues la web; si lo segundo falla, la persona sale como pendiente y se puede reintentar.
async function change(message, edit) {
  const priv = await read(LISTA), d = priv.json; edit(d.gente); const pub = await read(ACCESO), entradas = {};
  for (const [m, g] of Object.entries(d.gente)) { if (!g.id || !pub.json.entradas[g.id]) { const [id, e] = await entry(m, g.codigo, d); g.id = id; entradas[id] = e; } else entradas[g.id] = pub.json.entradas[g.id]; }
  await write(LISTA, d, priv.sha, message); data = { d, live: new Set(Object.keys(pub.json.entradas)) };
  await write(ACCESO, { ...pub.json, entradas: Object.fromEntries(Object.entries(entradas).sort()) }, pub.sha, 'Actualiza accesos'); data.live = new Set(Object.keys(entradas));
}
async function run(message, edit, done) {
  if (busy) return false; busy = true; paint(); say('Guardando'); let ok = false; try { await change(message, edit); say(done); ok = true; } catch (e) { say(why(e)); } busy = false; paint(); return ok;
}
const say = t => $('#msg').textContent = t;
const text = g => `Te invito a probar Quimera, mi plugin de guitarra.\n\n${WEB}#${g.codigo}\n\nEntra con este correo. Si te pide el código: ${g.codigo}`;
function paint() {
  if (!data) return; const all = Object.entries(data.d.gente).sort((a, b) => (b[1].fecha || '').localeCompare(a[1].fecha || '') || a[0].localeCompare(b[0])); $('#addBtn').disabled = busy; $('#count').textContent = all.length === 1 ? '1 invitado' : `${all.length} invitados`;
  $('#people').replaceChildren(...all.map(([m, g]) => {
    const row = el('div', { className: 'person' }), info = el('div'), acts = el('div', { className: 'acts' }), live = data.live.has(g.id), day = g.fecha ? new Date(g.fecha + 'T12:00').toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    info.append(el('b', { textContent: m }), el('small', { textContent: [g.codigo, day, live ? '' : 'pendiente de publicar'].filter(Boolean).join(', ') }));
    const act = (label, fn) => { const b = el('button', { type: 'button', className: 'act', textContent: label, disabled: busy }); b.setAttribute('aria-label', `${label}, ${m}`); b.onclick = () => fn(b); return b; };
    if (!live) acts.append(act('Publicar', () => run('Publica accesos', () => {}, 'Publicado.')));
    acts.append(act('Copiar mensaje', async b => { try { await navigator.clipboard.writeText(text(g)); b.textContent = 'Copiado'; } catch { say(text(g)); } setTimeout(() => b.textContent = 'Copiar mensaje', 1500); }));
    acts.append(act('Abrir correo', () => { location.href = `mailto:${encodeURIComponent(m)}?subject=${encodeURIComponent('Prueba Quimera')}&body=${encodeURIComponent(text(g).replace(/\n/g, '\r\n'))}`; }));
    acts.append(act('Quitar', b => { if (b.classList.contains('sure')) return run('Quita una invitación', p => { delete p[m]; }, `${m} ya no puede entrar.`); b.classList.add('sure'); b.textContent = '¿Seguro?'; setTimeout(() => { b.classList.remove('sure'); b.textContent = 'Quitar'; }, 4000); }));
    row.append(info, acts); return row;
  }));
}
$('#add').onsubmit = async e => {
  e.preventDefault(); const list = [...new Set($('#mail').value.toLowerCase().split(/[\s,;]+/).filter(Boolean))], bad = list.find(m => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m));
  if (!list.length) return say('Escribe un correo.'); if (bad) return say(`Este correo no parece correcto: ${bad}`); const dup = list.filter(m => Object.hasOwn(data.d.gente, m)), fresh = list.filter(m => !dup.includes(m)); if (!fresh.length) return say(list.length === 1 ? 'Ya estaba en la lista.' : 'Ya estaban todos en la lista.');
  const n = new Date(), day = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
  if (await run('Añade invitaciones', p => { for (const m of fresh) p[m] ??= { codigo: newCode(), fecha: day }; }, 'Listo. Ahora mándale el mensaje con Copiar mensaje o Abrir correo.')) $('#mail').value = '';
};
async function enter(t) { token = t; const [p, a] = await Promise.all([read(LISTA), read(ACCESO)]); data = { d: p.json, live: new Set(Object.keys(a.json.entradas)) }; $('#login').hidden = true; $('#panel').hidden = $('#out').hidden = false; paint(); }
const forget = () => { try { localStorage.removeItem('quimera-llave'); sessionStorage.removeItem('quimera-llave'); } catch {} };
$('#enter').onsubmit = async e => {
  e.preventDefault(); const t = $('#token').value.trim(), b = $('#enter .main'); if (!t) return $('#loginError').textContent = 'Pega tu llave.'; b.disabled = true; $('#loginError').textContent = '';
  try { await enter(t); $('#token').value = ''; try { ($('#keep').checked ? localStorage : sessionStorage).setItem('quimera-llave', t); } catch {} } catch (x) { token = ''; $('#loginError').textContent = why(x); } b.disabled = false;
};
$('#out').onclick = () => { forget(); location.reload(); };
(async () => { let t = null; try { t = sessionStorage.getItem('quimera-llave') || localStorage.getItem('quimera-llave'); } catch {} if (t) try { return await enter(t); } catch (x) { token = ''; $('#loginError').textContent = why(x); if (x.code === 401) forget(); } $('#login').hidden = false; })();
