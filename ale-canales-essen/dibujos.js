// Ilustraciones propias en SVG. Las unidades son centímetros reales.
const NS = 'http://www.w3.org/2000/svg';
export const el = (t, a = {}, hijos = []) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); e.append(...[].concat(hijos)); return e; };
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const azar = s => () => ((s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6d2b79f5 | 0), ((s ^ s >>> 14) >>> 0) / 4294967296);
export function tono(hex, k) { // k > 0 aclara, k < 0 oscurece
  const f = k > 0 ? 255 : 0, a = Math.abs(k);
  return '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - a) + f * a).toString(16).padStart(2, '0')).join('');
}

// El guiso lleva lo mismo que la receta de la página: carne, papa, zanahoria, calabaza y arvejas.
function guiso(r, semilla, cant) {
  const rnd = azar(semilla), g = el('g'), tam = Math.min(1, r / 9);
  g.append(el('circle', { r, fill: 'url(#caldo)' }));
  const tipos = ['carne', 'papa', 'zanahoria', 'calabaza', 'arvejas', 'carne', 'papa'];
  for (let i = 0; i < cant; i++) {
    const a = i * 2.39996 + rnd() * .5, d = Math.sqrt((i + .5) / cant) * (r - 1.7 * tam), t = tipos[i % 7], s = (1.15 + rnd() * .45) * tam;
    const p = el('g', { transform: `translate(${Math.cos(a) * d} ${Math.sin(a) * d}) rotate(${rnd() * 360}) scale(${s})` });
    p.append(el('ellipse', { cx: .15, cy: .2, rx: 1.15, ry: .95, fill: '#5e1d08', opacity: .45 }));
    if (t === 'carne') p.append(el('path', { d: 'M-1.1-.3Q-.8-1 .1-.9T1.1-.2Q1.2.7.3.85T-1 .5Z', fill: '#75402a' }), el('path', { d: 'M-.7-.2Q0-.6.7-.2', stroke: '#a36a4a', 'stroke-width': .2, fill: 'none', 'stroke-linecap': 'round' }));
    if (t === 'papa') p.append(el('rect', { x: -.95, y: -.8, width: 1.9, height: 1.6, rx: .45, fill: '#f3d583' }), el('rect', { x: -.7, y: -.6, width: 1, height: .8, rx: .3, fill: '#fbe8ae' }));
    if (t === 'zanahoria') p.append(el('circle', { r: .95, fill: '#ee7b1c' }), el('circle', { r: .45, fill: '#f8a24a' }));
    if (t === 'calabaza') p.append(el('rect', { x: -.9, y: -.75, width: 1.8, height: 1.5, rx: .3, fill: '#f6a81f' }), el('rect', { x: -.65, y: -.55, width: .9, height: .7, rx: .2, fill: '#ffc65a' }));
    if (t === 'arvejas') [[-.55, -.3], [.5, -.35], [0, .5]].forEach(([x, y]) => p.append(el('circle', { cx: x, cy: y, r: .52, fill: '#6fa83a' }), el('circle', { cx: x - .14, cy: y - .16, r: .17, fill: '#b2d977' })));
    g.append(p);
  }
  for (let i = 0; i < cant * .8; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * (r - .8); g.append(el('ellipse', { cx: Math.cos(a) * d, cy: Math.sin(a) * d, rx: .34 * tam, ry: .17 * tam, fill: i % 3 ? '#4f8a35' : '#7db04f', transform: `rotate(${rnd() * 360} ${Math.cos(a) * d} ${Math.sin(a) * d})` })); }
  return g;
}

// Plato enlozado servido, radio 9,5 cm.
export function crearPlato(i) {
  const s = guiso(7, 90 + i * 17, 19); s.setAttribute('transform', `rotate(${i * 67})`);
  return [el('circle', { cx: 1, cy: 1.6, r: 9.6, fill: '#06393c', opacity: .34, filter: 'url(#sombra)' }), el('circle', { r: 9.5, fill: 'url(#loza)' }), el('circle', { r: 9.2, fill: 'none', stroke: '#1d4f91', 'stroke-width': .6 }), el('circle', { r: 7.4, fill: '#d3dde0' }), s,
    el('g', { transform: 'rotate(-38)' }, [el('path', { d: 'M4 0H12.6', stroke: '#06393c', 'stroke-width': 1.1, 'stroke-linecap': 'round', opacity: .25, transform: 'translate(.4 .7)' }), el('path', { d: 'M4 0H12.6', stroke: '#c3cccd', 'stroke-width': .95, 'stroke-linecap': 'round' }), el('ellipse', { cx: 2.8, rx: 2.3, ry: 1.5, fill: '#dfe5e6' }), el('ellipse', { cx: 2.7, cy: .1, rx: 1.6, ry: .95, fill: '#aeb9bb' })])];
}

export function crearMesa(svg) {
  const pot = {}, platos = [];
  const grad = (id, tipo, attrs, paradas) => el(tipo, { id, ...attrs }, paradas.map(([o, c]) => el('stop', { offset: o, 'stop-color': c })));
  svg.append(el('defs', {}, [
    grad('caldo', 'radialGradient', { cx: '.45', cy: '.4', r: '.65' }, [[0, '#d9672a'], [.7, '#b9471a'], [1, '#8c2f0e']]),
    grad('loza', 'radialGradient', { cx: '.4', cy: '.35', r: '.7' }, [[0, '#ffffff'], [1, '#e2eaec']]),
    grad('metal', 'linearGradient', { x1: 0, y1: 0, x2: 1, y2: 1 }, [[0, '#f6f8f8'], [.45, '#b8c1c3'], [.6, '#e6eaea'], [1, '#949fa2']]),
    el('radialGradient', { id: 'esmalte', cx: '.36', cy: '.3', r: '.8' }, [pot.e0 = el('stop', { offset: 0 }), pot.e1 = el('stop', { offset: .45 }), pot.e2 = el('stop', { offset: 1 })]),
    el('filter', { id: 'sombra', x: '-40%', y: '-40%', width: '180%', height: '180%' }, el('feGaussianBlur', { stdDeviation: 1.5 })),
    el('pattern', { id: 'cuadros', width: 8, height: 8, patternUnits: 'userSpaceOnUse' }, [
      el('rect', { width: 8, height: 8, fill: '#f4fbfa' }), el('rect', { width: 4, height: 8, fill: '#0f8f92', opacity: .34 }), el('rect', { width: 8, height: 4, fill: '#0f8f92', opacity: .34 })]),
  ]));
  svg.append(el('rect', { x: -400, y: -400, width: 800, height: 800, fill: 'url(#cuadros)' }));

  for (let i = 0; i < 12; i++) {
    const g = el('g', { opacity: 0 }, crearPlato(i));
    svg.append(g); platos.push({ g, a: 90, o: 0 });
  }

  // Olla dibujada con radio 12 y escalada a su diámetro real.
  const asa = x => el('path', { d: `M${x * 11} -3.4 Q${x * 16.4} -3.6 ${x * 16.4} 0 T${x * 11} 3.4`, fill: 'none', stroke: 'url(#metal)', 'stroke-width': 1.7, 'stroke-linejoin': 'round' });
  pot.g = el('g');
  pot.asas = el('g', {}, [asa(1), asa(-1)]);
  pot.mango = el('g', {}, [el('rect', { x: -27, y: -1.5, width: 15, height: 3, rx: 1.4, fill: 'url(#esmalte)' }), el('rect', { x: -14.5, y: -1.7, width: 3.6, height: 3.4, rx: .5, fill: 'url(#metal)' })]);
  pot.g.append(el('circle', { cx: 1.6, cy: 2.4, r: 12.6, fill: '#04302f', opacity: .42, filter: 'url(#sombra)' }), pot.asas, pot.mango,
    el('circle', { r: 12, fill: 'url(#esmalte)' }), el('circle', { r: 11.75, fill: 'none', stroke: 'url(#metal)', 'stroke-width': .7 }), el('circle', { r: 11.2, fill: '#2b2d30' }), guiso(10.3, 7, 40));
  pot.tapa = el('g', { class: 'tapa', role: 'button', tabindex: 0, 'aria-label': 'Tapar o destapar la olla', 'aria-pressed': 'false' }, [
    el('circle', { cx: .9, cy: 1.5, r: 12, fill: '#04302f', opacity: .4, filter: 'url(#sombra)' }), el('circle', { r: 12, fill: 'url(#metal)' }), el('circle', { r: 11.4, fill: 'url(#esmalte)' }),
    el('path', { d: 'M-8.6 -3.6A9.4 9.4 0 0 1 -2.2 -9.1', fill: 'none', stroke: '#fff', 'stroke-width': 1, 'stroke-linecap': 'round', opacity: .5 }),
    el('circle', { cx: .5, cy: .8, r: 3.1, fill: '#04302f', opacity: .35, filter: 'url(#sombra)' }), el('circle', { r: 2.9, fill: 'url(#metal)' }), el('circle', { r: 2.15, fill: 'url(#esmalte)' })]);
  pot.g.append(pot.tapa); svg.append(pot.g);
  const alternar = () => { const p = pot.tapa.classList.toggle('puesta'); pot.tapa.setAttribute('aria-pressed', p); };
  pot.tapa.addEventListener('click', alternar);
  pot.tapa.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); alternar(); } });

  // Centímetro de costura apoyado abajo: mide lo mismo que la olla.
  const cinta = { g: el('g'), fondo: el('rect', { height: 3.5, y: 0, fill: '#ffc837' }), marcas: el('g', { stroke: '#4a3500', 'stroke-width': .16 }), txt: el('text', { y: 2.85, 'text-anchor': 'middle', class: 'cinta-txt' }) };
  cinta.g.append(el('g', { opacity: .3, transform: 'translate(.3 .6)' }), cinta.fondo, cinta.marcas, cinta.txt); svg.append(cinta.g);

  const e = { W: 90, r: 12, R: 30 }; let cuadro;
  function pintar() {
    const w = e.W; svg.setAttribute('viewBox', `${-w / 2} ${-w / 2} ${w} ${w}`);
    platos.forEach(p => { const a = p.a * Math.PI / 180; p.g.setAttribute('transform', `translate(${Math.cos(a) * e.R} ${Math.sin(a) * e.R})`); p.g.setAttribute('opacity', p.o); p.g.style.display = p.o < .01 ? 'none' : ''; });
    pot.g.setAttribute('transform', `scale(${e.r / 12})`);
    cinta.g.setAttribute('transform', `translate(0 ${e.r + 1.2})`);
    cinta.fondo.setAttribute('x', -e.r); cinta.fondo.setAttribute('width', e.r * 2);
  }
  return function poner(n, c, color) {
    const r = c.diam / 2, R = Math.max(r + 19.5, n * 21.4 / 6.2832), meta = { r, R, W: 2 * (R + 14.5) };
    pot.e0.setAttribute('stop-color', tono(color, .32)); pot.e1.setAttribute('stop-color', color); pot.e2.setAttribute('stop-color', tono(color, -.3));
    pot.asas.style.display = c.mango ? 'none' : ''; pot.mango.style.display = c.mango ? '' : 'none';
    pot.mango.setAttribute('transform', 'rotate(-45)');
    cinta.txt.textContent = c.diam + ' cm';
    cinta.marcas.replaceChildren(...Array.from({ length: c.diam + 1 }, (_, i) => el('path', { d: `M${i - r} 0v${i % 5 ? .55 : 1}` })));
    svg.setAttribute('aria-label', `Mesa vista desde arriba con ${n} ${n === 1 ? 'plato' : 'platos'} y una ${c.nombre.toLowerCase()} en el centro`);
    const ini = { ...e }, pi = platos.map(p => ({ a: p.a, o: p.o })), t0 = performance.now(), dur = quieto.matches || poner.lista !== true ? 0 : 520; poner.lista = true;
    cancelAnimationFrame(cuadro);
    (function paso(t) {
      const k = dur ? Math.min(1, Math.max(0, (t - t0) / dur)) : 1, s = 1 - (1 - k) ** 4;
      for (const q in e) e[q] = ini[q] + (meta[q] - ini[q]) * s;
      platos.forEach((p, i) => { const a = 90 + Math.min(i, n) * 360 / n; p.a = pi[i].a + (a - pi[i].a) * s; p.o = pi[i].o + ((i < n ? 1 : 0) - pi[i].o) * s; });
      pintar(); if (k < 1) cuadro = requestAnimationFrame(paso);
    })(t0);
  };
}

// Olla de costado, en centímetros. Devuelve un <g> apoyado en y = 0.
let uid = 0;
export function ollaDeCostado(c, linea, hay = true) {
  const r = c.diam / 2, h = c.alto, b = r * .8, id = 'k' + uid++, g = el('g', { class: hay ? '' : 'falta' }), col = linea.color;
  const cuerpo = `M${-r} ${-h}L${-r * .97} ${-h * .55}Q${-b * 1.08} 0 ${-b} 0H${b}Q${b * 1.08} 0 ${r * .97} ${-h * .55}L${r} ${-h}Z`;
  const plana = linea.recta, alto = plana ? 2.2 : 3.4;
  const tapa = plana ? `M${-r - .2} ${-h - .5}V${-h - 2}Q${-r} ${-h - 2.6} ${-r + 1.4} ${-h - 2.6}H${r - 1.4}Q${r} ${-h - 2.6} ${r + .2} ${-h - 2}V${-h - .5}Z` : `M${-r} ${-h - .8}Q${-r * .8} ${-h - alto - .6} 0 ${-h - alto - .8}T${r} ${-h - .8}Z`;
  if (!hay) { g.append(el('path', { d: cuerpo }), el('path', { d: tapa })); return g; }
  g.append(el('defs', {}, el('linearGradient', { id }, [[0, tono(col, -.28)], [.2, tono(col, .3)], [.42, col], [1, tono(col, -.34)]].map(([o, s]) => el('stop', { offset: o, 'stop-color': s })))));
  const metal = '#c2cacc', rel = `url(#${id})`;
  if (c.mango) g.append(el('path', { d: `M${r - .4} ${-h + 1.6}L${r + 3.4} ${-h + .4}`, stroke: metal, 'stroke-width': 2, 'stroke-linecap': 'butt' }), el('path', { d: `M${r + 3} ${-h + .6}Q${r + 9} ${-h - 2} ${r + 15} ${-h - .8}`, stroke: tono(col, -.1), 'stroke-width': 2.2, 'stroke-linecap': 'round', fill: 'none' }));
  else [1, -1].forEach(s => g.append(el('path', { d: `M${s * (r - 1)} ${-h + .5}H${s * (r + 2.4)}Q${s * (r + 4.4)} ${-h + .5} ${s * (r + 4.1)} ${-h + 1.6}Q${s * (r + 3)} ${-h + 2.5} ${s * (r - 1)} ${-h + 2.9}Z`, fill: plana ? tono(col, -.15) : metal, stroke: plana ? tono(col, -.15) : metal, 'stroke-width': .7, 'stroke-linejoin': 'round' })));
  g.append(el('path', { d: cuerpo, fill: rel }), el('path', { d: tapa, fill: rel }), el('rect', { x: -r - .15, y: -h - .9, width: 2 * r + .3, height: 1.1, rx: .4, fill: plana ? tono(col, -.35) : '#d5dbdc' }));
  if (!plana) g.append(el('rect', { x: -.8, y: -h - alto - 2.2, width: 1.6, height: 1.8, fill: metal }), el('rect', { x: -2.8, y: -h - alto - 3.7, width: 5.6, height: 1.8, rx: .9, fill: rel }));
  return g;
}

export function crearHornalla(svg, c, linea) {
  svg.append(el('defs', {}, el('linearGradient', { id: 'llama', x1: 0, y1: 1, x2: 0, y2: 0 }, [[0, '#1f5cff'], [.55, '#4fa3ff'], [1, '#d6f0ff']].map(([o, s]) => el('stop', { offset: o, 'stop-color': s })))));
  const olla = ollaDeCostado(c, linea); olla.setAttribute('transform', 'translate(0 -5)');
  const llamas = el('g');
  svg.append(olla, el('path', { d: 'M-15-4.6H15M-13-4.6V2.6M13-4.6V2.6', stroke: '#93a9aa', 'stroke-width': .8, fill: 'none', 'stroke-linecap': 'round' }), llamas,
    el('rect', { x: -5, y: 0, width: 10, height: 1.5, rx: .5, fill: '#c9d5d5' }), el('rect', { x: -4, y: 1.5, width: 8, height: 1.4, fill: '#6f8788' }), el('path', { d: 'M-24 3.2H24', stroke: '#c9d5d5', 'stroke-width': .7, 'stroke-linecap': 'round' }));
  return f => {
    const w = 9.4 * f.ancho, H = f.alto / 5;
    llamas.replaceChildren(...Array.from({ length: f.llamas }, (_, i) => {
      const u = i / (f.llamas - 1) * 2 - 1, x0 = u * 4.4, x1 = u * w, h = H * (1 - .12 * Math.abs(u));
      const p = el('path', { d: `M${x0 - .55} .2Q${x1 - .9} ${-h * .5} ${x1} ${-h}Q${x1 + .9} ${-h * .5} ${x0 + .55} .2Z`, fill: 'url(#llama)', class: 'llama' });
      p.style.animationDelay = `${-(i * 137 % 700)}ms`; return p;
    }));
  };
}
