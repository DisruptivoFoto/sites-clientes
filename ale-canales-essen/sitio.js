import { WHATSAPP, CACEROLAS, LINEAS, COCCIONES, FUEGOS, paraCuantos } from './datos.js';
import { crearMesa, crearPlato, ollaDeCostado, crearHornalla, el } from './dibujos.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const nodo = (t, p = {}, ...h) => { const e = Object.assign(document.createElement(t), p); e.append(...h); return e; };
let personas = 4, linea = 'capri';

const contactar = texto => window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');

/* Mesa */
const ponerMesa = crearMesa($('#mesa'));
$('#plato').append(...crearPlato(3));
const medida = c => c.id === '12l' ? '33 cm de diámetro, rinde para 12.' : `${c.litros} litros, ${c.rinde}.`;
const somos = () => personas === 1 ? 'En casa cocino para una persona' : `Somos ${personas} en casa`;
function actualizarMesa() {
  const c = paraCuantos(personas), disponible = Object.values(LINEAS).find(l => l.tiene.includes(c.id));
  ponerMesa(personas, c, disponible.color);
  $('#cuantos').textContent = personas;
  $('#r-nombre').textContent = c.nombre;
  $('#r-datos').textContent = medida(c);
  $('#r-nota').textContent = c.nota;
  $('[data-paso="-1"]').disabled = personas === 1; $('[data-paso="1"]').disabled = personas === 12;
  actualizarComanda();
}
$$('[data-paso]').forEach(b => b.addEventListener('click', () => { personas = Math.min(12, Math.max(1, personas + +b.dataset.paso)); actualizarMesa(); }));
$('#consultar').addEventListener('click', () => { const c = paraCuantos(personas); contactar(`Hola Ale, vi tu página. ${somos()} y me interesa la ${c.nombre.toLowerCase()}. ¿Me pasás precio y promociones?`); });

/* Comanda */
$('#cocciones').append(...Object.entries(COCCIONES).map(([k, v]) => nodo('label', {}, nodo('input', { type: 'checkbox', name: 'coccion', value: k, checked: k === 'guisos' }), nodo('span', { textContent: v.texto }))));
function armarPedido() {
  const f = new FormData($('#form')), sel = f.getAll('coccion'), cocina = f.get('cocina'), c = paraCuantos(personas), piezas = [];
  let aviso = '';
  if (cocina === 'induccion') {
    piezas.push(['Cacerola con tapa sartén Nuit de 24 cm', 'Línea Inducción, con base de acero magnético.']);
    aviso = 'Para inducción sirve solo esa línea.' + (personas > 5 ? ` Como son ${personas}, te digo si te alcanza.` : '') + (sel.some(k => COCCIONES[k].pieza) ? ' Los complementos te los confirmo yo.' : '');
  } else {
    const usos = [sel.includes('guisos') && 'guisos', sel.includes('masas') && 'tortas y panes sin prender el horno'].filter(Boolean).join(', ');
    piezas.push([c.nombre, medida(c) + (usos ? ` Para ${usos}.` : '')]);
    sel.forEach(k => { const v = COCCIONES[k]; if (v.pieza) piezas.push([v.pieza, k === 'flanes' && ![18, 24, 28].includes(c.diam) ? 'Hay de 18, 24 y 28 cm. Te digo con qué cacerola va.' : v.detalle]); });
    const chicas = [sel.includes('plancha') && 'la bifera', sel.includes('salteados') && 'la sartén'].filter(Boolean);
    if (personas > 5 && chicas.length) aviso = `Para ${personas}, ${chicas.join(' y ')} se ${chicas.length > 1 ? 'usan' : 'usa'} en tandas.`;
  }
  return { sel, cocina, lugar: f.get('lugar').trim(), piezas, aviso };
}
const COCINAS = { gas: 'a gas', electrica: 'eléctrica', induccion: 'a inducción' };
function actualizarComanda() {
  const p = armarPedido();
  $('#c-mesa').textContent = `Mesa para ${personas}`;
  $('#c-lista').replaceChildren(...p.piezas.map(([n, d]) => nodo('li', {}, nodo('b', { textContent: n }), nodo('span', { textContent: d }))));
  $('#c-aviso').textContent = p.aviso; $('#c-aviso').hidden = !p.aviso;
  $('#c-pie').textContent = `Cocina ${COCINAS[p.cocina]}.` + (p.lugar ? ` Envío a ${p.lugar}.` : '');
}
$('#form').addEventListener('input', actualizarComanda);
$('#form').addEventListener('submit', e => e.preventDefault());
$('#mandar').addEventListener('click', () => {
  const p = armarPedido();
  contactar([`Hola Ale, armé mi comanda en tu página. ${somos()} y tengo cocina ${COCINAS[p.cocina]}.`,
    p.sel.length ? `Cocino seguido: ${p.sel.map(k => COCCIONES[k].texto.toLowerCase()).join(', ')}.` : '',
    `Me interesa:\n${p.piezas.map(([n]) => '- ' + n).join('\n')}`, p.lugar ? `El envío sería a ${p.lugar}.` : '', '¿Me pasás precio y promociones?'].filter(Boolean).join('\n'));
});

/* Alacena */
$('#colores').append(...Object.entries(LINEAS).map(([k, l]) => { const s = nodo('span', { textContent: l.nombre }); s.style.setProperty('--c', l.color); return nodo('label', {}, nodo('input', { type: 'radio', name: 'linea', value: k, checked: k === linea }), s); }));
function actualizarAlacena() {
  const l = LINEAS[linea];
  $('#medidas').style.setProperty('--fondo', l.fondo); $('#linea-nota').textContent = l.nota;
  $('#estante').replaceChildren(...CACEROLAS.map(c => {
    const hay = l.tiene.includes(c.id), izq = c.diam / 2 + 5, der = c.mango ? c.diam / 2 + 17 : izq, w = izq + der;
    const svg = el('svg', { viewBox: `${-izq} -23 ${w} 23`, 'aria-hidden': 'true' }, ollaDeCostado(c, l, hay));
    const li = nodo('li', { className: hay ? '' : 'sin' }, svg, nodo('div', {}, nodo('b', { textContent: c.corto }), nodo('span', { textContent: !hay ? `No viene en ${l.nombre}` : l.detalle ? l.detalle[c.id] : `${c.litros} litros, ${c.rinde}` })));
    li.style.setProperty('--w', w); return li;
  }));
}
$('#colores').addEventListener('change', e => { linea = e.target.value; actualizarAlacena(); });

/* Fuegos */
const prender = crearHornalla($('#hornalla'), CACEROLAS[2], LINEAS.capri), claves = Object.keys(FUEGOS);
let fuego = 'corona';
$('#fuego-opciones').append(...claves.map(k => nodo('label', {}, nodo('input', { type: 'radio', name: 'fuego', value: k, checked: k === fuego }), nodo('span', { textContent: FUEGOS[k].nombre }))));
function actualizarFuego() {
  const f = FUEGOS[fuego]; prender(f); $('#perilla').style.setProperty('--giro', f.giro + 'deg');
  $('#f-como').textContent = f.como; $('#f-para').replaceChildren(...f.para.map(t => nodo('li', { textContent: t })));
}
$('#fuego-opciones').addEventListener('change', e => { fuego = e.target.value; actualizarFuego(); });
$('#perilla').addEventListener('click', () => { fuego = claves[(claves.indexOf(fuego) + 1) % 4]; $(`[name=fuego][value=${fuego}]`).checked = true; actualizarFuego(); });

actualizarMesa(); actualizarAlacena(); actualizarFuego();

/* Partículas del WhatsApp flotante: giran alrededor del botón y, cuando se mueve la página o el mouse, salen en cantidad como una estela */
{
  const caja = $('.flotante'), lienzo = caja.querySelector('canvas'), boton = caja.querySelector('a'), ctx = lienzo.getContext('2d');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const colores = ['#ffc837', '#ffb300', '#f7a400'], TOPE = 420, CALMA = 70;
  let chispas = [], ancho = 0, alto = 0, cx = 0, cy = 0, mw = 0, mh = 0;
  let antes = 0, pendiente = 0, cuadro = 0, energia = 0, viento = 0, scrollAntes = scrollY, encima = false;

  const medir = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2), l = lienzo.getBoundingClientRect(), b = boton.getBoundingClientRect();
    ancho = l.width; alto = l.height; mw = b.width / 2; mh = b.height / 2; cx = b.left - l.left + mw; cy = b.top - l.top + mh;
    lienzo.width = ancho * dpr; lienzo.height = alto * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineCap = 'round';
  };
  const nacer = () => {
    const a = Math.random() * Math.PI * 2, recto = Math.max(0, mw - mh) * (Math.random() * 2 - 1), v = 18 + Math.random() * 34 + energia * 90 * Math.random();
    chispas.push({ x: cx + recto + Math.cos(a) * mh, y: cy + Math.sin(a) * mh, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: .45 + Math.random() * .8, vida: 0, dura: .9 + Math.random() * 1.5, fase: Math.random() * 6.3, peso: .5 + Math.random(), color: colores[Math.floor(Math.random() * 3)] });
  };
  const dibujar = t => {
    const dt = Math.min(Math.max((t - antes) / 1000, .001), .05); antes = t;
    const paso = scrollY - scrollAntes; scrollAntes = scrollY;
    // Velocidad de la página: empuja la estela y enciende la cantidad.
    viento += (Math.max(-1, Math.min(1, paso / dt / 1600)) - viento) * Math.min(1, dt * 9);
    energia = Math.max(energia * Math.exp(-dt * 2.2), Math.abs(viento), encima ? .55 : 0);
    for (pendiente += dt * (CALMA + energia * 260); pendiente >= 1; pendiente--) if (chispas.length < TOPE) nacer();
    ctx.clearRect(0, 0, ancho, alto);
    chispas = chispas.filter(p => (p.vida += dt) < p.dura);
    const giro = 130 + energia * 260, empuje = Math.abs(viento);
    for (const p of chispas) {
      const dx = (p.x - cx) / (mw / mh), dy = p.y - cy, d = Math.hypot(dx, dy) || 1, k = p.vida / p.dura;
      const radial = (mh + 6 + p.peso * 22 - d) * 7 * (1 - empuje); // las mantiene en órbita, por fuera del botón
      const ax = -dy / d * giro + dx / d * radial + Math.sin(p.y * .03 + t * .002 + p.fase) * 90 - empuje * 200 * p.peso;
      const ay = dx / d * giro + dy / d * radial + Math.cos(p.x * .03 + t * .0017 + p.fase) * 70 - 20 - empuje * (viento > 0 ? 520 : 260) * p.peso;
      const freno = Math.exp(-dt * 1.5);
      p.vx = (p.vx + ax * dt) * freno; p.vy = (p.vy + ay * dt) * freno; p.x += p.vx * dt; p.y += p.vy * dt;
      ctx.globalAlpha = Math.min(1, k * 10) * (1 - k * k) * (.72 + .28 * Math.sin(t * .012 + p.fase));
      ctx.strokeStyle = p.color; ctx.lineWidth = p.r * 2 * (1 - k * .45);
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .013, p.y - p.vy * .013); ctx.stroke();
    }
    cuadro = requestAnimationFrame(dibujar);
  };
  const arrancar = () => {
    cancelAnimationFrame(cuadro); chispas = []; ctx.clearRect(0, 0, ancho, alto);
    if (quieto.matches) return;
    antes = performance.now(); scrollAntes = scrollY; cuadro = requestAnimationFrame(dibujar);
  };
  new ResizeObserver(medir).observe(lienzo); new ResizeObserver(medir).observe(boton); addEventListener('resize', medir); medir(); arrancar();
  quieto.addEventListener('change', arrancar);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') energia = Math.min(.6, energia + Math.hypot(e.movementX, e.movementY) / 500); }, { passive: true });
  boton.addEventListener('pointerenter', e => { encima = e.pointerType === 'mouse'; energia = 1; });
  boton.addEventListener('pointerleave', () => { encima = false; });
}

// El año del copyright se actualiza solo
document.querySelector('#anio').textContent = new Date().getFullYear();
