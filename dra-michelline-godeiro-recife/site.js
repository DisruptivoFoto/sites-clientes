(() => {
'use strict';
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const FONE = '5581983534329';
const prende = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------- casos ---------- */
$('#casos').innerHTML = [1, 2, 3, 4].map(n => `<figure class="caso"><div class="par">
<img src="img/caso-${n}-antes.webp" width="760" height="1013" loading="lazy" alt="Caso 0${n}, antes"><img class="dep" src="img/caso-${n}-depois.webp" width="760" height="1013" loading="lazy" alt="Caso 0${n}, depois"></div>
<figcaption><span data-i="before">Antes</span><b data-i="after">Depois</b></figcaption></figure>`).join('');

/* ---------- idiomas ---------- */
const frase = $('#frase');
let palavras = [];
function idioma(l) {
  const t = window.TEXTOS[l] || window.TEXTOS.pt;
  document.documentElement.lang = l === 'pt' ? 'pt-BR' : l;
  $$('[data-i]').forEach(e => { if (t[e.dataset.i]) e.textContent = t[e.dataset.i]; });
  $$('[data-wa]').forEach(a => {
    const p = a.dataset.proc && t[a.dataset.proc];
    a.href = `https://wa.me/${FONE}?text=` + encodeURIComponent(t[a.dataset.wa] + (p ? `\n${t.waP}: ${p}` : ''));
  });
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
  $('.mapa').title = t.map;
  frase.innerHTML = t.quote.split(' ').map(p => `<span>${p}</span>`).join(' ');
  palavras = $$('span', frase);
  rolar();
}
$$('[data-lang]').forEach(b => b.onclick = () => { try { localStorage.setItem('lang', b.dataset.lang); } catch (e) {} idioma(b.dataset.lang); fecha(); });

/* ---------- menu ---------- */
const abre = $('.abre'), menu = $('#menu');
function fecha() { menu.classList.remove('on'); abre.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }
abre.onclick = () => { const on = menu.classList.toggle('on'); abre.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; };
menu.addEventListener('click', e => { if (e.target.closest('a')) fecha(); });
addEventListener('keydown', e => { if (e.key === 'Escape') fecha(); });
matchMedia('(min-width:1001px)').addEventListener('change', fecha);

/* ---------- rolagem ---------- */
const proc = $('#procedimentos'), hero = $('#inicio'), contato = $('#contato'), sobre = $('#sobre'), janela = $('#janela'), retrato = $('#retrato');
const paineis = $$('.painel'), itens = $$('#lista li');
let ativo = 0, alvo = 0, H = innerHeight, W = innerWidth;
function rolar() {
  const y = scrollY, r = proc.getBoundingClientRect(), rc = contato.getBoundingClientRect(), rs = sobre.getBoundingClientRect();
  $('#topo').classList.toggle('cheio', y > H * .6);
  $('#zap').classList.toggle('on', y > H * .7);
  const n = prende(Math.floor(-r.top / (r.height - H) * 4), 0, 3);
  if (n !== ativo) { ativo = n; paineis.forEach((p, i) => p.classList.toggle('on', i === n)); }
  itens.forEach((p, i) => { p.classList.toggle('on', i === n); p.firstElementChild.setAttribute('aria-current', i === n ? 'true' : 'false'); });
  alvo = rc.top < H * .8 ? 5 : r.top > H * .55 ? 0 : 1 + n;
  if (!calmo) {
    const f = frase.getBoundingClientRect(), k = prende((H * .85 - f.top) / (H * .35 + f.height)) * (palavras.length + 3);
    palavras.forEach((p, i) => p.style.setProperty('--o', prende(.16 + (k - i) / 3 * .84, .16, 1)));
    const j = janela.getBoundingClientRect(), q = prende((H - j.top) / (H * .75));
    janela.style.setProperty('--c', (1 - q) * 14 + '%');
    janela.style.setProperty('--y', prende((H - j.top) / (H + j.height)) * -13 + '%');
  }
  // o canvas só trabalha quando alguma área escura está na tela
  visivel = rs.top > 0 || rc.top < H;
}
let visivel = true;
itens.forEach((li, i) => li.firstElementChild.onclick = () => {
  const topo = proc.getBoundingClientRect().top + scrollY;
  scrollTo({ top: topo + (proc.offsetHeight - H) * (i + .4) / 4, behavior: calmo ? 'auto' : 'smooth' });
});
let espera = false;
addEventListener('scroll', () => { if (!espera) { espera = true; requestAnimationFrame(() => { espera = false; rolar(); }); } }, { passive: true });

if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  $$('.rv,.caso').forEach(e => io.observe(e));
} else $$('.rv,.caso').forEach(e => e.classList.add('in'));

/* ---------- partículas (WebGL puro) ----------
   0 retrato · 1 rosto · 2 gota · 3 linhas · 4 tripla hélice do colágeno · 5 monograma */
const cv = $('#po'), foto = $('img', retrato);
const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
const entra = () => document.body.classList.add('vivo');
const po = gl && window.PONTOS && monta();
function monta() {
  const N = W < 760 ? 12000 : 24000, { sin, cos, exp, sqrt, PI, random, pow, hypot, floor } = Math;
  const G = (x, s) => exp(-(x * x) / (s * s));
  const abreB64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Uint16Array(u.buffer); };
  const forma = f => { const a = new Float32Array(N * 4); for (let i = 0; i < N; i++) a.set(f(i, i / N), i * 4); return a; };

  const R = abreB64(PONTOS.retrato), M = abreB64(PONTOS.mono), mr = PONTOS.monoR;
  const fRetrato = forma(i => [R[i * 3] / 65535, R[i * 3 + 1] / 65535, 0, R[i * 3 + 2] / 65535]);
  const fMono = forma(i => { const k = i % (M.length / 3), j = i >= M.length / 3 ? .012 : 0; return [(M[k * 3] / 65535 - .5) * 2 * mr + (random() - .5) * j, (.5 - M[k * 3 + 1] / 65535) * 2 + (random() - .5) * j, (random() - .5) * .05, .55 + random() * .45]; });

  // rosto: a silhueta real do perfil (extraída da foto) repetida em ecos cada vez mais suaves
  const PF = PONTOS.perfil, np = PF.length, ecos = [];
  for (let k = -13; k <= 20; k++) {
    const sg = Math.abs(k) * (k > 0 ? 1.7 : 1.1), xs = PF.map((v, i) => {
      if (!k) return v;
      let s = 0, w = 0; for (let j = -45; j <= 45; j++) { const g = exp(-j * j / (2 * sg * sg)), q = PF[prende(i + j, 0, np - 1)]; s += q * g; w += g; } return s / w;
    });
    const ac = [0]; for (let i = 1; i < np; i++) ac.push(ac[i - 1] + hypot(xs[i] - xs[i - 1], 1 / np));
    ecos.push({ k, xs, ac, peso: k ? .9 * exp(-Math.abs(k) / 13) : 4.2 });
  }
  const somaP = ecos.reduce((s, e) => s + e.peso, 0);
  const fRosto = forma(() => {
    let q = random() * somaP, e = ecos[0]; for (const c of ecos) { e = c; if ((q -= c.peso) < 0) break; }
    const alvoA = random() * e.ac[np - 1]; let i = 1; while (e.ac[i] < alvoA) i++;
    const f = (alvoA - e.ac[i - 1]) / (e.ac[i] - e.ac[i - 1]), y = (i - 1 + f) / (np - 1), x = e.xs[i - 1] + (e.xs[i] - e.xs[i - 1]) * f;
    const j = e.k ? .004 : .009, borda = prende(Math.min(y, 1 - y) * 9);
    return [(x + e.k * .021 * (1 + Math.abs(e.k) * .035)) * 2 - .13 + (random() - .5) * j, (.5 - y) * 2 + (random() - .5) * j, -Math.abs(e.k) * .035, (e.k ? .12 + .5 * exp(-Math.abs(e.k) / 7) : .75 + .25 * random()) * borda];
  });
  // gota: casca de revolução + volume que enche por dentro
  const raioG = v => .98 * sin(v) * pow(sin(v / 2), 1.7);
  const fGota = forma(i => {
    let v; do v = random() * PI; while (random() > raioG(v) + .06);
    const a = random() * PI * 2, y = cos(v) * 1.12, dentro = i % 5 < 2;
    if (dentro) { do v = PI * (.42 + .58 * random()); while (random() > raioG(v)); }
    const r = raioG(v) * (dentro ? sqrt(random()) * .97 : 1);
    return [cos(a) * r, cos(v) * 1.12, sin(a) * r, dentro ? .25 + .3 * random() : .45 + .55 * random()];
  });
  const LL = 30;
  const fLinhas = forma(i => { const l = i % LL, x = (random() * 2 - 1) * 1.15; return [x, (l / (LL - 1) - .5) * 1.75, 0, (.35 + .65 * random()) * (1 - pow(Math.abs(x) / 1.15, 6))]; });
  const fHelice = forma(i => {
    const h = random() * 2 - 1, f = i % 3, liga = i % 9 === 0, a = h * 5.2 + f * PI * 2 / 3;
    if (liga) { const p = Math.round(h * 17) / 17, q = p * 5.2 + f * PI * 2 / 3, q2 = q + PI * 2 / 3, m = random(); return [(cos(q) * (1 - m) + cos(q2) * m) * .4, p * 1.3, (sin(q) * (1 - m) + sin(q2) * m) * .4, .3]; }
    const g = pow(random(), .5) * .085, b = random() * PI * 2;
    return [cos(a) * (.4 + cos(b) * g), h * 1.3 + sin(b) * g, sin(a) * (.4 + cos(b) * g), .4 + .6 * random()];
  });
  const acaso = forma(() => [random(), random(), random(), random()]);

  const VS = `precision highp float;
attribute vec4 a,b,r; uniform vec4 uA,uB; uniform vec2 uR,uM; uniform float uKa,uKb,uX,uT,uD,uI,uF,uS;
varying float vL,vA;
vec3 gira(vec3 p,float t){float c=cos(t),s=sin(t);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}
// devolve posição em px (y para baixo), z e brilho
vec4 lugar(float k,vec4 q,vec4 anc){
  vec3 p=q.xyz; float l=q.w;
  if(k<.5){ vec2 t=anc.xy+p.xy*anc.zw; t+=vec2(sin(uT*.7+r.x*40.),cos(uT*.6+r.y*40.))*1.1;
    if(r.w>.86){ float c=fract(uT*.07*(.6+r.y)+r.x); vec2 o=anc.xy+vec2(.63+.22*r.z,.40+.14*r.y)*anc.zw;
      t=o+vec2(c*.62+.05*sin(c*9.+r.x*30.),-.42*c*c+.1*c+.05*cos(c*7.+r.z*30.))*anc.w*vec2(1.,.8); l=sin(c*3.1416)*(.5+.5*r.z); }
    return vec4(t,0.,l); }
  if(k<1.5){ l*=.62+.75*pow(.5+.5*sin(p.y*2.6+uT*1.1),4.); p=gira(p,sin(uT*.42)*.42); }
  else if(k<2.5){ float s=1.+.05*sin(uT*1.25)*smoothstep(1.,-.4,p.y); p.xz*=s;
    p.xz*=1.+.022*sin(p.y*6.+uT*1.7); p.y+=.02*sin(uT*1.25+p.x*3.)*smoothstep(.6,-.2,p.y); p=gira(p,uT*.3); l*=.5+.5*smoothstep(-.7,.7,p.z); }
  else if(k<3.5){ float ln=p.y*9.; float ciclo=.5-.5*cos(uT*.62); float fr=mix(-1.7,1.7,smoothstep(.08,.8,ciclo));
    float am=smoothstep(fr-.35,fr+.35,p.x); float on=.095*(sin(p.x*13.+ln*.35)+.5*sin(p.x*23.-ln*.6));
    p.y+=on*am; p.z=on*am*2.4+.16*cos(p.x*1.4); p.y+=.02*sin(p.x*2.+uT*.6+ln*.1); l*=1.-.3*am+.9*exp(-pow((p.x-fr)/.12,2.)); p=gira(p,-.32); }
  else if(k<4.5){ p=gira(p,uT*.38); l*=.35+.65*smoothstep(-.45,.45,p.z); float c=.93,s=.36; p.xy=vec2(p.x*c+p.y*s,p.y*c-p.x*s); }
  else { p.z+=.02*sin(uT+r.x*30.); p.xy+=.006*vec2(sin(uT+r.y*30.),cos(uT*.9+r.z*30.)); l*=.7+.3*sin(uT*1.6+r.x*50.); }
  float pr=3.6/(3.6-p.z);
  return vec4(anc.x+p.x*anc.z*pr,anc.y-p.y*anc.z*pr,p.z,l);
}
void main(){
  float m=smoothstep(0.,1.,clamp(uX*1.55-r.x*.55,0.,1.));
  vec4 A=lugar(uKa,a,uA),B=lugar(uKb,b,uB),P=mix(A,B,m);
  float v=sin(m*3.1416);
  vec2 sol=vec2(sin(r.y*50.+P.y*.006+uT*.5),cos(r.z*50.+P.x*.006-uT*.4));
  P.xy+=sol*v*(24.+r.z*150.);
  // entrada: poeira que se junta no retrato
  float e=1.-smoothstep(0.,1.,clamp(uI*1.6-r.y*.6,0.,1.));
  P.xy+=(sol*vec2(.5,.34)*uR.x*(.25+r.z)+vec2(.30*uR.x,-.12*uR.y))*e*e;
  float al=mix(.16,1.,P.w);
  float foto=(uKa<.5?1.-m:0.)*step(r.w,.86); al*=1.-foto*uF*.8;
  // poeira solta no ambiente
  if(r.z<.05){ P.xy=vec2(fract(r.x+uT*.004*(r.y-.3)),fract(r.y-uT*.006*(.4+r.w)-uS*.12*(.4+r.w)))*uR; P.w=.6; al=.2+.3*sin(uT*.8+r.x*60.); }
  vec2 d=P.xy-uM; float q=exp(-dot(d,d)/9000.); P.xy+=normalize(d+.01)*q*34.;
  vL=P.w; vA=max(al,0.)*uI;
  gl_Position=vec4(P.x/uR.x*2.-1.,1.-P.y/uR.y*2.,0.,1.);
  gl_PointSize=uD*(1.55+1.5*pow(r.y,3.)+.5*P.z+.7*v+(r.z<.05?1.4:0.));
}`;
  const FS = `precision mediump float; varying float vL,vA;
void main(){ float d=length(gl_PointCoord-.5); float f=smoothstep(.5,.12,d); if(f<.01)discard;
  vec3 c=mix(vec3(.45,.20,.08),vec3(.80,.46,.23),smoothstep(0.,.5,vL)); c=mix(c,vec3(1.,.86,.71),smoothstep(.45,1.,vL));
  c*=f*vA; gl_FragColor=vec4(c,max(c.r,max(c.g,c.b))); }`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg);
  if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) return null;
  gl.useProgram(pg);
  const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  const formas = [fRetrato, fRosto, fGota, fLinhas, fHelice, fMono].map(buf), bA = buf(acaso), loc = {}, U = n => loc[n] || (loc[n] = gl.getUniformLocation(pg, n));
  const liga = (n, b) => { const l = gl.getAttribLocation(pg, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0); };
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  // âncora de cada forma, em px da janela
  const caixa = $('#forma'), mono = $('#mono'), esc = [0, .47, .43, .5, .36, .46];
  function ancora(k) {
    if (k === 0) { // mesma conta do object-fit:cover da foto
      const r = foto.getBoundingClientRect(), s = Math.max(r.width / 1500, r.height / 2250), w = 1500 * s, h = 2250 * s, estreito = W <= 760;
      return [r.left + (r.width - w) * (estreito ? .5 : 0), r.top + (r.height - h) * (estreito ? .26 : 0), w, h];
    }
    const r = (k === 5 ? mono : caixa).getBoundingClientRect();
    const ex = k === 5 ? Math.min(r.width / mr / 2, r.height / 2) * .88 : Math.min(r.height * esc[k] * .92, r.width * (k === 3 ? .44 : .62));
    // o palco é sticky: durante a passagem as formas ficam centradas na janela
    const cy = k === 5 ? r.top + r.height / 2 : caixa.offsetTop + r.height / 2;
    return [r.left + r.width / 2, cy, ex, ex];
  }
  let dpr, LH = H, teto = W < 760 ? 1.75 : 2, usa = N, soma = 0, conta = 0, previo = 0, ajusta = true; const cheio = teto;
  function tam() { dpr = Math.min(devicePixelRatio || 1, teto); LH = cv.clientHeight; cv.width = W * dpr; cv.height = LH * dpr; gl.viewport(0, 0, cv.width, cv.height); }
  tam();
  let t = 0, intro = calmo ? 1 : 0, fo = calmo ? 1 : 0, antes = 0, tempo = 3, mx = -999, my = -999, sy = scrollY;
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  function quadro(agora) {
    const bruto = agora - antes, dt = Math.min(.05, bruto / 1000 || 0); antes = agora;
    // aparelho lento: baixa resolução e partículas; se não ajudar (ex.: tela limitada a 30 fps), volta ao cheio
    if (ajusta && visivel && bruto < 200) {
      soma += bruto;
      if (++conta === 45) {
        const m = soma / 45; soma = conta = 0;
        if (previo && m > previo * .85) { usa = N; teto = cheio; ajusta = false; tam(); }
        else if (m > 24 && usa > N / 4) { previo = m; teto = Math.max(1, teto - .5); usa = Math.floor(usa * .6); tam(); }
        else previo = 0;
      }
    }
    if (!calmo) { tempo += dt; intro = prende(intro + dt / 2.6); }
    const d = alvo - t, passo = dt * .8 * Math.max(1, Math.abs(d));
    t = calmo ? alvo : Math.abs(d) <= passo ? alvo : t + Math.sign(d) * passo;
    if (!visivel) t = alvo;
    fo += ((intro > .62 && t < .25 ? 1 : 0) - fo) * Math.min(1, dt * 2.6);
    foto.style.opacity = calmo ? 1 : fo.toFixed(3);
    if (visivel && !document.hidden) {
      sy += (scrollY - sy) * Math.min(1, dt * 8);
      const i = Math.min(4, Math.floor(t));
      liga('a', formas[i]); liga('b', formas[i + 1]); liga('r', bA);
      gl.uniform4fv(U('uA'), ancora(i)); gl.uniform4fv(U('uB'), ancora(i + 1));
      gl.uniform2f(U('uR'), W, LH); gl.uniform2f(U('uM'), mx, my);
      gl.uniform1f(U('uKa'), i); gl.uniform1f(U('uKb'), i + 1); gl.uniform1f(U('uX'), t - i);
      gl.uniform1f(U('uT'), tempo); gl.uniform1f(U('uD'), dpr); gl.uniform1f(U('uI'), intro); gl.uniform1f(U('uF'), fo); gl.uniform1f(U('uS'), sy / LH);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, usa); cv.dataset.n = usa;
    }
    if (!calmo) requestAnimationFrame(quadro);
  }
  if (calmo) addEventListener('scroll', () => requestAnimationFrame(quadro), { passive: true });
  cv.addEventListener('webglcontextlost', () => { foto.style.opacity = 1; cv.remove(); });
  return { tam, quadro };
}
addEventListener('resize', () => { const w = innerWidth; if (w === W && Math.abs(innerHeight - H) < 120) return; W = w; H = innerHeight; if (po) { po.tam(); if (calmo) po.quadro(0); } rolar(); });

let salvo = null; try { salvo = localStorage.getItem('lang'); } catch (e) {}
idioma(window.TEXTOS[salvo] ? salvo : 'pt');
rolar();
if (po) requestAnimationFrame(po.quadro);
setTimeout(entra, calmo ? 0 : 500);
})();
