(() => {
'use strict';
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const suave = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2;
let vw = 0, vh = 0, movel = false;

/* ---------- WebGL mínimo ---------- */
function programa(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p); gl.useProgram(p);
  const cache = {};
  return { p, u: n => cache[n] ??= gl.getUniformLocation(p, n) };
}

/* ---------- Poeira de luz ---------- */
const poeira = calmo ? null : (() => {
  const cv = $('#poeira'), gl = cv.getContext('webgl', { alpha: true, antialias: false });
  if (!gl) return null;
  const pr = programa(gl, `
    attribute vec4 a; attribute vec2 b;
    uniform vec2 uRes, uMouse; uniform vec3 uAnel, uCrescente; uniform float uT, uScroll, uAnelF, uCresF, uDpr, uLivre, uEsp, uPulso;
    varying float vA, vB;
    void main(){
      float z = mix(.35, 1.5, a.z * a.z);
      vec2 w = a.xy + vec2(sin(uT*.05 + a.w*6.28)*.03, -uT*.006*z - uScroll*.5*z);
      vec2 pos = (fract(w) * 1.16 - .08) * uRes;
      float ang = a.w*6.2832 + uT*.035*(b.x-.3);
      float jr = 1.012 + pow(b.x, 4.)*uEsp + uPulso*b.x*b.x*.75 + sin(ang*3. + uT*.9)*uEsp*.05 + .012*sin(uT*.7 + a.x*30.);
      vec2 anel = uAnel.xy + vec2(cos(ang), sin(ang)) * uAnel.z * jr;
      float th = mix(1.0656, 5.2176, a.w), ph = mix(1.2570, 5.0262, a.w);
      // contorno nítido: metade na borda externa, parte na interna, o resto preenche
      float k = b.x < .5 ? .4*b.x*b.x : (b.x < .7 ? 1. - (b.x-.5)*.3 : (b.x-.7)/.3);
      vec2 o = vec2(cos(th), sin(th)), i = vec2(.2 + .92*cos(ph), .92*sin(ph));
      vec2 cres = uCrescente.xy + (mix(o, i, k) + .004*vec2(sin(uT+a.x*40.), cos(uT*.8+a.y*40.))) * uCrescente.z;
      float solta = step(b.y, .22);
      float fa = uAnelF * (1. - solta), fc = smoothstep(b.x*.35, .65 + b.x*.35, uCresF) * (1. - solta);
      pos = mix(pos, anel, fa); pos = mix(pos, cres, fc);
      vec2 d = pos - uMouse; pos += normalize(d + .001) * exp(-dot(d,d)/16000.) * 46. * z;
      float forma = max(fa, fc);
      float tam = mix(1.4 + pow(a.z, 6.)*9., 1.3 + b.y*mix(1.9, 1.1, fc), forma);
      vB = smoothstep(4., 9., tam);
      vA = mix(.62, .2, vB) * (.55 + .45*sin(uT*(.6+b.y) + a.x*50.));
      vA *= mix(uLivre, 1., forma) * mix(1., b.x < .7 ? 1.35 : 1.15, fc);
      gl_Position = vec4(pos/uRes*vec2(2.,-2.) + vec2(-1.,1.), 0., 1.);
      gl_PointSize = tam * uDpr * 1.5;
    }`, `
    precision mediump float; varying float vA, vB; uniform float uNoite;
    void main(){
      float r = length(gl_PointCoord - .5) * 2.;
      float m = mix(smoothstep(1., .1, r), smoothstep(1., .75, r), vB);
      vec3 c = mix(vec3(.63,.42,.12), vec3(.97,.82,.55), uNoite);
      float k = m * vA; gl_FragColor = vec4(c*k, k);
    }`);
  let n = 0, dpr = 1;
  function tamanho() {
    dpr = Math.min(devicePixelRatio || 1, movel ? 1.5 : 1.75);
    cv.width = vw * dpr; cv.height = vh * dpr; gl.viewport(0, 0, cv.width, cv.height);
    const novo = movel ? 2600 : 8500;
    if (novo !== n) {
      n = novo; const d = new Float32Array(n * 6).map(() => Math.random());
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
      for (const [nome, tam, off] of [['a', 4, 0], ['b', 2, 16]]) {
        const l = gl.getAttribLocation(pr.p, nome); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, tam, gl.FLOAT, false, 24, off);
      }
    }
  }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return { tamanho, desenha(e) {
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(pr.u('uRes'), vw, vh); gl.uniform2f(pr.u('uMouse'), e.mx, e.my);
    gl.uniform3f(pr.u('uAnel'), ...e.anel); gl.uniform3f(pr.u('uCrescente'), ...e.cres);
    gl.uniform1f(pr.u('uT'), e.t); gl.uniform1f(pr.u('uScroll'), e.y / vh);
    gl.uniform1f(pr.u('uAnelF'), e.anelF); gl.uniform1f(pr.u('uCresF'), e.cresF);
    gl.uniform1f(pr.u('uDpr'), dpr); gl.uniform1f(pr.u('uLivre'), e.livre); gl.uniform1f(pr.u('uEsp'), e.esp); gl.uniform1f(pr.u('uPulso'), e.pulso); gl.uniform1f(pr.u('uNoite'), e.noite);
    gl.drawArrays(gl.POINTS, 0, n);
  } };
})();

/* ---------- Lua com fases (vista do hemisfério sul: cresce pela esquerda) ---------- */
const lua = (() => {
  const cv = $('#lua'), gl = cv.getContext('webgl', { alpha: true });
  if (!gl) { cv.style.background = 'radial-gradient(circle at 35% 40%,#FFF1D2,#C99A4C 60%,#5A0F1C)'; return null; }
  const pr = programa(gl, `attribute vec2 a; varying vec2 v; void main(){ v = a; gl_Position = vec4(a,0.,1.); }`, `
    precision highp float; varying vec2 v; uniform float uFase, uGiro, uPx; uniform vec2 uInc;
    float h(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
    float ns(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
      return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
                 mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
    float fbm(vec3 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*ns(p); p=p*2.03+3.1; a*=.5; } return s; }
    float crat(vec3 p){ vec3 i=floor(p), f=fract(p); float r=0.;
      for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){
        vec3 g=vec3(x,y,z); vec3 c=i+g; float k=h(c); if(k<.62) continue;
        vec3 o=vec3(h(c+7.1),h(c+3.7),h(c+9.3))*.7+.15; float R=.18+.34*h(c+1.9);
        float d=length(g+o-f)/R; r += smoothstep(1.,.75,d)*-.6 + smoothstep(.28,.0,abs(d-1.))*.55; }
      return r; }
    float alt(vec3 p){ p += vec3(3.371,5.713,2.137); return fbm(p*2.6)*.9 + crat(p*3.2)*.11 + crat(p*7.5+4.)*.05; }
    void main(){
      vec2 q = v*1.015; float r2 = dot(q,q); if(r2 > 1.) discard;
      vec3 n = vec3(q, sqrt(1.-r2));
      float a = uGiro + uInc.x, b = uInc.y;
      mat3 ry = mat3(cos(a),0.,-sin(a), 0.,1.,0., sin(a),0.,cos(a)), rx = mat3(1.,0.,0., 0.,cos(b),sin(b), 0.,-sin(b),cos(b));
      vec3 p = ry*rx*n; float e = .02;
      float h0 = alt(p); vec3 tx = normalize(cross(vec3(0,1,0), n)), ty = cross(n, tx);
      float hx = alt(ry*rx*normalize(n+tx*e))-h0, hy = alt(ry*rx*normalize(n+ty*e))-h0;
      vec3 nn = normalize(n - (tx*hx + ty*hy)*3.2);
      vec3 L = normalize(vec3(-sin(uFase), .06, -cos(uFase)));
      float bruto = dot(n,L), lz = smoothstep(-.04,.16,bruto) * (.42 + .72*clamp(dot(nn,L),0.,1.));
      float mar = smoothstep(.36,.62, fbm(p*1.5+vec3(8.31,4.77,6.43)));
      vec3 claro = mix(vec3(.72,.47,.18), vec3(1.,.93,.79), mar*.65 + h0*.42);
      vec3 noite = vec3(.27,.055,.095) * (.72 + h0*.6) + vec3(.55,.2,.16)*pow(1.-n.z,3.)*.5;
      vec3 c = mix(noite, claro, clamp(lz,0.,1.));
      float al = smoothstep(1., 1.-uPx*3., sqrt(r2));
      gl_FragColor = vec4(c*al, al);
    }`);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(pr.p, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  return { tamanho() {
    const s = Math.round(Math.min(cv.clientWidth * Math.min(devicePixelRatio || 1, 1.5), movel ? 460 : 900)) || 300;
    cv.width = cv.height = s; gl.viewport(0, 0, s, s); gl.uniform1f(pr.u('uPx'), 1 / s);
  }, desenha(fase, giro, ix, iy) {
    gl.uniform1f(pr.u('uFase'), fase); gl.uniform1f(pr.u('uGiro'), giro); gl.uniform2f(pr.u('uInc'), ix, iy);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  } };
})();

/* ---------- Preparação do DOM ---------- */
const letras = [];
$$('h1 .linha').forEach((l, li) => {
  const txt = l.textContent; l.textContent = '';
  [...txt].forEach(c => {
    if (c === ' ') return l.append('\u00a0');
    const s = document.createElement('span'); s.className = 'letra'; s.textContent = c; s.ariaHidden = 'true'; l.append(s);
    letras.push({ el: s, atraso: li * .16 + letras.length * .018, v: .6 + Math.random() * 1.1, g: (Math.random() - .5) * 34 });
  });
});
$$('[data-palavras]').forEach(h => {
  const ps = h.textContent.trim().split(/\s+/); h.textContent = '';
  ps.forEach((w, i) => { const s = document.createElement('span'); s.className = 'p'; const t = document.createElement('i'); t.textContent = w; t.style.setProperty('--i', i); s.append(t); h.append(s, ' '); });
});
const icone = f => {
  let a = f % TAU, espelho = ''; if (a > Math.PI) { a = TAU - a; espelho = ' transform="scale(-1 1)"'; }
  const c = Math.cos(a);
  return `<svg viewBox="-12 -12 24 24" aria-hidden="true"><circle class="fundo" r="11"/><path class="lit"${espelho} d="M0-11A11 11 0 0 0 0 11A${Math.abs(c * 11).toFixed(2)} 11 0 0 ${c > 0 ? 1 : 0} 0-11Z"/></svg>`;
};
const itens = $$('.fases-lista li'), nav = $('.fases-nav'), opT = $('#op-tratamento');
const curtos = ['Terapêutica', 'Pedras quentes', 'Velas quentes', 'Miofascial', 'Drenagem', 'Reflexologia', 'Ventosa', 'Criolipólise'];
itens.forEach((li, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.innerHTML = icone(i / 8 * TAU) + `<span>${curtos[i]}</span>`;
  b.addEventListener('click', () => { const s = $('.fases'); scrollTo({ top: s.offsetTop + (s.offsetHeight - vh) * (i + .35) / 8, behavior: calmo ? 'auto' : 'smooth' }); });
  nav.append(b);
  const lb = document.createElement('label'); lb.innerHTML = `<input type="radio" name="tratamento"><span>${curtos[i]}</span>`; lb.firstChild.value = li.dataset.nome; opT.append(lb);
});
{ const lb = document.createElement('label'); lb.innerHTML = '<input type="radio" name="tratamento" value="" checked><span>Ainda não sei</span>'; opT.append(lb); }
$('.ticks').innerHTML = Array.from({ length: 60 }, (_, i) => { const a = i / 60 * TAU, r = i % 5 ? 188 : 183; return `<line x1="${200 + Math.cos(a) * r}" y1="${200 + Math.sin(a) * r}" x2="${200 + Math.cos(a) * 196}" y2="${200 + Math.sin(a) * 196}"/>`; }).join('');
$('.luas27').innerHTML = Array.from({ length: 27 }, (_, i) => `<i style="--i:${i}"></i>`).join('');

/* ---------- WhatsApp ---------- */
const form = $('#form');
let pulso = 0;
const mensagem = () => {
  const d = new FormData(form), t = d.get('tratamento'), p = d.get('periodo'), h = d.get('duracao'), s = h ? `, sessão de ${h}` : '';
  return t ? `Olá, Kezia! Gostaria de agendar: ${t}${s}. Posso ir ${p}.` : `Olá, Kezia! Gostaria de agendar ${h ? `uma sessão de ${h}` : "um horário"} e preciso de ajuda para escolher o tratamento. Posso ir ${p}.`;
};
const atualiza = () => { $('#previa').textContent = mensagem(); };
form.addEventListener('change', atualiza); atualiza();
form.addEventListener('submit', e => { e.preventDefault(); open('https://wa.me/5527998170696?text=' + encodeURIComponent(mensagem()), '_blank', 'noopener'); });
$('.fases-cta').addEventListener('click', () => { const r = $$('input[name=tratamento]')[ativa]; if (r) { r.checked = true; atualiza(); } });

/* ---------- Duração da sessão ---------- */
let total = 60, totalVis = 60;
$$('input[name=relogio]').forEach(r => r.addEventListener('change', () => {
  total = +r.value; pulso = 1;
  $('#t-pes').textContent = total === 60 ? '10 minutos de escalda-pés' : 'Escalda-pés para começar';
  $('#t-massagem').textContent = total === 60 ? '50 minutos de massagem' : 'Mais tempo de massagem';
  $(`input[name=duracao][value="${total === 60 ? '1 hora' : '1h30'}"]`).checked = true; atualiza();
}));

/* ---------- Revelar ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
$$('[data-sobe],[data-palavras],.luas27').forEach(e => io.observe(e));

/* ---------- Cena ---------- */
const hero = $('.hero'), portal = $('.portal'), foto = $('.portal img'), sombra = $('.portal-sombra'), missao = $('.missao'), apoio = $('.hero-apoio');
const fases = $('.fases'), sessao = $('.sessao'), agendar = $('.agendar'), alvo = $('.lua-alvo'), topo = $('.topo'), relogio = $('.relogio'), num = $('#minutos');
const paral = $$('[data-parallax]').map(el => ({ el, img: $('img', el), k: +el.dataset.parallax }));
const nascem = $$('[data-nasce]'), luaCv = $('#lua'); let fundoAtual = '';
const RAZ = 3485 / 2400;
let y = scrollY, yAnt = scrollY, ativa = -1, inicio = 0, noite = 0, mx = -9999, my = -9999, cx = 0, cy = 0, ix = 0, iy = 0, ultMin = '', foco = 0, focoF = 0, sx = 0, sy2 = 0, h1Topo = 400;

function mede() {
  vw = document.documentElement.clientWidth; vh = $('.hero-palco').clientHeight || innerHeight; movel = vw < 800; h1Topo = $('h1').offsetTop;
  const w = Math.max(vw, vh / RAZ); foto.style.width = w + 'px';
  poeira?.tamanho(); lua?.tamanho();
}
function cenaHero(p, intro) {
  const e = suave(.04, .62, p);
  const R0 = movel ? Math.max(60, Math.min(vw * .4, (h1Topo - 84) / 2)) : Math.min(vh * .37, vw * .25);
  const C0 = movel ? [vw / 2, 70 + (h1Topo - 78) / 2] : [vw * .715, vh * .52];
  const c = [lerp(C0[0], vw / 2, e), lerp(C0[1], vh / 2, e)];
  const R = lerp(R0, Math.hypot(vw, vh) / 2 * 1.02, Math.pow(e, 1.5)) * lerp(.02, 1, intro);
  const W = Math.max(vw, vh / RAZ), H = W * RAZ;
  let s = lerp(2.15 * R0 / W * lerp(1.35, 1, intro), 1, e);
  const x1 = Math.max(0, c[0] - R), x2 = Math.min(vw, c[0] + R), y1 = Math.max(0, c[1] - R), y2 = Math.min(vh, c[1] + R);
  s = Math.max(s, (x2 - x1) / W, (y2 - y1) / H);
  let tx = lerp(C0[0] - .52 * W * s, (vw - W) / 2, e), ty = lerp(C0[1] - .335 * H * s, clamp(vh * (movel ? .3 : .4) - .22 * H, vh - H, 0), e);
  const sol = 1 - e; tx += sx * 26 * sol; ty += sy2 * 18 * sol;
  tx = clamp(tx, x2 - W * s, x1); ty = clamp(ty, y2 - H * s, y1);
  portal.style.clipPath = `circle(${R.toFixed(1)}px at ${c[0].toFixed(1)}px ${c[1].toFixed(1)}px)`;
  foto.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
  const m = suave(.6, .74, p); sombra.style.opacity = m; missao.style.opacity = m;
  missao.style.transform = movel ? `translateY(${(1 - m) * 40}px)` : `translateY(calc(-50% + ${(1 - m) * 60}px))`;
  const sobe = clamp(p / .34);
  apoio.style.opacity = clamp(1 - sobe * 2.2) * clamp((intro - .55) / .45); apoio.style.visibility = sobe > .5 ? 'hidden' : '';
  return { anel: [...c, R], anelF: suave(.1, 1, intro) * (1 - suave(.12, .6, p)), sobe };
}
function cenaLetras(t, sobe) {
  for (const l of letras) {
    const i = calmo ? 1 : clamp((t - .25 - l.atraso) / 1.1), en = 1 - Math.pow(1 - i, 4), s = sobe * sobe;
    l.el.style.transform = `translate3d(0,${((1 - en) * 60 - s * vh * .75 * l.v).toFixed(1)}px,0) rotate(${(s * l.g + (1 - en) * 10).toFixed(2)}deg)`;
    l.el.style.opacity = en * clamp(1.15 - sobe * 1.25);
  }
}
function cenaFases(t, vis) {
  const pr = clamp((y - fases.offsetTop) / (fases.offsetHeight - vh)) * 8, i = Math.min(7, Math.floor(pr)), fr = pr - i;
  const pos = Math.min(7, i + (i < 7 ? suave(.6, 1, fr) : 0)), at = Math.min(7, Math.round(pos));
  if (at !== ativa) {
    if (ativa >= 0 && vis) pulso = 1;
    ativa = at;
    itens.forEach((li, k) => { li.classList.toggle('ativa', k === at); li.classList.toggle('saiu', k < at); });
    [...nav.children].forEach((b, k) => b.setAttribute('aria-current', k === at));
  }
  if (vis) { ix = lerp(ix, mx > -999 ? (mx / vw - .5) * .5 : 0, .05); iy = lerp(iy, mx > -999 ? (my / vh - .5) * .3 : 0, .05); lua?.desenha(pos / 8 * TAU, calmo ? 0 : t * .035 + pos * .25, ix, iy); }
}
function quadro(ms) {
  if (!inicio) inicio = ms;
  const t = (ms - inicio) / 1000, sy = scrollY;
  y = calmo || Math.abs(sy - y) > vh * 3 ? sy : lerp(y, sy, .14); if (Math.abs(sy - y) < .3) y = sy;
  const intro = calmo ? 1 : 1 - Math.pow(1 - clamp((t - .1) / 2), 4);
  const hh = hero.offsetHeight, ph = clamp(y / (hh - vh));
  let h = { anel: [0, 0, 1], anelF: 0 };
  if (sy < hh + vh * .2) { h = cenaHero(ph, intro); cenaLetras(t, h.sobe); }
  const fTop = fases.offsetTop, fVis = sy > fTop - vh && sy < fTop + fases.offsetHeight;
  cenaFases(t, fVis);

  // relógio da sessão
  const rr = relogio.getBoundingClientRect(), pm = calmo ? 1 : clamp((vh * .8 - rr.top) / (vh * .4 + rr.height * .25));
  totalVis = calmo || Math.abs(total - totalVis) < .3 ? total : lerp(totalVis, total, .09);
  const min = (pm * totalVis).toFixed(1);
  if (min !== ultMin) {
    ultMin = min; num.textContent = Math.round(min); const v = pm * 60, pes = 600 / totalVis;
    relogio.style.setProperty('--a', clamp(v, 0, pes - .4)); relogio.style.setProperty('--b', clamp(v - pes, 0, 59.6 - pes)); relogio.style.setProperty('--o', -pes);
  }
  if (!calmo) for (const p of paral) { const r = p.el.getBoundingClientRect(); if (r.bottom > -100 && r.top < vh + 100) p.el.style.transform = `translate3d(0,${((r.top + r.height / 2 - vh / 2) * p.k * (movel ? .3 : 1)).toFixed(1)}px,0) scale(${p.k > 0 ? lerp(.35, 1, suave(0, .55, (vh - r.top - (r.height - p.el.offsetHeight) / 2) / vh)).toFixed(3) : 1})`; }

  // cada seção marcada nasce como uma lua que sobe e inunda a tela
  const tops = nascem.map(el => {
    const top = el.getBoundingClientRect().top;
    if (!calmo) {
      const pa = clamp((vh - top) / (vh * .9)), raio = Math.min(vh, vw) * .28 * Math.pow(140, pa);
      el.style.clipPath = pa >= 1 || pa <= 0 ? '' : `circle(${raio.toFixed(0)}px at 50% ${raio.toFixed(0)}px)`;
    }
    return top;
  });
  const [tS, tG, tA] = tops, fundo = tS < vh * .08 && tG > vh * .08 ? '#5A0F1C' : '';
  if (fundo !== fundoAtual) { document.body.style.backgroundColor = fundo; fundoAtual = fundo; }
  const escuro = (ph > .5 && sy < fTop - 60) || (tS < 40 && tG > 40) || tA < 40;
  topo.classList.toggle('escuro', escuro);
  if (Math.abs(sy - yAnt) > 6) { topo.classList.toggle('some', sy > yAnt && sy > 200); yAnt = sy; }

  sx = lerp(sx, mx > -999 ? mx / vw - .5 : 0, .06); sy2 = lerp(sy2, mx > -999 ? my / vh - .5 : 0, .06);
  pulso *= .955;
  if (poeira) {
    // a poeira viaja: lua da capa, lua das fases, relógio, crescente final
    const circulo = id => {
      if (!id) return { c: h.anel, f: h.anelF, e: .42 };
      const r = id === 1 ? luaCv.getBoundingClientRect() : rr, cy0 = r.top + r.height / 2;
      return { c: [r.left + r.width / 2, cy0, r.width / 2], f: suave(0, .45, 1.05 - Math.abs(cy0 - vh / 2) / (vh * .7)), e: movel ? .16 : .24 };
    };
    const quer = h.anelF > .02 ? 0 : fVis ? 1 : 2;
    if (quer !== foco && focoF < .03) foco = quer;
    const anel = circulo(foco);
    focoF = lerp(focoF, quer === foco ? anel.f : 0, foco ? .055 : .2);
    const q = alvo.getBoundingClientRect(), cres = suave(.55, 1, (vh - tA) / vh);
    noite = lerp(noite, (ph > .45 && sy < fTop - vh * .6) || (tS < vh * .4 && tG > vh * .5) || tA < vh * .45 ? 1 : 0, .07);
    poeira.desenha({ t, y, mx, my, anel: anel.c, anelF: focoF, esp: anel.e, pulso, cres: [q.left, q.top, movel ? vw * .26 : Math.min(vw * .24, vh * .42)], cresF: cres, noite, livre: lerp(lerp(.6, .17, suave(hh - vh * .8, hh, y)), lerp(.45, .22, cres), noite) });
  }
  if (cursorOk) { cx = lerp(cx, mx, .2); cy = lerp(cy, my, .2); cursor.style.transform = `translate3d(${cx}px,${cy}px,0)`; }
  requestAnimationFrame(quadro);
}
const cursor = $('#cursor'), cursorOk = !calmo && matchMedia('(hover:hover) and (pointer:fine)').matches;
addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return;
  if (mx < -999) { cx = e.clientX; cy = e.clientY; } mx = e.clientX; my = e.clientY;
  cursor.classList.add('vivo'); cursor.classList.toggle('sobre', !!e.target.closest?.('a,button,label,summary'));
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { mx = my = -9999; cursor.classList.remove('vivo'); });
let ultW = 0;
addEventListener('resize', () => { if (innerWidth !== ultW || !movel) { ultW = innerWidth; mede(); } });
ultW = innerWidth; mede(); requestAnimationFrame(quadro);
document.fonts?.ready.then(mede);
})();
