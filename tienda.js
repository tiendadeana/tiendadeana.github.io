{
const D = window.TIENDA, $ = id => document.getElementById(id), R = Object.fromEntries(D.ropa.map(r => [r.k, r]));
const COL = {rosa:'#F7A8BE', naranja:'#FF8142', lila:'#B9A7F0', mostaza:'#F7B92B', rojo:'#EC4A32', celeste:'#78C8DA'};
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, WEB = 'https://tiendadeana.github.io/';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pre = r => r.p == null ? 'Consultar' : '$' + (Number.isInteger(r.p) ? r.p : r.p.toFixed(2));
const talla = r => r.tt ? 'Talla ' + r.tt : 'Pregunta la talla', foto = (k, s) => `img/n/p/${k}${s ? '-s' : ''}.webp`;
const lim = (v, a, b) => Math.min(b, Math.max(a, v));
const wa = t => `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(t)}`;
const linea = r => `• ${r.n} (${r.tt ? "talla " + r.tt : "sin talla anotada"}): ${r.p == null ? '¿qué precio tiene?' : pre(r)}\n${WEB}p/${r.k}/`;
const aviso = t => { const a = $('aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('ver'), 2200); };

/* ---------- giro 360: dibuja los cuadros en un lienzo ---------- */
class Giro {
  constructor(fig, r) {
    this.fig = fig; this.n = r.giro; this.k = r.k; this.f = []; this.i = -1; this.mano = 0; this.base = 0;
    this.cv = fig.appendChild(document.createElement('canvas')); this.cx = this.cv.getContext('2d');
    let x0 = null, m0 = 0;
    fig.addEventListener('pointerdown', e => { x0 = e.clientX; m0 = this.mano; this.auto = false; this.cargar(); fig.setPointerCapture(e.pointerId); });
    fig.addEventListener('pointermove', e => { if (x0 == null || fig.closest('.zoom')) return; this.mano = m0 - (e.clientX - x0) / Math.max(120, fig.clientWidth) * this.n * .9; this.pinta(); });
    const fin = () => { x0 = null; }; fig.addEventListener('pointerup', fin); fig.addEventListener('pointercancel', fin);
  }
  cargar() {
    if (this.p) return this.p; const orden = [];
    for (const s of [8, 4, 2, 1]) for (let i = 0; i < this.n; i += s) if (!orden.includes(i)) orden.push(i);
    const uno = async () => { while (orden.length) { const i = orden.shift(), im = new Image(); im.src = `img/n/s/${this.k}/${String(i).padStart(2, '0')}.webp`;
      try { await im.decode(); this.f[i] = im; if (this.f[0]) this.pinta(true); } catch (e) {} } };
    return this.p = Promise.all([uno(), uno(), uno(), uno()]);
  }
  pinta(fuerza) {
    const n = this.n; let i = ((Math.round(this.base + this.mano) % n) + n) % n;
    for (let d = 0; d < n && !this.f[i]; d++) { const a = (i + d) % n, b = (i - d + n) % n; if (this.f[a]) i = a; else if (this.f[b]) i = b; }
    const im = this.f[i]; if (!im || (i === this.i && !fuerza)) return; this.i = i;
    if (this.cv.width !== im.naturalWidth) { this.cv.width = im.naturalWidth; this.cv.height = im.naturalHeight; }
    this.cx.clearRect(0, 0, this.cv.width, this.cv.height); this.cx.drawImage(im, 0, 0); this.fig.classList.add('gira');
  }
  vuelta(ms) { this.auto = true; const t0 = performance.now(), paso = t => { if (!this.auto) return; const q = lim((t - t0) / ms, 0, 1); this.mano = (1 - (1 - q) ** 2.2) * (this.n - 1); this.pinta(); if (q < 1) requestAnimationFrame(paso); else { this.mano = 0; this.pinta(); this.auto = false; } }; requestAnimationFrame(paso); }
}

/* ---------- bolsa ---------- */
let bolsa = []; try { bolsa = JSON.parse(localStorage.getItem('bolsa-ana') || '[]').filter(k => R[k] && !R[k].vendido); } catch (e) {}
const en = k => bolsa.includes(k);
function guardar() { try { localStorage.setItem('bolsa-ana', JSON.stringify(bolsa)); } catch (e) {} pintaBolsa(); marcas(); }
function vuela(img) {
  if (quieto || !img || !img.getBoundingClientRect().width) return; const a = img.getBoundingClientRect(), b = $('bBolsa').getBoundingClientRect(), c = img.cloneNode();
  c.removeAttribute('width'); c.removeAttribute('height'); c.className = 'vuela'; c.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;object-fit:contain`;
  (document.querySelector('dialog[open]') || document.body).appendChild(c);
  const dx = b.left + 22 - a.left - a.width / 2, dy = b.top + 22 - a.top - a.height / 2;
  c.animate([{transform:'none'}, {transform:`translate(${dx * .35}px,${dy * .5 - 40}px) scale(.6) rotate(-8deg)`, offset:.45}, {transform:`translate(${dx}px,${dy}px) scale(.05) rotate(20deg)`, opacity:.6}], {duration:650, easing:'cubic-bezier(.5,0,.4,1)'}).onfinish = () => c.remove();
}
function poner(ks, img) { const nu = ks.filter(k => !en(k)); bolsa.push(...nu); if (nu.length) { vuela(img); aviso(nu.length > 1 ? 'Las dos están en tu bolsa' : 'Está en tu bolsa'); const b = $('bBolsa'); b.classList.remove('salta'); setTimeout(() => b.classList.add('salta'), quieto ? 0 : 560); } guardar(); }
const quitar = k => { bolsa = bolsa.filter(x => x !== k); guardar(); };
const suma = ks => ks.reduce((t, k) => t + (R[k].p || 0), 0), falta = ks => ks.some(k => R[k].p == null);
function pintaBolsa() {
  const n = bolsa.length; $('nBolsa').textContent = n; $('nBolsa').hidden = !n; $('bP').hidden = !n;
  $('bL').innerHTML = n ? bolsa.map(k => { const r = R[k]; return `<div class="li"><div class="m" style="--c:${COL[r.col[0]]}"><img src="${foto(k, 1)}" alt=""></div><div><strong>${esc(r.n)}</strong><span>${esc(talla(r))}, ${pre(r)}</span></div><button data-q="${k}" aria-label="Quitar ${esc(r.n)}">Quitar</button></div>`; }).join('') : '<div class="va">Todavía no has guardado nada.<br><button class="bt" data-cl>Ver el clóset</button></div>';
  $('bN').textContent = n === 1 ? '1 prenda' : n + ' prendas'; $('bS').textContent = '$' + suma(bolsa) + (falta(bolsa) ? ' +' : '');
  $('bW').href = wa(`Hola Ana, quiero estas prendas:\n\n${bolsa.map(k => linea(R[k])).join('\n\n')}\n\nTotal: $${suma(bolsa)}${falta(bolsa) ? ' más lo que está por confirmar' : ''}. ¿Siguen disponibles?`);
}
$('bL').onclick = e => { const q = e.target.closest('[data-q]'); if (q) quitar(q.dataset.q); if (e.target.closest('[data-cl]')) { $('bolsa').close(); $('closet').scrollIntoView(); } };
$('bBolsa').onclick = () => $('bolsa').showModal(); $('bX').onclick = () => $('bolsa').close();
$('bolsa').onclick = e => { if (e.target === $('bolsa')) $('bolsa').close(); };

/* ---------- desfile ---------- */
const des = $('desfile'), esce = $('escena'), S = D.desfile.filter(s => !R[s.k].vendido || s.k === D.desfile[0].k); des.style.setProperty('--n', S.length);
S.forEach((s, i) => {
  const r = R[s.k]; let e = esce.querySelector(`[data-i="${i}"]`);
  if (!e) { e = document.createElement('div'); e.className = 'esc'; e.dataset.i = i; e.style.cssText = `--c:${COL[s.col]};transform:translateY(-101%)`;
    e.innerHTML = `<div class="pap" style="transform:translateY(101%)"><div class="den"><div class="pal" aria-hidden="true"><span class="gr">${s.w}</span></div><figure class="fig"><img data-src="${foto(s.k)}" alt="${esc(r.n)}" draggable="false"></figure></div></div><div class="rollo"></div>`; esce.appendChild(e); }
  s.e = e; s.pap = e.querySelector('.pap'); s.fig = e.querySelector('.fig'); s.img = s.fig.querySelector('img'); s.img.draggable = false;
  const den = e.querySelector('.den'), gr = e.querySelector('.gr');
  den.insertAdjacentHTML('beforeend', `<div class="eti"><button data-a="${s.k}"><b>${pre(r)}</b><span>${esc(talla(r))}</span><i></i></button></div><div class="pie"><div><h2>${esc(r.n)}</h2><p>${r.giro ? 'Arrástrala para girarla' : esc(r.d)}</p></div><button class="bt" data-v="${s.k}">Ver</button></div>`);
  s.eti = e.querySelector('.eti'); s.gr = gr; if (r.giro) s.giro = new Giro(s.fig, r);
});
const pts = document.createElement('div'); pts.id = 'puntos'; pts.innerHTML = S.map((s, i) => `<button data-p="${i}" aria-label="Ir a ${esc(R[s.k].n)}" style="--c:${COL[s.col]}"><i></i></button>`).join(''); esce.appendChild(pts);
let vh = 1, UN = 1, act = -1, ult = 0, ang = 0, va = 0, vivo = false;
function medir() {
  const p = document.createElement('div'); p.style.cssText = 'position:absolute;height:100svh;visibility:hidden'; document.body.appendChild(p); vh = p.offsetHeight || innerHeight; p.remove(); UN = vh * 1.35;
  const W = document.documentElement.clientWidth, an = W >= 760;
  S.forEach(s => { s.gr.style.fontSize = '100px'; s.gr.style.display = 'inline-block'; const w = s.gr.offsetWidth; s.gr.style.display = '';
    const fs = Math.min((W * (an ? .8 : .93)) / w * 100, vh * (an ? .5 : .27)); s.gr.style.fontSize = fs + 'px';
    const extra = s === S[0] && !an ? 34 : 0; s.e.style.setProperty('--sup', Math.round(112 + 78 + extra + fs * (an ? .5 : .60)) + 'px'); s.e.style.setProperty('--cu', Math.round(vh * (an ? .3 : .36)) + 'px'); });
}
function carga(s) { if (!s) return; if (s.img.dataset.src) { s.img.src = s.img.dataset.src; delete s.img.dataset.src; } if (s.giro) s.giro.cargar(); }
function cuadro() {
  const y = scrollY, t = lim(y / UN, 0, S.length), dentro = y < des.offsetHeight, bajo = y > des.offsetHeight - 70;
  $('cab').classList.toggle('solido', bajo); document.body.classList.toggle('pas', t > .6);
  if (dentro) {
    let a = 0;
    S.forEach((s, i) => { const q = i ? lim((t - i + .3) / .3, 0, 1) : 1, z = 1 - (1 - q) ** 1.6;
      if (i && s.q !== z) { s.q = z; s.e.style.transform = `translateY(${(z - 1) * 101}%)`; s.pap.style.transform = `translateY(${(1 - z) * 101}%)`; s.e.lastElementChild.style.opacity = z > .995 ? 0 : 1; }
      if (q > .5) a = i; });
    const s = S[a], q = lim((t - a) / .7, 0, 1);
    if (s.giro) { if (!s.giro.auto) { s.giro.base = q * (s.giro.n - 1); s.giro.pinta(); } } else s.img.style.transform = `scale(${1 + q * .05})`;
    if (S[a + 1] && q > .8) { const g = S[a + 1].giro; if (g) { g.base = 0; g.pinta(); } }
    if (a !== act) { act = a; S.forEach((x, i) => x.e.classList.toggle('on', i === a)); pts.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-current', i === a)); document.querySelector('meta[name=theme-color]').content = COL[s.col]; carga(s); if (act || y > 4) carga(S[a + 1]); }
    /* la etiqueta cuelga y se mece con el movimiento */
    if (!quieto) { va += lim((y - ult) * .05, -3, 3) - ang * .035; va *= .94; ang = lim(ang + va * .5, -24, 24); S.forEach((x, i) => { if (Math.abs(i - a) < 2) x.eti.style.setProperty('--g', ang.toFixed(2) + 'deg'); }); }
  } else if (act !== -1) { act = -1; document.querySelector('meta[name=theme-color]').content = '#ffffff'; }
  const mov = y !== ult; ult = y;
  if (dentro && (mov || Math.abs(va) + Math.abs(ang) > .06)) requestAnimationFrame(cuadro); else vivo = false;
}
const despierta = () => { if (!vivo) { vivo = true; requestAnimationFrame(cuadro); } };
addEventListener('scroll', despierta, {passive: true});
let anchoAnt = 0; addEventListener('resize', () => { if (innerWidth !== anchoAnt || Math.abs(innerHeight - vh) > 160) { anchoAnt = innerWidth; medir(); despierta(); } });
pts.onclick = e => { const b = e.target.closest('button'); if (b) scrollTo({top: b.dataset.p * UN + (+b.dataset.p ? 2 : 0), behavior: quieto ? 'auto' : 'smooth'}); };
esce.addEventListener('click', e => { const a = e.target.closest('[data-a]'), v = e.target.closest('[data-v]'); if (a) { const k = a.dataset.a; en(k) ? $('bolsa').showModal() : poner([k], S.find(s => s.k === k).img); va -= 5; despierta(); } if (v) abrir(v.dataset.v); });
function marcas() {
  esce.querySelectorAll('.eti button').forEach(b => { b.lastElementChild.textContent = en(b.dataset.a) ? 'En tu bolsa' : 'A la bolsa'; });
  document.querySelectorAll('.pz').forEach(b => { const m = b.querySelector('em'); if (m && !R[b.dataset.k].vendido) m.hidden = !en(b.dataset.k); });
  if (abierta) $('fB1').textContent = en(abierta) ? 'Quitar' : 'A la bolsa'; if (par) pintaPar();
}

/* ---------- combinador ---------- */
let par = null, abierta = null; const tonos = ['celeste', 'mostaza', 'rosa', 'lila', 'naranja', 'rojo'];
const arr = D.arriba.filter(x => !R[x.k].vendido), aba = D.abajo.filter(x => !R[x.k].vendido);
function pintaPar() {
  const ks = [arr[par[0]].k, aba[par[1]].k], [a, b] = ks.map(k => R[k]);
  $('mL').innerHTML = [a, b].map(r => `<li><button data-v="${r.k}">${esc(r.n)}</button><b>${pre(r)}</b></li>`).join('');
  const com = a.t.filter(t => b.t.includes(t)); $('mT').textContent = com.length ? `Las dos son talla ${com.join(' o ')}.` : `Fíjate en la talla: la blusa es ${a.tt} y la falda es ${b.tt}.`;
  $('mAdd').textContent = ks.every(en) ? 'Ya están en tu bolsa' : `Llevar las dos por $${suma(ks)}`;
  $('combina').style.setProperty('--c', COL[tonos[(par[0] * 3 + par[1] * 2 + (par[0] && par[1] ? 1 : 0)) % 6]]);
}
function fila(id, L, j) {
  const f = $(id); f.innerHTML = L.map(x => `<div style="--a:${x.a};--y:${x.y || 0}"><img src="img/n/m/${x.k}.webp" alt="${esc(R[x.k].n)}" loading="lazy" draggable="false"></div>`).join('');
  const lee = () => { const i = lim(Math.round(f.scrollLeft / f.firstElementChild.offsetWidth), 0, L.length - 1); [...f.children].forEach((d, n) => d.classList.toggle('on', n === i)); if (par[j] !== i) { par[j] = i; pintaPar(); } };
  f.addEventListener('scroll', () => requestAnimationFrame(lee), {passive: true}); f.children[0].classList.add('on');
}
const ir = (id, i) => { const f = $(id); f.scrollTo({left: ((i % f.children.length) + f.children.length) % f.children.length * f.firstElementChild.offsetWidth, behavior: quieto ? 'auto' : 'smooth'}); };
if (arr.length && aba.length) { par = [0, 0]; fila('fA', arr, 0); fila('fB', aba, 1); } else $('combina').hidden = true;
document.querySelectorAll('.fl').forEach(b => b.onclick = () => ir(b.dataset.f, par[b.dataset.f === 'fA' ? 0 : 1] + +b.dataset.d));
$('mAzar').onclick = () => { let a, b; do { a = Math.random() * arr.length | 0; b = Math.random() * aba.length | 0; } while (a === par[0] && b === par[1] && arr.length * aba.length > 1); ir('fA', a); setTimeout(() => ir('fB', b), quieto ? 0 : 160); };
$('mAdd').onclick = () => { const ks = [arr[par[0]].k, aba[par[1]].k]; if (ks.every(en)) return $('bolsa').showModal(); poner(ks, $('fA').children[par[0]].firstChild); };
$('mL').onclick = e => { const v = e.target.closest('[data-v]'); if (v) abrir(v.dataset.v); };

/* ---------- clóset ---------- */
const ORD = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '42', '38-39'], hay = new Set(D.ropa.flatMap(r => r.t));
const TA = ['Todas', ...ORD.filter(t => hay.has(t)), ...[...hay].filter(t => !ORD.includes(t))], TI = ['Todo', ...new Set(D.ropa.map(r => r.c))];
let ft = 'Todas', fc = 'Todo'; try { const g = localStorage.getItem('talla-ana'); if (TA.includes(g)) ft = g; } catch (e) {}
const veo = () => D.ropa.filter(r => (ft === 'Todas' || r.t.includes(ft)) && (fc === 'Todo' || r.c === fc));
function malla() {
  $('tallas').innerHTML = TA.map(t => `<button data-t="${t}" aria-pressed="${t === ft}">${t}</button>`).join(''); $('tipos').innerHTML = TI.map(t => `<button data-c="${t}" aria-pressed="${t === fc}">${t}</button>`).join('');
  const L = veo(), nc = innerWidth >= 1500 ? 6 : innerWidth >= 760 ? 4 : 2, usa = [];
  $('cuenta').textContent = L.length ? (L.length === 1 ? '1 prenda' : L.length + ' prendas') + (ft === 'Todas' ? '' : /^\d/.test(ft) ? ` en número ${ft}` : ` que te sirven en ${ft}`) : 'Ahora no hay nada con esa talla en este grupo. Prueba con otra o pregúntale a Ana.';
  $('malla').innerHTML = L.map((r, i) => { const v = [i % nc ? usa[i - 1] : 0, usa[i - nc]], c = [...r.col, ...tonos].find(x => !v.includes(x)); usa.push(c);
    return `<button class="pz${['blusita', 'zapatos', 'polka', 'blusa'].includes(r.k) ? ' ch' : ''}${r.vendido ? ' ve' : ''}" data-k="${r.k}" style="--c:${COL[c]}"><span class="im"><img src="${foto(r.k, 1)}" srcset="${foto(r.k, 1)} 1x, ${foto(r.k)} 2.2x" alt="" loading="lazy" draggable="false"></span><strong>${esc(r.n)}</strong><span class="l"><b${r.p == null ? ' class="q"' : ''}>${pre(r)}</b><span>${esc(r.tt || '')}</span></span><em ${r.vendido || en(r.k) ? '' : 'hidden'}>${r.vendido ? 'Vendido' : 'En tu bolsa'}</em></button>`; }).join('');
}
const trans = f => document.startViewTransition && !quieto ? document.startViewTransition(f) : (f(), null);
$('closet').addEventListener('click', e => {
  const t = e.target.closest('[data-t]'), c = e.target.closest('[data-c]'), p = e.target.closest('.pz');
  if (t || c) { if (t) { ft = t.dataset.t; try { localStorage.setItem('talla-ana', ft); } catch (x) {} } if (c) fc = c.dataset.c; const s1 = $('tallas').scrollLeft; trans(() => { malla(); $('tallas').scrollLeft = s1; }); }
  if (p) abrir(p.dataset.k, p.querySelector('img'));
});

/* ---------- ficha ---------- */
const fi = $('ficha'); let fg = null;
function llena(k) {
  abierta = k; const r = R[k], c = document.querySelector(`.pz[data-k="${k}"]`)?.style.getPropertyValue('--c') || COL[r.col[0]];
  $('fV').style.setProperty('--c', c); const g = $('fG'); g.className = 'fg'; fg = null;
  if (r.giro) { g.innerHTML = `<figure class="fig"><img src="${foto(k)}" alt="${esc(r.n)}" draggable="false"></figure>`; fg = new Giro(g.firstChild, r); const yo = fg; fg.cargar().then(() => { if (fg === yo && !quieto) yo.vuelta(2600); }); }
  else g.innerHTML = `<img src="${foto(k)}" alt="${esc(r.n)}" draggable="false">`;
  $('fP').innerHTML = `<span>${r.giro ? 'Arrastra para girarla' : 'Toca para acercar'}</span>`;
  $('fN').textContent = r.n; $('fD').textContent = r.d; $('fPr').textContent = pre(r); $('fPr').className = r.p == null ? 'q' : ''; $('fT').textContent = talla(r);
  $('fW').href = wa(`Hola Ana, me interesa esta prenda:\n\n${linea(r)}\n\n¿Sigue disponible?`); marcas();
  const otr = D.ropa.filter(x => x.k !== k && !x.vendido && x.t.some(t => r.t.includes(t))).sort((a, b) => (a.c === r.c) - (b.c === r.c)).slice(0, 3);
  $('fV2').innerHTML = otr.length ? `<h3>También en tu talla</h3><div>${otr.map((x, i) => `<button data-v="${x.k}" style="--c:${COL[tonos[(D.ropa.indexOf(x) + i) % 6]]}"><img src="${foto(x.k, 1)}" alt="" loading="lazy"><span>${esc(x.n)}, ${pre(x)}</span></button>`).join('')}</div>` : '';
  fi.scrollTop = 0; fi.querySelector('.ft2').scrollTop = 0;
}
function abrir(k, img, sinHist) {
  if (!sinHist) history.pushState({f: 1}, '', '#' + k);
  if (fi.open) return trans(() => llena(k));
  if (img && document.startViewTransition && !quieto) { img.style.viewTransitionName = 'prenda'; document.startViewTransition(() => { img.style.viewTransitionName = ''; llena(k); fi.showModal(); $('fG').querySelector('img').style.viewTransitionName = 'prenda'; }).finished.then(() => { const i = $('fG').querySelector('img'); if (i) i.style.viewTransitionName = ''; }); }
  else { llena(k); fi.showModal(); }
}
function cierra() { if (!fi.open) return; const k = abierta; fi.close(); abierta = null; if (fg) fg.auto = false; const p = document.querySelector(`.pz[data-k="${k}"]`); if (p) p.focus({preventScroll: true}); }
const salir = () => { if (history.state?.f) { cierra(); const p = scrollY; history.replaceState(null, '', location.pathname); requestAnimationFrame(() => scrollTo({top: p, behavior: 'instant'})); } else { cierra(); history.replaceState(null, '', location.pathname); } };
$('fX').onclick = salir; fi.addEventListener('cancel', e => { e.preventDefault(); salir(); });
addEventListener('popstate', () => { const k = location.hash.slice(1); if (R[k]) { if (!fi.open || abierta !== k) abrir(k, null, true); } else cierra(); });
const vecina = d => { const L = veo().filter(r => !r.vendido), M = L.some(r => r.k === abierta) ? L : D.ropa; const i = M.findIndex(r => r.k === abierta), k = M[(i + d + M.length) % M.length].k; history.replaceState({f: 1}, '', '#' + k); trans(() => llena(k)); };
$('fA1').onclick = () => vecina(-1); $('fS1').onclick = () => vecina(1);
fi.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') vecina(-1); if (e.key === 'ArrowRight') vecina(1); });
$('fB1').onclick = () => en(abierta) ? quitar(abierta) : poner([abierta], $('fG').querySelector('img'));
$('fV2').onclick = e => { const v = e.target.closest('[data-v]'); if (v) { history.replaceState({f: 1}, '', '#' + v.dataset.v); trans(() => llena(v.dataset.v)); } };
$('fC').onclick = async () => { const r = R[abierta], url = `${WEB}p/${r.k}/`; if (navigator.share) { try { await navigator.share({title: r.n, text: `${r.n}, ${r.tt ? "talla " + r.tt : ""}${r.p == null ? '' : ', ' + pre(r)}`, url}); } catch (e) {} } else { try { await navigator.clipboard.writeText(url); aviso('Enlace copiado'); } catch (e) { aviso(url); } } };
{ /* acercar la tela */
  const g = $('fG'); let b = null, mx = 50, my = 40;
  g.addEventListener('pointerdown', e => { b = {x: e.clientX, y: e.clientY, mx, my, m: 0}; });
  g.addEventListener('pointermove', e => { if (!b) return; b.m = Math.max(b.m, Math.hypot(e.clientX - b.x, e.clientY - b.y)); if (g.classList.contains('zoom')) { const q = g.parentNode.getBoundingClientRect(); mx = lim(b.mx - (e.clientX - b.x) / q.width * 100, 0, 100); my = lim(b.my - (e.clientY - b.y) / q.height * 100, 0, 100); g.style.transition = 'none'; g.style.setProperty('--zx', mx + '%'); g.style.setProperty('--zy', my + '%'); } });
  addEventListener('pointerup', e => { if (!b) return; if (b.m < 7 && g.contains(e.target)) { g.style.transition = ''; if (!g.classList.contains('zoom')) { const q = g.parentNode.getBoundingClientRect(); mx = lim((e.clientX - q.left) / q.width * 100, 0, 100); my = lim((e.clientY - q.top) / q.height * 100, 0, 100); g.style.setProperty('--zx', mx + '%'); g.style.setProperty('--zy', my + '%'); } g.classList.toggle('zoom'); $('fP').hidden = g.classList.contains('zoom'); } b = null; });
}

/* ---------- arranque ---------- */
$('wFin').href = wa('Hola Ana, vi tu tienda y quiero preguntarte por una prenda.');
document.addEventListener('contextmenu', e => { if (e.target.closest('img,canvas,.fig')) e.preventDefault(); });
document.addEventListener('dragstart', e => e.preventDefault());
addEventListener('keydown', e => { const k = e.key.toLowerCase(), c = e.ctrlKey || e.metaKey; if ((c && (k === 'u' || k === 's')) || k === 'f12' || (c && e.shiftKey && 'ijc'.includes(k))) e.preventDefault(); });
malla(); medir(); pintaBolsa(); marcas(); anchoAnt = innerWidth; despierta();
document.fonts?.ready.then(() => { medir(); despierta(); });
if (!quieto && scrollY < 5) des.classList.add('intro');
const g0 = S[0].giro; if (g0) g0.cargar().then(() => { carga(S[1]); if (!quieto && scrollY < 40 && !g0.mano) g0.vuelta(2800); });
let nc0 = innerWidth >= 760; addEventListener('resize', () => { if (nc0 !== (innerWidth >= 760)) { nc0 = !nc0; malla(); } });
if (R[location.hash.slice(1)]) { const k = location.hash.slice(1); history.replaceState(null, '', location.pathname); $('closet').scrollIntoView({behavior: 'instant'}); abrir(k); }
}
