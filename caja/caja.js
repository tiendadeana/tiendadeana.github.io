'use strict';
{
const $ = i => document.getElementById(i), T = window.TIENDA, R = Object.fromEntries(T.ropa.map(r => [r.k, r]));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const red = n => Math.round((n + Number.EPSILON) * 100) / 100, pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const $$ = n => { n = red(n); const a = Math.abs(n); return (n < 0 ? '-' : '') + '$' + a.toLocaleString('en-US', {minimumFractionDigits: a % 1 ? 2 : 0, maximumFractionDigits: 2}); };
/* acepta 7.50, 7,50, $7 y vacío (null). Lo que no es número devuelve NaN */
const num = v => { v = String(v ?? '').trim().replace(/[$\s]/g, ''); if (!v) return null; if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(v)) v = v.replace(/,/g, ''); else v = v.replace(',', '.'); return /^\d*\.?\d+$|^\d+\.$/.test(v) ? red(+v) : NaN; };
const hoy = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }, fecha = f => f ? f.split('-').reverse().join('/') : '';
let tA; const aviso = t => { const a = $('aviso'); (document.querySelector('dialog[open]') || document.body).appendChild(a); a.textContent = t; requestAnimationFrame(() => a.classList.add('si')); clearTimeout(tA); tA = setTimeout(() => a.classList.remove('si'), 2600); };

/* ---------- guardado cifrado en este equipo ---------- */
const b64 = u => { let s = ''; u = new Uint8Array(u); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const db = f => new Promise((si, no) => { const o = indexedDB.open('caja-ana', 1); o.onupgradeneeded = () => o.result.createObjectStore('c'); o.onerror = () => no(o.error); o.onsuccess = () => { const t = o.result.transaction('c', 'readwrite'), q = f(t.objectStore('c')); t.oncomplete = () => { o.result.close(); si(q.result); }; t.onerror = () => no(t.error); }; });
const llave = async (c, s) => crypto.subtle.deriveKey({name: 'PBKDF2', hash: 'SHA-256', salt: s, iterations: 400000}, await crypto.subtle.importKey('raw', new TextEncoder().encode(c), 'PBKDF2', false, ['deriveKey']), {name: 'AES-GCM', length: 256}, false, ['encrypt', 'decrypt']);
let K = null, SAL = null, D = null, cola = Promise.resolve();
async function cifra(d) { const iv = crypto.getRandomValues(new Uint8Array(12)); return {caja: 1, s: b64(SAL), iv: b64(iv), d: b64(await crypto.subtle.encrypt({name: 'AES-GCM', iv}, K, new TextEncoder().encode(JSON.stringify(d))))}; }
async function descifra(p, c) { const s = un64(p.s), k = await llave(c, s); const d = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: un64(p.iv)}, k, un64(p.d)))); return {d, k, s}; }
const guarda = () => cola = cola.then(async () => { if (!D) return; const p = await cifra(D); await db(o => o.put(p, 'd')); }).catch(() => aviso('No se pudo guardar. Revisa el espacio del celular.'));

/* ---------- entrada ---------- */
let modo = 'crear', copia = null;
async function puerta() {
  const p = copia || await db(o => o.get('d')); modo = p ? 'abrir' : 'crear';
  $('caja').hidden = true; $('puerta').hidden = false; $('pC').value = $('pC2').value = ''; $('pE').textContent = '';
  $('pT').textContent = copia ? 'Escribe la clave que tenía esa copia.' : p ? 'Aquí están tus costos, tus ventas y lo que te deben.' : 'Crea una clave de 6 números o más. Solo con ella se ven tus cuentas, y no se puede recuperar: apúntala.';
  $('pL').textContent = p ? 'Tu clave' : 'Clave nueva'; $('pR').hidden = !!p; $('pC').autocomplete = p ? 'current-password' : 'new-password'; $('pB').textContent = p ? 'Entrar' : 'Crear mi caja'; $('pI').hidden = !!copia; $('pC').focus();
}
$('pF').onsubmit = async e => {
  e.preventDefault(); const c = $('pC').value.trim(), b = $('pB'), t = b.textContent; $('pE').textContent = '';
  if (modo === 'crear') { if (!/^\d{6,}$/.test(c)) return $('pE').textContent = 'Usa solo números, mínimo 6.'; if (c !== $('pC2').value.trim()) return $('pE').textContent = 'Las dos claves no son iguales.'; }
  b.disabled = true; b.textContent = 'Abriendo…';
  try {
    if (modo === 'crear') { SAL = crypto.getRandomValues(new Uint8Array(16)); K = await llave(c, SAL); D = {v: 1, ropa: [], vistas: []}; }
    else { const p = copia || await db(o => o.get('d')), r = await descifra(p, c); D = r.d; K = r.k; SAL = r.s; if (copia) { copia = null; aviso('Copia abierta'); } }
    nuevas(); await guarda(); navigator.storage?.persist?.(); $('puerta').hidden = true; $('caja').hidden = false; pinta(); scrollTo(0, 0);
  } catch (x) { $('pE').textContent = 'Esa clave no es.'; $('pC').select(); }
  b.disabled = false; b.textContent = t;
};
const cierra = async () => { await cola; D = K = null; document.querySelectorAll('dialog[open]').forEach(d => d.close()); $('lis').innerHTML = $('res').innerHTML = ''; puerta(); };
$('xB').onclick = cierra; let fuera = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) fuera = Date.now(); else if (D && fuera && Date.now() - fuera > 6e5) cierra(); });
/* las prendas publicadas en la tienda entran solas; una que Ana borró no vuelve */
function nuevas() { for (const r of T.ropa) if (!D.vistas.includes(r.k)) { D.vistas.push(r.k); D.ropa.push({id: r.k, k: r.k, n: r.n, t: r.tt || '', costo: null, precio: r.p, venta: null}); } }

/* ---------- cuentas ---------- */
const pago = v => red(v.abonos.reduce((t, a) => t + a.m, 0)), debe = r => r.venta ? Math.max(0, red(r.venta.precio - pago(r.venta))) : 0;
const gana = r => { const p = r.venta ? r.venta.precio : r.precio; return p == null || r.costo == null ? null : red(p - r.costo); };
function cuentas(L) {
  const s = (a, f) => red(a.reduce((t, r) => t + (f(r) || 0), 0)), q = L.filter(r => !r.venta), v = L.filter(r => r.venta);
  const c = {hay: q.length, invertido: s(L, r => r.costo), enCosto: s(q, r => r.costo), enPrecio: s(q, r => r.precio), vendidas: v.length, vendido: s(v, r => r.venta.precio), cobrado: s(v, r => pago(r.venta)), deben: s(v, debe), ganaVendido: s(v, gana), ganaFalta: s(q, gana), sinCosto: L.filter(r => r.costo == null).length, sinPrecio: q.filter(r => r.precio == null).length, deudas: v.filter(debe).length};
  c.recoger = red(c.deben + c.enPrecio); return c;
}

/* ---------- pantalla ---------- */
let fil = 'Todas'; const FI = {Todas: () => 1, 'Por vender': r => !r.venta, Vendidas: r => r.venta, 'Me deben': r => debe(r) > 0, 'Sin costo': r => r.costo == null};
const foto = r => r.f ? `<img class="p" src="${r.f}" alt="">` : r.k && R[r.k] ? `<img src="../img/n/p/${r.k}-s.webp" alt="">` : esc((r.n || '?')[0]);
const cls = n => n < 0 ? 'neg' : 'pos';
function pinta() {
  const c = cuentas(D.ropa), pc = c.invertido ? Math.min(100, c.cobrado / c.invertido * 100) : 0;
  $('res').innerHTML = `<div class="gr"><span>Te falta por recoger</span><b class="num">${$$(c.recoger)}</b></div>
  <div class="par"><div><span>De ${pl(c.hay, 'prenda', 'prendas')} sin vender</span><b>${$$(c.enPrecio)}</b></div><div><span>${c.deudas ? `Te ${c.deudas === 1 ? 'debe 1 clienta' : `deben por ${c.deudas} prendas`}` : 'Nadie te debe'}</span><b${c.deudas ? ' class="deb"' : ''}>${$$(c.deben)}</b></div></div>
  ${c.sinPrecio ? `<p class="d" style="margin-top:10px;color:var(--s)">No cuenta ${pl(c.sinPrecio, 'prenda que no tiene', 'prendas que no tienen')} precio.</p>` : ''}
  ${c.sinCosto ? `<div class="falta"><p>${c.sinCosto === D.ropa.length ? 'Pon cuánto te costó cada prenda y aquí sale tu ganancia.' : `Falta el costo de ${pl(c.sinCosto, 'prenda', 'prendas')}. La ganancia solo cuenta las que ya lo tienen.`}</p><button class="bt" data-costos>Poner los costos</button></div>` : ''}
  ${c.invertido ? `<div class="rec"><p>Ya recuperaste <strong>${$$(c.cobrado)}</strong> de <strong>${$$(c.invertido)}</strong> que invertiste.</p><div class="bar" role="img" aria-label="${Math.round(pc)} por ciento recuperado"><i style="width:${pc}%"></i></div></div>` : ''}
  <div class="cu par"><div><span>Tienes en inventario<small>${pl(c.hay, 'prenda', 'prendas')}, a lo que te costó</small></span><b>${c.sinCosto === D.ropa.length ? 'Sin costos' : $$(c.enCosto)}</b></div>
  <div><span>Has vendido<small>${pl(c.vendidas, 'prenda', 'prendas')}</small></span><b>${$$(c.vendido)}</b></div>
  <div><span>Ganancia de lo vendido</span><b class="${cls(c.ganaVendido)}">${$$(c.ganaVendido)}</b></div>
  <div><span>Ganancia que falta<small>Si vendes todo al precio que pusiste</small></span><b class="${c.sinCosto === D.ropa.length ? '' : cls(c.ganaFalta)}">${c.sinCosto === D.ropa.length ? 'Sin costos' : $$(c.ganaFalta)}</b></div></div>`;
  if (!D.ropa.some(FI[fil])) fil = 'Todas';
  $('fil').innerHTML = Object.entries(FI).map(([n, f]) => [n, D.ropa.filter(f).length]).filter(([n, k]) => k || n === 'Todas').map(([n, k]) => `<button data-f="${n}" aria-pressed="${n === fil}">${n} ${k}</button>`).join('');
  const L = D.ropa.filter(FI[fil]).sort((a, b) => !!a.venta - !!b.venta);
  $('lis').innerHTML = L.map(r => { const g = gana(r), d = debe(r), p = r.venta ? r.venta.precio : r.precio;
    return `<li><button data-id="${esc(r.id)}"><span class="fo">${foto(r)}</span><span><strong>${esc(r.n)}</strong><span class="d">${r.costo == null ? 'Sin costo' : 'Costó ' + $$(r.costo)}${r.t ? ', talla ' + esc(r.t) : ''}</span>${d ? `<span class="d deb"><br>${esc(r.venta.cliente || 'Te')} ${r.venta.cliente ? 'debe' : 'deben'} ${$$(d)}</span>` : ''}</span><span class="g">${p == null ? 'Sin precio' : $$(p)}<small class="${g == null ? '' : cls(g)}">${g == null ? '' : (g < 0 ? 'pierdes ' + $$(-g) : 'ganas ' + $$(g))}</small>${r.venta ? '<small>Vendida</small>' : ''}</span></button></li>`; }).join('') || '<li class="vac">Todavía no hay prendas. Agrega la primera.</li>';
}
$('fil').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { fil = b.dataset.f; const s = $('fil').scrollLeft; pinta(); $('fil').scrollLeft = s; } };
$('lis').onclick = e => { const b = e.target.closest('[data-id]'); if (b) abre(b.dataset.id); };
$('res').onclick = e => { if (e.target.closest('[data-costos]')) costos(); };
$('nB').onclick = () => abre(null);
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) d.close(); }));

/* ---------- una prenda ---------- */
let P = null, esN = false, abrV = false;
function abre(id) { esN = !id; abrV = false; P = id ? structuredClone(D.ropa.find(r => r.id === id)) : {id: 'n' + Date.now().toString(36), n: '', t: '', costo: null, precio: null, venta: null}; ficha(); $('dP').showModal(); $('dP').scrollTop = 0; if (esN) $('iN').focus(); }
const din = (id, l, v, x = '') => `<div><label for="${id}">${l}</label><div class="din"><input id="${id}" inputmode="decimal" value="${v ?? ''}" ${x}></div></div>`;
function ficha() {
  const v = P.venta, d = debe(P);
  $('fP').innerHTML = `<div class="cab"><button type="button" class="fo" id="iF" aria-label="Cambiar la foto">${P.f || P.k ? foto(P) : '<span class="cm">Poner foto</span>'}</button><div><input id="iN" value="${esc(P.n)}" placeholder="Nombre de la prenda" aria-label="Nombre de la prenda" maxlength="60"><input id="iT" value="${esc(P.t)}" placeholder="Talla" aria-label="Talla" maxlength="12"></div><button type="button" class="ic" data-x aria-label="Cerrar sin guardar">×</button></div>
  <div class="dosi">${din('iC', 'Te costó', P.costo)}${v ? din('iV', 'La vendiste en', v.precio) : din('iP', 'La vendes en', P.precio)}</div>
  ${esN ? `<label for="iQ">¿Cuántas iguales tienes?</label><input id="iQ" inputmode="numeric" value="1">` : ''}
  <p class="gan" id="iG"></p>
  ${v ? `<div class="ven"><h3>${d ? `Falta que te ${v.cliente ? 'pague ' + esc(v.cliente) : 'paguen'}: <span class="deb">${$$(d)}</span>` : 'Ya te la pagaron completa'}</h3>
    <ul class="abo">${v.abonos.map((a, i) => `<li><span>${fecha(a.f)}</span><span><b>${$$(a.m)}</b> <button type="button" class="tx" data-qa="${i}">Quitar</button></span></li>`).join('')}</ul>
    ${d ? `<div class="dosi">${din('iA', 'Te dieron', '')}<div><label>&nbsp;</label><button type="button" class="bt bl" id="bA" style="margin:0;min-height:60px">Anotar pago</button></div></div>` : ''}
    <div class="dosi"><div><label for="iL">Clienta</label><input id="iL" value="${esc(v.cliente)}" maxlength="40"></div><div><label for="iW">Su WhatsApp</label><input id="iW" inputmode="tel" value="${esc(v.tel)}" maxlength="16"></div></div>
    ${d && v.tel ? `<a class="bt bl" id="bR" style="display:grid;place-items:center;text-decoration:none" target="_blank" rel="noopener">Recordarle por WhatsApp</a>` : ''}</div>`
  : abrV ? `<div class="ven"><h3>Venta</h3><div class="dosi">${din('vP', 'Precio final', P.precio)}${din('vA', 'Te pagó hoy', P.precio)}</div><div class="dosi"><div><label for="vL">Clienta</label><input id="vL" maxlength="40" placeholder="Opcional"></div><div><label for="vW">Su WhatsApp</label><input id="vW" inputmode="tel" maxlength="16" placeholder="Opcional"></div></div></div>` : ''}
  <p class="mal" id="iE" role="alert"></p>
  <div class="pf"><button class="bt">${abrV && !v ? 'Guardar la venta' : esN ? 'Agregar al inventario' : 'Guardar'}</button>
  ${!v && !esN ? `<button type="button" class="bt bl" id="bV">${abrV ? 'Todavía no la vendí' : 'Marcar como vendida'}</button>` : ''}${v ? '<button type="button" class="bt bl" id="bU">No se vendió, devolver al inventario</button>' : ''}
  ${esN ? '' : '<button type="button" class="tx bor" id="bD">Borrar esta prenda</button>'}</div>`;
  viva();
}
function lee() { /* pasa lo escrito a P; devuelve el error o '' */
  P.n = $('iN').value.trim(); P.t = $('iT').value.trim(); const c = num($('iC').value); if (Number.isNaN(c)) return 'El costo tiene que ser un número.'; P.costo = c;
  if (P.venta) { const p = num($('iV').value); if (p == null || Number.isNaN(p)) return 'Pon en cuánto la vendiste.'; if (p < pago(P.venta)) return `Ya te pagaron ${$$(pago(P.venta))}: el precio no puede ser menor.`; P.venta.precio = p; P.venta.cliente = $('iL').value.trim(); P.venta.tel = $('iW').value.trim(); }
  else { const p = num($('iP').value); if (Number.isNaN(p)) return 'El precio tiene que ser un número.'; P.precio = p; }
  return P.n ? '' : 'Ponle un nombre a la prenda.';
}
function viva() {
  const c = num($('iC').value), p = num(($('vP') || $('iV') || $('iP')).value), g = c == null || p == null || Number.isNaN(c) || Number.isNaN(p) ? null : red(p - c);
  $('iG').innerHTML = g == null ? (c == null ? 'Pon el costo para ver tu ganancia.' : 'Pon el precio para ver tu ganancia.') : g < 0 ? `Pierdes <b class="neg">${$$(-g)}</b>` : `Ganas <b class="pos">${$$(g)}</b>${c ? `, el ${Math.round(g / c * 100)}% de lo que te costó` : ''}`;
  const r = $('bR'); if (r) { let t = P.venta.tel.replace(/\D/g, ''); if (t.length <= 8) t = '507' + t; r.href = `https://wa.me/${t}?text=${encodeURIComponent(`Hola${P.venta.cliente ? ' ' + P.venta.cliente : ''}, te escribo por la prenda "${P.n}". Quedan pendientes ${$$(debe(P))}. ¿Cuándo te queda bien? Gracias.`)}`; }
}
$('fP').addEventListener('input', e => { if (e.target.id === 'vP' && !$('vA').dataset.m) $('vA').value = e.target.value; if (e.target.id === 'vA') e.target.dataset.m = 1; viva(); });
const mete = q => { const i = D.ropa.findIndex(r => r.id === P.id); if (i < 0) D.ropa.unshift(...Array.from({length: q || 1}, (_, n) => ({...structuredClone(P), id: P.id + (n ? '-' + n : '')}))); else D.ropa[i] = structuredClone(P); guarda(); pinta(); };
$('fP').onsubmit = e => {
  e.preventDefault(); let er = lee(), q = 1; if (!er && esN) { q = num($('iQ').value); if (!Number.isInteger(q) || q < 1 || q > 50) er = 'Pon cuántas tienes, de 1 a 50.'; }
  if (!er && abrV && !P.venta) { const p = num($('vP').value), a = num($('vA').value) ?? 0; if (p == null || Number.isNaN(p)) er = 'Pon el precio final.'; else if (Number.isNaN(a) || a > p) er = 'Lo que te pagó no puede ser más que el precio.'; else P.venta = {precio: p, fecha: hoy(), cliente: $('vL').value.trim(), tel: $('vW').value.trim(), abonos: a ? [{f: hoy(), m: a}] : []}; }
  if (er) return $('iE').textContent = er; const vendi = abrV; mete(q); $('dP').close(); aviso(vendi ? 'Venta anotada' : esN ? (q > 1 ? `${q} prendas agregadas` : 'Prenda agregada') : 'Guardado');
};
let seg = 0;
$('fP').onclick = e => {
  const id = e.target.closest('button')?.id, qa = e.target.closest('[data-qa]');
  if (id === 'iF') $('ff').click();
  if (id === 'bV') { const x = lee(); if (x) return $('iE').textContent = x; abrV = !abrV; ficha(); if (abrV) $('vP').focus(); }
  if (id === 'bA') { const x = lee(), a = num($('iA').value); if (x) return $('iE').textContent = x; if (!a || Number.isNaN(a) || a > debe(P)) return $('iE').textContent = `Pon un número entre $0.01 y ${$$(debe(P))}.`; P.venta.abonos.push({f: hoy(), m: a}); mete(); ficha(); aviso('Pago anotado'); }
  if (qa) { const x = lee(); if (x) return $('iE').textContent = x; P.venta.abonos.splice(+qa.dataset.qa, 1); mete(); ficha(); aviso('Pago quitado'); }
  if (id === 'bU') { if (P.venta.abonos.length && !confirm(`Se borra la venta y ${$$(pago(P.venta))} que ya te habían pagado. ¿Seguro?`)) return; P.precio ??= P.venta.precio; P.venta = null; mete(); ficha(); aviso('Volvió al inventario'); }
  if (id === 'bD') { if (Date.now() - seg > 4000) { seg = Date.now(); $('bD').textContent = 'Toca otra vez para borrarla'; return; } D.ropa = D.ropa.filter(r => r.id !== P.id); guarda(); pinta(); $('dP').close(); aviso('Prenda borrada'); }
};
$('ff').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const b = await createImageBitmap(f), k = Math.min(1, 480 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); lee(); P.f = c.toDataURL('image/jpeg', .8); $('iF').innerHTML = foto(P); } catch (x) { aviso('Esa foto no se pudo abrir'); } };

/* ---------- poner costos uno por uno ---------- */
let LC = [], ic = 0;
function costos() { LC = D.ropa.filter(r => r.costo == null).map(r => r.id); ic = 0; uno(); $('dC').showModal(); $('cC').focus(); }
function uno() {
  const r = D.ropa.find(x => x.id === LC[ic]);
  $('fC').innerHTML = `<div class="lh"><span>${ic + 1} de ${LC.length}</span><button type="button" class="ic" data-x aria-label="Cerrar">×</button></div><div class="fo">${foto(r)}</div><h2>${esc(r.n)}</h2><label for="cC">¿Cuánto te costó?</label><div class="din"><input id="cC" inputmode="decimal" enterkeyhint="next"></div><p class="mal" id="cE" role="alert"></p><button class="bt">${ic + 1 < LC.length ? 'Guardar y seguir' : 'Guardar y terminar'}</button><button type="button" class="tx" id="cS">No me acuerdo, saltar</button>`;
}
const sigue = () => { if (++ic < LC.length) { uno(); $('cC').focus(); } else { $('dC').close(); aviso('Listo'); } };
$('fC').onsubmit = e => { e.preventDefault(); const c = num($('cC').value); if (c == null || Number.isNaN(c)) return $('cE').textContent = 'Escribe un número. Si fue regalo, pon 0.'; D.ropa.find(x => x.id === LC[ic]).costo = c; guarda(); pinta(); sigue(); };
$('fC').addEventListener('click', e => { if (e.target.id === 'cS') sigue(); });

/* ---------- copias, Excel y clave ---------- */
$('mB').onclick = () => $('dM').showModal();
function baja(b, n) { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); }
$('m1').onclick = async () => { const f = new File([JSON.stringify(await cifra(D))], `Caja de Ana ${hoy()}.txt`, {type: 'text/plain'}); if (/Android|iPhone|iPad/.test(navigator.userAgent) && navigator.canShare?.({files: [f]})) { try { await navigator.share({files: [f]}); } catch (e) {} } else { baja(f, f.name); aviso('Copia descargada'); } };
$('m2').onclick = $('pI').onclick = () => $('fi').click();
$('fi').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const p = JSON.parse(await f.text()); if (!p.caja || !p.d) throw 0; if ((D || await db(o => o.get('d'))) && !confirm('La copia reemplaza las cuentas que hay en este equipo. ¿Seguir?')) return; copia = p; await cierra(); } catch (x) { aviso('Ese archivo no es una copia de la caja'); } };
$('m3').onclick = () => { const q = v => `"${String(v ?? '').replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`, n = v => v ?? '', H = ['Prenda', 'Talla', 'Costo', 'Precio', 'Estado', 'Vendida en', 'Fecha', 'Clienta', 'Pagado', 'Debe', 'Ganancia'];
  const F = D.ropa.map(r => { const v = r.venta; return [q(r.n), q(r.t), n(r.costo), n(r.precio), v ? 'Vendida' : 'Por vender', v ? v.precio : '', v ? v.fecha : '', q(v?.cliente), v ? pago(v) : '', v ? debe(r) : '', n(gana(r))].join(','); });
  baja(new Blob(['\ufeff' + [H.join(','), ...F].join('\r\n')], {type: 'text/csv'}), `Caja de Ana ${hoy()}.csv`); aviso('Descargado'); };
$('m4').onclick = async () => { const c = prompt('Clave nueva (6 números o más):'); if (c == null) return; if (!/^\d{6,}$/.test(c)) return aviso('Usa solo números, mínimo 6'); if (prompt('Escríbela otra vez:') !== c) return aviso('No son iguales. No se cambió'); await cola; const s = crypto.getRandomValues(new Uint8Array(16)), k = await llave(c, s); SAL = s; K = k; await guarda(); $('dM').close(); aviso('Clave cambiada'); };
puerta();
}
