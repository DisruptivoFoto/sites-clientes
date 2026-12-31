// WhatsApp de Ale, solo dígitos. Si cambia, buscar también el número en index.html.
export const WHATSAPP = '5492964557025';

// Medidas y rendimiento: fichas de producto de essen.com.ar, diciembre de 2026.
// alto: altura aproximada del cuerpo en cm, calculada con el volumen y el diámetro (solo para el dibujo).
export const CACEROLAS = [
  { id: '18', nombre: 'Cacerola con mango de 18 cm', corto: '18 cm', diam: 18, litros: '2,1', alto: 8.5, rinde: 'para 2 o 3', nota: 'También sirve para salsas y rellenos cuando ya tenés una más grande.', mango: true },
  { id: '20', nombre: 'Cacerola de 20 cm', corto: '20 cm', diam: 20, litros: '3,3', alto: 10.5, rinde: 'para 1 o 2 adultos y hasta 2 chicos', nota: 'La medida de todos los días en una casa chica.' },
  { id: '24', nombre: 'Cacerola de 24 cm', corto: '24 cm', diam: 24, litros: '4,5', alto: 10.5, rinde: 'para 4 o 5', nota: 'Es la más vendida de Essen, y la que más complementos acepta.' },
  { id: '28', nombre: 'Cacerola de 28 cm', corto: '28 cm', diam: 28, litros: '6,1', alto: 10.5, rinde: 'para 5 o 6', nota: 'Ancha, cómoda para carnes, tartas y presas de pollo.' },
  { id: '8l', nombre: 'Cacerola de 8 litros', corto: '8 litros', diam: 28, litros: '8,8', alto: 15, rinde: 'para hasta 8', nota: 'Mismo ancho que la de 28, pero más alta: pastas, locro, guisos grandes.' },
  { id: '12l', nombre: 'Cacerola de 12 litros', corto: '12 litros', diam: 33, litros: '12', alto: 15, rinde: 'para 12', nota: 'Para cuando viene toda la familia.' },
];
export const paraCuantos = n => CACEROLAS[n <= 2 ? 0 : n === 3 ? 1 : n === 4 ? 2 : n <= 6 ? 3 : n <= 8 ? 4 : 5];

export const LINEAS = {
  capri:  { nombre: 'Capri',  color: '#0f8f92', fondo: '#d3ecea', tiene: ['18', '24', '28', '8l'], nota: 'Turquesa. Sale en cuatro medidas.' },
  terra:  { nombre: 'Terra',  color: '#6b6058', fondo: '#e6e1dc', tiene: ['18', '20', '24', '28', '8l'], nota: 'Marrón topo. La línea con más medidas para elegir.' },
  rosa:   { nombre: 'Rosa',   color: '#efb3c8', fondo: '#fbe6ed', tiene: ['18', '24'], nota: 'Rosa claro. Viene en 18 y 24 cm.' },
  nuit:   { nombre: 'Nuit',   color: '#35373b', fondo: '#dfe2e6', tiene: ['18', '24', '28', '12l'], recta: true, detalle: { 18: 'Viene en set', 24: 'Suelta o en set', 28: 'Viene en set', '12l': 'Con tapa grill' }, nota: 'Negra por dentro y por fuera.' },
  forest: { nombre: 'Forest', color: '#1d4d36', fondo: '#d9e8dd', tiene: ['24'], recta: true, detalle: { 24: 'Viene en set' }, nota: 'Verde oscuro. Se vende como set.' },
};

export const COCCIONES = {
  guisos:    { texto: 'Guisos y cazuelas' },
  plancha:   { texto: 'Carnes a la plancha', pieza: 'Bifera con asas', detalle: '33 × 23 cm. Rinde para 4.' },
  masas:     { texto: 'Tortas y panes' },
  flanes:    { texto: 'Flanes y budines', pieza: 'Savarín', detalle: 'Va dentro de la cacerola. Hay de 18, 24 y 28 cm.' },
  frituras:  { texto: 'Frituras', pieza: 'Cestillo freidor', detalle: 'Se usa con la cacerola.' },
  vapor:     { texto: 'Verduras al vapor', pieza: 'Vaporizador', detalle: 'La medida va según tu cacerola.' },
  salteados: { texto: 'Salteados', pieza: 'Sartén de 24 cm', detalle: '2,8 litros. Rinde para 4 o 5.' },
};

export const FUEGOS = {
  maximo: { nombre: 'Máximo', giro: 0,    llamas: 11, alto: 25, ancho: 1,    como: 'La llama cubre toda la base, sin pasarse de los bordes.', para: ['Dorar la carne', 'Frituras', 'Salteados', 'Vapor, hasta que rompe el hervor'] },
  medio:  { nombre: 'Medio',  giro: 80,  llamas: 9,  alto: 24, ancho: 0.68, como: 'La llama toca la base, pero no llega a cubrirla.', para: ['Terminar los grillados', 'Baño de María con savarín u otro complemento'] },
  minimo: { nombre: 'Mínimo', giro: 160, llamas: 7,  alto: 21, ancho: 0.46, como: 'La llama apenas toca la base.', para: ['Guisos y cazuelas', 'Terminar la carne ya dorada', 'Terminar el vapor'] },
  corona: { nombre: 'Corona', giro: 240, llamas: 9,  alto: 8,  ancho: 0.46, como: 'Una coronita baja, que no pasa la altura del mechero.', para: ['Tortas, panes y masas', 'Verduras rellenas', 'Baño de María sin complementos'] },
};
