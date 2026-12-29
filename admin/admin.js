'use strict';
// La lista (correos, codigos y clave de los archivos) vive en un repositorio privado. En la web solo se publica acceso.json, donde no hay ningun correo.
const $ = s => document.querySelector(s), API = 'https://api.github.com/repos/albertonotario/', LISTA = 'quimera-invitados/contents/invitados.json', ACCESO = 'quimera-synth/contents/d/acceso.json';
const WEB = 'https://albertonotario.github.io/quimera-synth/', S = crypto.subtle, enc = new TextEncoder(), el = (t, p = {}) => Object.assign(document.createElement(t), p);
const b64 = u => { let s = ''; for (const x of new Uint8Array(u)) s += String.fromCharCode(x); return btoa(s); }, un64 = s => Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0));
let token = '', sesion = '', data = null, espera = null, busy = false;

class Fallo extends Error { constructor(code) { super('Fallo ' + code); this.code = code; } }
async function gh(path, body) {
  let r; try { r = await fetch(API + path, { method: body ? 'PUT' : 'GET', cache: 'no-store', headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' }, body: body && JSON.stringify(body) }); } catch { throw new Fallo(0); }
  if (!r.ok) throw new Fallo(r.status); return r.json();
}
// Entrada principal: el script del dueño en Google. Texto plano a proposito, para que el navegador no pida permiso previo que Google no contesta
async function goo(orden, q = {}) {
  let r; try { r = await (await fetch(CORREO, { method: 'POST', body: JSON.stringify({ orden, sesion, ...q }) })).json(); } catch { throw new Fallo('red'); }
  if (r.error) throw new Fallo(r.error); if (r.lista) espera = r.espera || null; return r;
}
const read = async p => { const f = await gh(p); return { sha: f.sha, json: JSON.parse(new TextDecoder().decode(un64(f.content))) }; };
const write = (p, json, sha, message) => gh(p, { message, sha, content: b64(enc.encode(JSON.stringify(json, null, 1))) });
const why = e => ({ red: 'No hay conexión con Google. Prueba otra vez.', archivo: 'Ese archivo no es una clave de Quimera.', ya: 'Esa clave ya estaba puesta.', otra: 'Esa clave no sigue a la que hay ahora. Vuelve a crear los archivos de la versión.', espera: 'Se han pedido demasiados códigos seguidos. Espera un poco y prueba otra vez.', codigo: 'Ese código no es correcto o ha caducado.', sesion: 'La sesión ha caducado. Pulsa Salir y entra otra vez.', cambio: 'La lista ha cambiado mientras tanto. Prueba otra vez.', 0: 'No hay conexión con GitHub. Prueba otra vez.', 401: 'GitHub no acepta esa llave. Puede estar mal copiada o caducada.', 403: 'A la llave le falta el permiso Contents, en Read and write.', 404: 'La llave no llega a los dos repositorios. Revisa que estén elegidos quimera-synth y quimera-invitados.', 409: 'La lista ha cambiado mientras tanto. Prueba otra vez.', 422: 'La lista ha cambiado mientras tanto. Prueba otra vez.' }[e.code] || 'Algo ha fallado. Prueba otra vez.');

const newCode = () => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', out = []; while (out.length < 16) for (const x of crypto.getRandomValues(new Uint8Array(32))) if (x < 248 && out.length < 16) out.push(A[x % 31]); return 'QMR-' + out.join('').match(/.{4}/g).join('-'); };
async function entry(mail, code, d) {   // lo mismo que hace invitar/invitar.mjs
  const base = await S.importKey('raw', enc.encode(mail + '\n' + code.replace(/-/g, '')), 'PBKDF2', false, ['deriveBits']), k = new Uint8Array(await S.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: un64(d.sal), iterations: d.vueltas }, base, 384));
  const iv = crypto.getRandomValues(new Uint8Array(12)), c = await S.encrypt({ name: 'AES-GCM', iv }, await S.importKey('raw', k.slice(16), 'AES-GCM', false, ['encrypt']), new Uint8Array([d.clave, d.anterior].filter(Boolean).flatMap(x => [...un64(x)])));
  return [[...k.slice(0, 16)].map(x => x.toString(16).padStart(2, '0')).join(''), { iv: b64(iv), dato: b64(c) }];
}
async function build(d, old) { const entradas = {}; for (const [m, g] of Object.entries(d.gente)) { if (!g.id || !old[g.id]) { const [id, e] = await entry(m, g.codigo, d); g.id = id; entradas[id] = e; } else entradas[g.id] = old[g.id]; } return entradas; }
const mine = d => { data = { d, live: new Set(Object.keys(d.entradas)) }; };
async function changeMail(edit) { const { lista: d } = await goo('leer'); edit(d.gente); const entradas = await build(d, d.entradas); mine((await goo('guardar', { rev: d.rev, gente: d.gente, entradas })).lista); }
// Version nueva: cambia la clave de los archivos y rehace el acceso de quien sigue invitado. Quien ya no esta se queda con la vieja
async function newKey(file) {
  let n; try { n = JSON.parse(await file.text()); } catch {} const good = k => typeof k === 'string' && /^[A-Za-z0-9+/]{43}=$/.test(k); if (n?.quimera !== 'clave' || !good(n.clave) || !good(n.anterior)) throw new Fallo('archivo');
  const { lista: d } = await goo('leer'); if (d.clave === n.clave) throw new Fallo('ya'); if (d.clave !== n.anterior) throw new Fallo('otra');
  d.clave = n.clave; d.anterior = n.anterior; const entradas = await build(d, {}); mine((await goo('guardar', { rev: d.rev, gente: d.gente, entradas, clave: d.clave, anterior: d.anterior })).lista); return n.version;
}
$('#key').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f || busy) return; const out = t => $('#keyMsg').textContent = t; busy = true; paint(); out('Cambiando la clave'); try { const v = await newKey(f); out(`Listo. Ya se puede subir la ${/^[\d.]{1,12}$/.test(v) ? v : 'versión nueva'} a la web.`); } catch (x) { out(why(x)); } busy = false; paint(); };
// Con la llave, siempre parte de lo ultimo que hay en GitHub. Primero la lista privada y despues la web; si lo segundo falla, la persona sale como pendiente y se puede reintentar.
async function change(message, edit) {
  const priv = await read(LISTA), d = priv.json; edit(d.gente); const pub = await read(ACCESO), entradas = await build(d, pub.json.entradas), fuera = [...new Set([...(pub.json.fuera || []), ...Object.keys(pub.json.entradas).filter(i => !entradas[i])])];
  await write(LISTA, d, priv.sha, message); data = { d, live: new Set(Object.keys(pub.json.entradas)) };
  await write(ACCESO, { ...pub.json, fuera, entradas: Object.fromEntries(Object.entries(entradas).sort()) }, pub.sha, 'Actualiza accesos'); data.live = new Set(Object.keys(entradas));
}
async function run(message, edit, done) {
  if (busy) return false; busy = true; paint(); say('Guardando'); let ok = false; try { await (sesion ? changeMail(edit) : change(message, edit)); say(done); ok = true; } catch (e) { say(why(e)); } busy = false; paint(); return ok;
}
// El script manda la invitacion. La persona ya esta en la lista, asi que si el correo falla se puede reenviar
async function mail(list) {
  if (busy) return; busy = true; paint(); say('Enviando');
  try { const r = await goo('invitar', { correos: list }); mine(r.lista); const f = r.fallidos; say(f.length ? `No se ha podido enviar a ${f.join(', ')}. ${r.sinCupo ? 'Google no deja mandar más correos hoy. Prueba mañana o usa Copiar mensaje.' : 'Revisa la dirección o usa Copiar mensaje.'}` : list.length === 1 ? `Invitación enviada a ${list[0]}.` : `${list.length} invitaciones enviadas.`); }
  catch (x) { say('Está en la lista, pero el correo no ha salido. ' + (x.code === 'orden' ? 'Falta actualizar el script de Google.' : why(x))); }
  busy = false; paint();
}
const say = t => $('#msg').textContent = t;
const text = g => `Te invito a probar Quimera, mi plugin de guitarra.\n\n${WEB}#${g.codigo}\n\nEntra con este correo. Si te pide el código: ${g.codigo}`;
const when = t => new Date(t).toLocaleString('es', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }), OS = { win: 'Windows', mac: 'Mac' };
const downs = h => Object.entries(h?.descargas || {}).map(([o, v]) => `${OS[o]}, ${v.veces === 1 ? '1 vez' : v.veces + ' veces'}, la última el ${when(v.ultima)}`).join('. ');
function book() {   // todos los correos que han tenido invitacion, tambien los que ya no la tienen
  const H = data.d.historial; $('#book').hidden = $('#release').hidden = !sesion; $('#key').disabled = busy; if (!sesion) return; $('#copyAll').hidden = $('#csv').hidden = !H; if (!H) { $('#gone').replaceChildren(); return $('#bookText').textContent = 'Actualiza el script de Google para guardar los correos y ver las descargas.'; }
  const all = Object.entries(H), got = all.filter(([, h]) => Object.keys(h.descargas).length).length; $('#bookText').textContent = `${all.length === 1 ? '1 correo' : all.length + ' correos'}, ${got} con el plugin descargado. Aquí se quedan aunque quites la invitación.`;
  $('#gone').replaceChildren(...all.filter(([, h]) => h.quitado).map(([m, h]) => {
    const row = el('div', { className: 'person' }), info = el('div'), acts = el('div', { className: 'acts' }), b = el('button', { type: 'button', className: 'act', textContent: 'Borrar del todo', disabled: busy }); b.setAttribute('aria-label', `Borrar del todo, ${m}`);
    b.onclick = async () => { if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = '¿Seguro?'; return setTimeout(() => { b.classList.remove('sure'); b.textContent = 'Borrar del todo'; }, 4000); } if (busy) return; busy = true; paint(); try { mine((await goo('olvidar', { correo: m })).lista); say(`${m} borrado.`); } catch (e) { say(why(e)); } busy = false; paint(); };
    info.append(el('b', { textContent: m }), el('small', { textContent: 'sin invitación desde el ' + when(h.quitado) }), el('small', { className: downs(h) ? 'got' : '', textContent: downs(h) || 'Sin descargar' })); acts.append(b); row.append(info, acts); return row;
  }));
}
$('#copyAll').onclick = async e => { const t = Object.keys(data.d.historial).join(', '), b = e.currentTarget; try { await navigator.clipboard.writeText(t); b.textContent = 'Copiado'; } catch { say(t); } setTimeout(() => b.textContent = 'Copiar todos', 1500); };
const table = () => [['correo', 'invitado', 'activo', 'windows', 'mac', 'ultima_descarga'], ...Object.entries(data.d.historial).map(([m, h]) => { const v = Object.values(h.descargas), u = Math.max(0, ...v.map(x => x.ultima)); return [m, h.fecha || '', h.quitado ? 'no' : 'si', h.descargas.win?.veces || 0, h.descargas.mac?.veces || 0, u ? new Date(u).toISOString() : '']; })].map(r => r.map(c => `"${String(c).replace(/^[=+@-]/, "'$&").replace(/"/g, '""')}"`).join(',')).join('\r\n');
$('#csv').onclick = () => { const u = URL.createObjectURL(new Blob(['\ufeff' + table()], { type: 'text/csv' })), a = el('a', { href: u, download: 'quimera-correos.csv' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); };
// Quien se ha apuntado en la web. Invitar hace lo mismo que escribir el correo arriba
function queue() {
  $('#wait').hidden = !sesion; if (!sesion) return; const all = Object.entries(espera || {}).sort((a, b) => a[1].t - b[1].t), n = all.length; $('#waitCount').textContent = n ? `${n} en espera` : 'Lista de espera';
  $('#waitText').textContent = !espera ? 'Actualiza el script de Google para que la gente pueda apuntarse.' : n ? 'Se han apuntado en la web. Al invitarlos les llega el correo con su código.' : 'Ahora no hay nadie esperando.'; $('#allIn').hidden = n < 2; $('#allIn').disabled = busy;
  $('#waiting').replaceChildren(...all.map(([m, x]) => {
    const row = el('div', { className: 'person' }), info = el('div'), acts = el('div', { className: 'acts' }), act = (t, fn) => { const b = el('button', { type: 'button', className: 'act', textContent: t, disabled: busy }); b.setAttribute('aria-label', `${t}, ${m}`); b.onclick = () => fn(b); return b; }, old = Object.hasOwn(data.d.gente, m);
    info.append(el('b', { textContent: m }), el('small', { textContent: `apuntado el ${when(x.t)}${x.l === 'en' ? ', en inglés' : ''}${old ? ', ya tenía invitación' : ''}` }));
    acts.append(act(old ? 'Reenviar' : 'Invitar', () => invite([m])), act('Descartar', b => sure(b, async () => { if (busy) return; busy = true; paint(); try { mine((await goo('descartar', { correo: m })).lista); say(`${m} fuera de la lista de espera.`); } catch (e) { say(why(e)); } busy = false; paint(); }))); row.append(info, acts); return row;
  }));
}
function sure(b, fn) { if (b.classList.contains('sure')) return fn(); const t = b.textContent; b.classList.add('sure'); b.textContent = '¿Seguro?'; setTimeout(() => { b.classList.remove('sure'); b.textContent = t; }, 4000); }
$('#allIn').onclick = e => sure(e.currentTarget, () => invite(Object.keys(espera)));
function paint() {
  if (!data) return; book(); queue(); const all = Object.entries(data.d.gente).sort((a, b) => (b[1].fecha || '').localeCompare(a[1].fecha || '') || a[0].localeCompare(b[0])); $('#addBtn').disabled = busy; $('#count').textContent = all.length === 1 ? '1 invitado' : `${all.length} invitados`;
  $('#people').replaceChildren(...all.map(([m, g]) => {
    const row = el('div', { className: 'person' }), info = el('div'), acts = el('div', { className: 'acts' }), live = data.live.has(g.id), day = g.fecha ? new Date(g.fecha + 'T12:00').toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    info.append(el('b', { textContent: m }), el('small', { textContent: [g.codigo, day, live ? '' : 'pendiente de publicar', g.enviado ? 'enviada el ' + new Date(g.enviado).toLocaleString('es', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }) : ''].filter(Boolean).join(', ') })); const H = sesion && data.d.historial; if (H) { const t = downs(H[m]); info.append(el('small', { className: t ? 'got' : '', textContent: t ? 'Descargado: ' + t : 'Sin descargar' })); }
    const act = (label, fn) => { const b = el('button', { type: 'button', className: 'act', textContent: label, disabled: busy }); b.setAttribute('aria-label', `${label}, ${m}`); b.onclick = () => fn(b); return b; };
    if (!live) acts.append(act('Publicar', () => run('Publica accesos', () => {}, 'Publicado.')));
    if (sesion) acts.append(act(g.enviado ? 'Reenviar' : 'Enviar invitación', () => mail([m])));
    acts.append(act('Copiar mensaje', async b => { try { await navigator.clipboard.writeText(text(g)); b.textContent = 'Copiado'; } catch { say(text(g)); } setTimeout(() => b.textContent = 'Copiar mensaje', 1500); }));
    if (!sesion) acts.append(act('Abrir correo', () => { location.href = `mailto:${encodeURIComponent(m)}?subject=${encodeURIComponent('Prueba Quimera')}&body=${encodeURIComponent(text(g).replace(/\n/g, '\r\n'))}`; }));
    acts.append(act('Quitar', b => { if (b.classList.contains('sure')) return run('Quita una invitación', p => { delete p[m]; }, `${m} ya no puede entrar.`); b.classList.add('sure'); b.textContent = '¿Seguro?'; setTimeout(() => { b.classList.remove('sure'); b.textContent = 'Quitar'; }, 4000); }));
    row.append(info, acts); return row;
  }));
}
async function invite(list) {   // añade a quien falte y manda el correo a todos
  const fresh = list.filter(m => !Object.hasOwn(data.d.gente, m)), n = new Date(), day = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
  if (fresh.length && !await run('Añade invitaciones', p => { for (const m of fresh) p[m] ??= { codigo: newCode(), fecha: day }; }, sesion ? 'Añadido.' : 'Listo. Ahora mándale el mensaje con Copiar mensaje o Abrir correo.')) return false; if (sesion) await mail(list); return true;
}
$('#add').onsubmit = async e => {
  e.preventDefault(); const list = [...new Set($('#mail').value.toLowerCase().split(/[\s,;]+/).filter(Boolean))], bad = list.find(m => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m));
  if (!list.length) return say('Escribe un correo.'); if (bad) return say(`Este correo no parece correcto: ${bad}`); const dup = list.filter(m => Object.hasOwn(data.d.gente, m)), fresh = list.filter(m => !dup.includes(m)); if (!fresh.length && sesion) { $('#mail').value = ''; return mail(list); } if (!fresh.length) return say(list.length === 1 ? 'Ya estaba en la lista.' : 'Ya estaban todos en la lista.');
  if (await invite(list)) $('#mail').value = '';
};
function open_() { $('#delay').textContent = sesion ? 'Al invitar a alguien le llega un correo desde tu cuenta, y su invitación funciona al momento.' : 'Una invitación nueva tarda alrededor de un minuto en funcionar.'; $('#source').textContent = sesion ? '' : 'Lista de respaldo. Aquí no salen las personas invitadas entrando con tu correo.'; $('#login').hidden = true; $('#panel').hidden = $('#out').hidden = false; paint(); }
async function enter(t) { token = t; const [p, a] = await Promise.all([read(LISTA), read(ACCESO)]); data = { d: p.json, live: new Set(Object.keys(a.json.entradas)) }; open_(); }
const forget = () => { try { for (const s of [localStorage, sessionStorage]) for (const k of ['quimera-llave', 'quimera-sesion']) s.removeItem(k); } catch {} };
$('#enter').onsubmit = async e => {
  e.preventDefault(); const t = $('#token').value.trim(), b = $('#enter .main'); if (!t) return $('#loginError').textContent = 'Pega tu llave.'; b.disabled = true; $('#loginError').textContent = '';
  try { await enter(t); $('#token').value = ''; try { ($('#keep').checked ? localStorage : sessionStorage).setItem('quimera-llave', t); } catch {} } catch (x) { token = ''; $('#loginError').textContent = why(x); } b.disabled = false;
};
let reto = '', asked = 0; const device = () => { try { return localStorage.getItem('quimera-equipo') || ''; } catch { return ''; } };
const mailError = t => $('#mailError').textContent = t;
$('#ask').onsubmit = async e => {
  e.preventDefault(); const m = $('#owner').value.trim(), b = $('#ask .main'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) return mailError('Escribe tu correo.'); const left = Math.ceil((asked + 45000 - Date.now()) / 1000); if (left > 0) return mailError(`Espera ${left} segundos para pedir otro código.`); b.disabled = true; mailError('');
  try { reto = (await goo('pedir', { correo: m, equipo: device() })).reto; asked = Date.now(); $('#sent').textContent = `Si ${m} es el correo del dueño, le llegará un código enseguida. Vale 10 minutos. Mira también en spam.`; $('#ask').hidden = true; $('#confirm').hidden = false; $('#pin').value = ''; $('#pin').focus(); } catch (x) { mailError(why(x)); } b.disabled = false;
};
$('#again').onclick = () => { mailError(''); $('#confirm').hidden = true; $('#ask').hidden = false; $('#owner').focus(); };
$('#confirm').onsubmit = async e => {
  e.preventDefault(); const c = $('#pin').value.replace(/\D/g, ''), keep = $('#keepMail').checked, b = $('#confirm .main'); if (c.length !== 8) return mailError('El código tiene 8 cifras.'); b.disabled = true; mailError('');
  try { const r = await goo('entrar', { reto, codigo: c, recordar: keep, equipo: device() }); sesion = r.sesion; if (r.equipo) try { localStorage.setItem('quimera-equipo', r.equipo); } catch {} mine(r.lista); try { (keep ? localStorage : sessionStorage).setItem('quimera-sesion', sesion); } catch {} open_(); } catch (x) { mailError(why(x)); } b.disabled = false;
};
$('#out').onclick = async () => { $('#out').disabled = true; if (sesion) try { await goo('salir'); } catch {} forget(); location.reload(); };
(async () => {
  const saved = k => { try { return sessionStorage.getItem(k) || localStorage.getItem(k) || ''; } catch { return ''; } }, t = saved('quimera-llave');
  $('#byMail').hidden = !CORREO; $('#byKey').open = !CORREO;
  if (CORREO && (sesion = saved('quimera-sesion'))) try { mine((await goo('leer')).lista); return open_(); } catch (x) { sesion = ''; if (x.code === 'sesion') forget(); else mailError(why(x)); }
  if (t) try { return await enter(t); } catch (x) { token = ''; $('#byKey').open = true; $('#loginError').textContent = why(x); if (x.code === 401) forget(); }
  $('#login').hidden = false;
})();
