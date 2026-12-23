{
const D = window.TIENDA, $ = id => document.getElementById(id), R = Object.fromEntries(D.ropa.map(r => [r.k, r]));
const COL = {rosa:'#F7A8BE', naranja:'#FF8142', lila:'#B9A7F0', mostaza:'#F7B92B', rojo:'#EC4A32', celeste:'#78C8DA'};
const MU = {rosa:'t_rosa', naranja:'t_coral', lila:'t_lila', mostaza:'t_ocre', rojo:'t_rojo', celeste:'t_turq'}, muro = c => `--c:${COL[c]};--m:url(img/e/${MU[c]}.webp)`;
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
    if (!fig) return; this.cv = fig.appendChild(document.createElement('canvas')); this.cx = this.cv.getContext('2d');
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
    const im = this.f[i]; if (!im || (i === this.i && !fuerza)) return; this.i = i; if (!this.fig) { this.im = im; return; }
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
  $('bL').innerHTML = n ? bolsa.map(k => { const r = R[k]; return `<div class="li"><div class="m" style="${muro(r.col[0])}"><img src="${foto(k, 1)}" alt=""></div><div><strong>${esc(r.n)}</strong><span>${esc(talla(r))}, ${pre(r)}</span></div><button data-q="${k}" aria-label="Quitar ${esc(r.n)}">Quitar</button></div>`; }).join('') : '<div class="va">Todavía no has guardado nada.<br><button class="bt" data-cl>Ver el clóset</button></div>';
  $('bN').textContent = n === 1 ? '1 prenda' : n + ' prendas'; $('bS').textContent = '$' + suma(bolsa) + (falta(bolsa) ? ' +' : '');
  $('bW').href = wa(`Hola Ana, quiero estas prendas:\n\n${bolsa.map(k => linea(R[k])).join('\n\n')}\n\nTotal: $${suma(bolsa)}${falta(bolsa) ? ' más lo que está por confirmar' : ''}. ¿Siguen disponibles?`);
}
$('bL').onclick = e => { const q = e.target.closest('[data-q]'); if (q) quitar(q.dataset.q); if (e.target.closest('[data-cl]')) { $('bolsa').close(); $('closet').scrollIntoView(); } };
$('bBolsa').onclick = () => $('bolsa').showModal(); $('bX').onclick = () => $('bolsa').close();
$('bolsa').onclick = e => { if (e.target === $('bolsa')) $('bolsa').close(); };

/* ---------- escenario: luz de sol, sombra de palma y modelo, en vivo ---------- */
const des = $('desfile'), marco = $('marco'), lz = $('lienzo'), figu = $('figu'), EN = window.ESCENAS, S = D.desfile.filter(s => EN[s.k] && !R[s.k].vendido); des.style.setProperty('--n', S.length);
const gl = lz.getContext('webgl', {alpha: false, antialias: false, powerPreference: 'low-power'}); let pr = null, U = {}, palma = null, hojas = false;
const VS = 'attribute vec2 a;varying vec2 q;void main(){q=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;varying vec2 q;uniform sampler2D A,B,M,S;uniform vec4 C,P;uniform vec3 a0,a1,b0,b1;uniform vec2 of;uniform float as,yf,t,luz,an,es,hay,lado;
float pal(vec2 p){float w=sin(t*.62+p.x*1.6)*.55+sin(t*1.07+p.y*2.1)*.3+sin(t*.29)*.5;vec2 u=vec2(p.x*lado,p.y+.5)*es+vec2(.5,.06)+of+vec2(w*.013*(1.2-p.y),w*.006);
float x=texture2D(M,u,1.2).g;vec2 v=vec2(-p.x*lado,p.y+.5)*es*.86+vec2(.47,.04)-of*.6+vec2(w*.02,-w*.008);float y=texture2D(M,v,3.4).b;return (1.-.84*(1.-x))*(1.-.62*(1.-y));}
void main(){float fx=q.x*an;vec2 e=vec2(min(fx,1.),q.y)*C.xy+C.zw;vec2 p=vec2((e.x-.5)*as,e.y-.5);if(e.y>yf)p.y=yf-.5+(e.y-yf)*2.4;
float m=pal(p)*luz;vec3 c;
if(fx>1.){float f=(fx-1.)/(an-1.);float r=1.-pow(abs(f-.42)*1.7,2.6)*.5;c=mix(vec3(.30,.29,.33),vec3(.97,.92,.84),.2+.7*luz)*r;}
else{vec3 a=texture2D(A,e).rgb,b=texture2D(B,e).rgb;c=mix(b*b,a*a,m);vec2 g=vec2((e.x-P.x-P.z*.5)*as/.095,(e.y-P.y-P.w+.006)/.013);c*=1.-.62*exp(-dot(g,g));
vec2 s=(e-P.xy)/P.zw;if(hay>.5&&s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.){vec4 k=texture2D(S,s);if(k.a>.004){vec3 l=k.rgb/k.a;l*=l;float n=mix(.42,1.,pal(p+vec2(.10*lado,-.13)))*luz;c=mix(c,l*mix(b0+b1*(s.x-.5),a0+a1*(s.x-.5),n),k.a);}}c=sqrt(max(c,0.));}
c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;gl_FragColor=vec4(c,1.);}`;
if (gl) { const sh = (ti, src) => { const s = gl.createShader(ti); gl.shaderSource(s, src); gl.compileShader(s); return s; }; pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); const l = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['A', 'B', 'M', 'S', 'C', 'P', 'a0', 'a1', 'b0', 'b1', 'of', 'as', 'yf', 't', 'luz', 'an', 'es', 'hay', 'lado']) U[n] = gl.getUniformLocation(pr, n); ['A', 'B', 'M', 'S'].forEach((n, i) => gl.uniform1i(U[n], i)); } else pr = null; }
const abreIm = async u => { const i = new Image(); i.src = u; await i.decode(); return i; };
function tex(im, mip, viejo) { const x = viejo || gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
  if (!viejo) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); } if (mip) gl.generateMipmap(gl.TEXTURE_2D); return x; }
S.forEach(s => { s.r = R[s.k]; s.L = 0; if (s.r.giro) s.giro = new Giro(null, s.r); });
let vh = 1, W = 1, H = 1, UN = 1, dpr = 1, vis = 'p', act = -1, vivo = false, ult = 0, reloj = 0, dentro = true, px = 0, pxs = 0, cambio = true;
const mide = () => { W = marco.clientWidth; H = marco.clientHeight; vh = $('escena').offsetHeight; UN = vh * 1.25; dpr = Math.min(devicePixelRatio || 1, W > 900 ? 1.5 : 2); lz.width = Math.round(W * dpr); lz.height = Math.round(H * dpr); const v = W / H < 1.3 ? 'p' : 'l'; if (v !== vis || !S[0].v) { vis = v; act = -1; } cambio = true; };
function trae(s) { /* fondos de la escena, según pantalla alta o ancha */
  if (!s || s.v === vis) return; s.v = vis; const v = vis; s.ok = false; carga(s);
  if (pr) Promise.all(['B', 'A'].map(n => abreIm(`img/e/${s.k}_${v}_${n}.webp`)).concat(s.st ? [] : abreIm(foto(s.k)))).then(([b, a, m]) => { if (s.v !== v) return; if (s.tB) { gl.deleteTexture(s.tB); gl.deleteTexture(s.tA); } s.tB = tex(b); s.tA = tex(a); if (m) { s.st = m; s.dib = null; } s.ok = true; cambio = true; if (s === S[0]) marco.classList.add('vivo'); despierta(); }).catch(() => { s.v = null; });
}
function carga(s) { if (s && s.giro) s.giro.cargar(); }
function pinta1(s, x, fr, seg) {
  if (!s.ok) return; const E = EN[s.k][vis], as = E.as, ap = W / H, hx = Math.min(1, ap / as), hy = Math.min(1, as / ap), an = 1 + 30 / W;
  const im = s.giro && s.giro.im || s.st; if (im !== s.dib) { s.tS = tex(im, false, s.tS && s.dw === im.naturalWidth && s.dh === im.naturalHeight ? s.tS : null); s.dib = im; s.dw = im.naturalWidth; s.dh = im.naturalHeight; }
  const h = E.y - E.t, w = h * im.naturalWidth / im.naturalHeight / as, cx = E.x + fr * .05 + pxs * .004;
  gl.viewport(Math.round(x * dpr), 0, Math.round(W * an * dpr), lz.height);
  [s.tA, s.tB, palma, s.tS].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
  gl.uniform4f(U.C, hx, hy, (1 - hx) / 2, (1 - hy) * .75); gl.uniform4f(U.P, cx - w / 2, E.t, w, h); gl.uniform3fv(U.a0, E.a0); gl.uniform3fv(U.a1, E.a1); gl.uniform3fv(U.b0, E.b0); gl.uniform3fv(U.b1, E.b1);
  gl.uniform2f(U.of, fr * -.1 + pxs * .02, 0); gl.uniform1f(U.as, as); gl.uniform1f(U.yf, E.yf); gl.uniform1f(U.t, seg); gl.uniform1f(U.luz, s.L); gl.uniform1f(U.an, an); gl.uniform1f(U.es, vis === 'p' ? .74 : .45); gl.uniform1f(U.hay, 1); gl.uniform1f(U.lado, E.lado); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function rotulo(i) {
  act = i; const s = S[i], r = s.r, n = $('rot'); $('rN').textContent = r.n; $('rD').textContent = `${talla(r)}. ${s.giro ? 'Arrástrala para girarla' : r.d}`; $('rP').textContent = pre(r); $('rB').dataset.a = $('rV').dataset.v = s.k;
  if (!quieto) n.animate([{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}], {duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)'});
  $('puntos').querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-current', j === i)); if (!pr) marco.style.backgroundImage = `url(img/e/${s.k}_${vis}_A.webp)`; figu.src = foto(s.k); figu.alt = r.n; marcas();
}
function cuadro(ah) {
  const y = scrollY; dentro = y < des.offsetHeight; if (!dentro || document.hidden) { vivo = false; return; }
  const mov = y !== ult || cambio; if (!mov && ah - reloj < 31 && !quieto) return requestAnimationFrame(cuadro);
  const dt = Math.min(.05, (ah - reloj) / 1000 || .016); reloj = ah; ult = y; cambio = false; pxs += (px - pxs) * Math.min(1, dt * 4);
  const t = lim(y / UN, 0, S.length - .4), i = Math.min(S.length - 1, t | 0), f = t - i, z = lim((f - .52) / .48, 0, 1), q = i < S.length - 1 ? z * z * (3 - 2 * z) : 0, a = q > .5 ? i + 1 : i;
  trae(S[i]); if (S[0].ok) { trae(S[i + 1]); if (y > 4) trae(S[i + 2]); }
  if (a !== act) rotulo(a);
  let suben = false; S.forEach((s, j) => { const m = s.ok && (j === i ? q < .6 : j === i + 1 && q > .3) ? 1 : 0; if (quieto) s.L = 1; else if (Math.abs(m - s.L) > .002) { s.L += (m - s.L) * Math.min(1, dt * (m ? 1.9 : 3)); suben = true; }
    if (s.giro && !s.giro.auto && (j === i || j === i + 1)) { s.giro.base = (j === i ? lim(f / .95, 0, 1) : 0) * (s.giro.n - 1); s.giro.pinta(); } });
  if (pr && palma) { const d = -q * (W + 30), g = quieto ? 3 : ah / 1000; pinta1(S[i], d, q, g); if (q > 0) pinta1(S[i + 1], d + W + 30, q - 1, g); }
  { const E = EN[S[a].k][vis], ap = W / H, hx = Math.min(1, ap / E.as), hy = Math.min(1, E.as / ap), top = (E.t - (1 - hy) * .75) / hy, al = (E.y - E.t) / hy; figu.style.top = top * 100 + '%'; figu.style.height = al * 100 + '%'; const im = S[a].giro && S[a].giro.im; if (!pr && im && figu.src !== im.src) figu.src = im.src; }
  if (quieto && !suben) { vivo = false; return; } requestAnimationFrame(cuadro);
}
const despierta = () => { cambio = true; if (!vivo) { vivo = true; requestAnimationFrame(cuadro); } };
addEventListener('scroll', despierta, {passive: true}); document.addEventListener('visibilitychange', despierta);
new ResizeObserver(() => { mide(); despierta(); }).observe(marco);
$('puntos').innerHTML = S.map((s, i) => `<button data-p="${i}" aria-label="Ir a ${esc(R[s.k].n)}"><i style="background-image:url(img/e/${s.muro}.webp)"></i></button>`).join('');
const va = i => scrollTo({top: lim(i, 0, S.length - 1) * UN + (i ? 2 : 0), behavior: quieto ? 'auto' : 'smooth'});
$('puntos').onclick = e => { const b = e.target.closest('button'); if (b) va(+b.dataset.p); };
$('rot').addEventListener('click', e => { const a = e.target.closest('[data-a]'), v = e.target.closest('[data-v]'); if (a) { const k = a.dataset.a; en(k) ? $('bolsa').showModal() : poner([k], figu); } if (v) abrir(v.dataset.v); });
{ let x0 = null, m0 = 0, mv = 0, g = null;
  marco.addEventListener('pointerdown', e => { x0 = e.clientX; mv = 0; g = S[Math.max(0, act)].giro; if (g) { m0 = g.mano; g.auto = false; g.cargar(); } marco.setPointerCapture(e.pointerId); });
  marco.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') px = (e.clientX / W - .5) * 2; if (x0 == null) return; mv = Math.max(mv, Math.abs(e.clientX - x0)); if (g) { g.mano = m0 - (e.clientX - x0) / Math.max(160, Math.min(W * .5, 420)) * g.n * .8; g.pinta(); } despierta(); });
  marco.addEventListener('pointerup', e => { if (x0 != null && mv < 6 && act >= 0) { const q = figu.getBoundingClientRect(); if (e.clientX > q.left && e.clientX < q.right && e.clientY > q.top) abrir(S[act].k); } x0 = null; }); marco.addEventListener('pointercancel', () => { x0 = null; }); }
if (pr) { lz.addEventListener('webglcontextlost', e => { e.preventDefault(); marco.classList.remove('vivo'); pr = null; }); abreIm('img/e/palma.webp').then(i => { palma = tex(i, true); despierta(); }); }
function marcas() {
  if (act >= 0) $('rB').textContent = en(S[act].k) ? 'En tu bolsa' : 'A la bolsa';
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
    return `<button class="pz${['blusita', 'zapatos', 'polka', 'blusa'].includes(r.k) ? ' ch' : ''}${r.vendido ? ' ve' : ''}" data-k="${r.k}" style="${muro(c)}"><span class="im"><img src="${foto(r.k, 1)}" srcset="${foto(r.k, 1)} 1x, ${foto(r.k)} 2.2x" alt="" loading="lazy" draggable="false"></span><strong>${esc(r.n)}</strong><span class="l"><b${r.p == null ? ' class="q"' : ''}>${pre(r)}</b><span>${esc(r.tt || '')}</span></span><em ${r.vendido || en(r.k) ? '' : 'hidden'}>${r.vendido ? 'Vendido' : 'En tu bolsa'}</em></button>`; }).join('');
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
  abierta = k; const r = R[k]; $('fV').style.cssText = document.querySelector(`.pz[data-k="${k}"]`)?.style.cssText || muro(r.col[0]); const g = $('fG'); g.className = 'fg'; fg = null;
  if (r.giro) { g.innerHTML = `<figure class="fig"><img src="${foto(k)}" alt="${esc(r.n)}" draggable="false"></figure>`; fg = new Giro(g.firstChild, r); const yo = fg; fg.cargar().then(() => { if (fg === yo && !quieto) yo.vuelta(2600); }); }
  else g.innerHTML = `<img src="${foto(k)}" alt="${esc(r.n)}" draggable="false">`;
  $('fP').innerHTML = `<span>${r.giro ? 'Arrastra para girarla' : 'Toca para acercar'}</span>`;
  $('fN').textContent = r.n; $('fD').textContent = r.d; $('fPr').textContent = pre(r); $('fPr').className = r.p == null ? 'q' : ''; $('fT').textContent = talla(r);
  $('fW').href = wa(`Hola Ana, me interesa esta prenda:\n\n${linea(r)}\n\n¿Sigue disponible?`); marcas();
  const otr = D.ropa.filter(x => x.k !== k && !x.vendido && x.t.some(t => r.t.includes(t))).sort((a, b) => (a.c === r.c) - (b.c === r.c)).slice(0, 3);
  $('fV2').innerHTML = otr.length ? `<h3>También en tu talla</h3><div>${otr.map((x, i) => `<button data-v="${x.k}" style="${muro(tonos[(D.ropa.indexOf(x) + i) % 6])}"><span class="m"><img src="${foto(x.k, 1)}" alt="" loading="lazy"></span><span>${esc(x.n)}, ${pre(x)}</span></button>`).join('')}</div>` : '';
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
malla(); mide(); pintaBolsa(); marcas(); despierta();
if (S[0].giro) S[0].giro.cargar().then(() => { if (!quieto && scrollY < 40 && !S[0].giro.mano) S[0].giro.vuelta(3200); });
let nc0 = innerWidth >= 760; addEventListener('resize', () => { if (nc0 !== (innerWidth >= 760)) { nc0 = !nc0; malla(); } });
if (R[location.hash.slice(1)]) { const k = location.hash.slice(1); history.replaceState(null, '', location.pathname); $('closet').scrollIntoView({behavior: 'instant'}); abrir(k); }
}
