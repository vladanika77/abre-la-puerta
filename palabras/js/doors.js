// Список дверей. Новая дверь = новая строка: слово, голос, цвет и четыре картинки.
// Картинка — это файл из папки images/ (или полный путь к картинке темы), или рисунок из ART.
// Длинное название делится на две строки знаком |.
(function () {
  const splash = c => `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#fff8e6"/>
    <path fill="${c}" d="M50 14c9-3 11 9 19 9 9 0 17-5 20 3s-7 12-6 20 12 9 9 18-14 3-20 9 0 17-9 19-10-9-18-10-15 8-22 2 2-14-2-21-15-7-14-16 13-6 17-13-3-17 5-21 13 4 21 1z"/>
    <circle cx="13" cy="16" r="5" fill="${c}"/><circle cx="88" cy="86" r="6" fill="${c}"/><circle cx="12" cy="88" r="3.500" fill="${c}"/>
    <path d="M36 35q7-9 18-8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/></svg>`;
  // Человечек: голова + толстые линии. a — руки, b — ноги, t — туловище.
  const man = (bg, shirt, head, t, a, b, extra = '', front = '') => `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="${bg}"/>${extra}
    <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${b}" stroke="#2f3e6b" stroke-width="9"/><path d="${a}" stroke="#f2b98c" stroke-width="7"/><path d="${t}" stroke="${shirt}" stroke-width="17"/></g>
    <circle cx="${head[0]}" cy="${head[1]}" r="12" fill="#f7c79d"/><path d="M${head[0] - 12} ${head[1] - 1}a12 12 0 0 1 24 0q-12-7-24 0z" fill="#6b3a1e"/>${face(head)}${front}</svg>`;
  const face = ([x, y, asleep]) => asleep
    ? `<path d="M${x - 7} ${y + 2}q2 2.500 4 0M${x + 3} ${y + 2}q2 2.500 4 0M${x - 2} ${y + 7}h4" fill="none" stroke="#2b1a2f" stroke-width="1.600" stroke-linecap="round"/>`
    : `<circle cx="${x - 4}" cy="${y + 2}" r="1.700" fill="#2b1a2f"/><circle cx="${x + 5}" cy="${y + 2}" r="1.700" fill="#2b1a2f"/><path d="M${x - 4} ${y + 6}q4.500 4 9 0" fill="none" stroke="#2b1a2f" stroke-width="1.800" stroke-linecap="round"/>`;
  const ground = c => `<path d="M0 88H100V100H0z" fill="${c}"/>`;

  window.ART = {
    rojo: splash('#e53935'), azul: splash('#1e78d6'), amarillo: splash('#fbc02d'), verde: splash('#36a64a'),
    correr: man('#bfe6f5', '#e4572e', [62, 21], 'M56 42L49 56', 'M57 41L73 50L83 41M55 41L39 45L31 57', 'M49 62L66 69L63 85M48 62L36 74L18 71', ground('#7cc36a') + '<path d="M6 34H24M3 46H19M8 58H20" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'),
    sentarse: man('#ffe3b3', '#2a9d8f', [44, 25], 'M44 47V61', 'M45 45L57 55L66 60', 'M45 67H68V85', ground('#d99a5b') + '<path d="M28 38V88M28 70H56V88" fill="none" stroke="#8a4b1f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'),
    saltar: man('#d9d0f5', '#f2a900', [50, 20], 'M50 41V53', 'M48 40L31 31L25 15M52 40L69 31L75 15', 'M48 59L33 62L30 75M52 59L67 62L70 75', ground('#8f7fd1') + '<ellipse cx="50" cy="93" rx="21" ry="3.500" fill="#5d4da3"/><path d="M14 82V70M86 82V70" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'),
    dormir: `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#26376e"/><path d="M80 10a13 13 0 1 0 10 19a11 11 0 0 1-10-19z" fill="#ffe08a"/><circle cx="20" cy="16" r="2" fill="#fff"/><circle cx="46" cy="11" r="1.600" fill="#fff"/><circle cx="59" cy="27" r="1.600" fill="#fff"/>
      <path d="M9 42V92M91 62V92M9 80H91" stroke="#8a4b1f" stroke-width="7" stroke-linecap="round"/><rect x="13" y="55" width="30" height="20" rx="8" fill="#fff"/>
      <circle cx="31" cy="52" r="12" fill="#f7c79d"/><path d="M19 51a12 12 0 0 1 24 0q-12-7-24 0z" fill="#6b3a1e"/>${face([31, 52, 1])}<path d="M35 77q2-19 21-18q32 0 32 18z" fill="#e4572e"/><path d="M53 60q-6 7-5 17M70 61q-3 7-2 16" stroke="#ffb199" stroke-width="3" fill="none"/>
      <path d="M50 36h8l-8 9h8M65 40h5l-5 6h5" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  };
  window.DOORS = [
    { word: 'ANIMALES', tema: 'animales', voice: 'animales', color: '#2f8f5b', pics: ['leon', 'jirafa', 'gato', 'mono'] },
    { word: 'VERBOS',   tema: 'verbos',   voice: 'verbos',   color: '#d9542b', pics: ['temas/verbos/abrazar.webp', 'temas/verbos/saltar.webp', 'temas/verbos/lavar.webp', 'temas/verbos/dibujar.webp'] },
    { word: 'CUERPO', tema: 'cuerpo', voice: 'cuerpo', color: '#c4693f', pics: ['temas/cuerpo/ojos.webp', 'temas/cuerpo/mano.webp', 'temas/cuerpo/nariz.webp', 'temas/cuerpo/oreja.webp'] },
    { word: 'SENTIMIENTOS', tema: 'sentimientos', voice: 'sentimientos', color: '#d63f7a', pics: ['temas/sentimientos/feliz.webp', 'temas/sentimientos/triste.webp', 'temas/sentimientos/enojado.webp', 'temas/sentimientos/sorprendido.webp'] },
    { word: 'COMIDA',   tema: 'comida',   voice: 'comida',  color: '#b5762a', pics: ['pan', 'queso', 'sopa', 'temas/comida/pizza.svg'] },
    { word: 'FRUTAS Y|VERDURAS', tema: 'frutas', voice: 'frutas', color: '#c23a5e', pics: ['temas/frutas/manzana.webp', 'temas/frutas/fresa.svg', 'temas/frutas/zanahoria.webp', 'temas/frutas/tomate.webp'] },
    { word: 'BEBIDAS',  tema: 'bebidas',  voice: 'bebidas', color: '#1f8f94', pics: ['temas/bebidas/leche.webp', 'temas/bebidas/zumo.webp', 'temas/bebidas/batido.svg', 'temas/bebidas/chocolate.svg'] },
    { word: 'NÚMEROS', tema: 'numeros', voice: 'numeros', color: '#d1890f', pics: ['temas/numeros/uno.webp', 'temas/numeros/dos.webp', 'temas/numeros/once.webp', 'temas/numeros/veinte.webp'] },
    { word: 'ROPA', tema: 'ropa', voice: 'ropa', color: '#3f7fc4', pics: ['temas/ropa/camisa.webp', 'temas/ropa/pantalon.webp', 'temas/ropa/abrigo.webp', 'temas/ropa/vestido.webp'] },
    { word: 'CASA', tema: 'casa', voice: 'casa', color: '#a8543c', pics: ['temas/casa/cocina.webp', 'temas/casa/bano.webp', 'temas/casa/salon.webp', 'temas/casa/ventana.webp'] },
    { word: 'OBJETOS', tema: 'objetos', voice: 'objetos', color: '#6b7a2c', pics: ['temas/objetos/silla.webp', 'temas/objetos/libro.webp', 'temas/objetos/lapiz.svg', 'temas/objetos/cama.webp'] },
    { word: 'LUGARES', tema: 'lugares', voice: 'lugares', color: '#2f8c7a', pics: ['temas/lugares/casa.webp', 'temas/lugares/parque.webp', 'temas/lugares/hospital.webp', 'temas/lugares/biblioteca.webp'] },
    { word: 'TRANSPORTES', tema: 'transportes', voice: 'transportes', color: '#3a62b5', pics: ['temas/transportes/coche.webp', 'temas/transportes/tren.webp', 'temas/transportes/avion.webp', 'temas/transportes/barco.webp'] },
    { word: 'DEPORTES', tema: 'deportes', voice: 'deportes', color: '#c9472f', pics: ['temas/deportes/futbol.webp', 'temas/deportes/tenis.webp', 'temas/deportes/natacion.webp', 'temas/deportes/baloncesto.webp'] },
    { word: 'PALABRAS|AMABLES', tema: 'amables', voice: 'amables', color: '#8a4fb0', pics: ['temas/amables/hola.webp', 'temas/amables/gracias.webp', 'temas/amables/por_favor.webp', 'temas/amables/adios.webp'] },
    { word: 'FIESTAS', tema: 'fiestas', voice: 'fiestas', color: '#b5365c', pics: ['temas/fiestas/navidad.webp', 'temas/fiestas/cumpleanos.webp', 'temas/fiestas/carnaval.webp', 'temas/fiestas/reyes.webp'] },
    { word: 'FAMILIA', tema: 'familia', voice: 'familia', color: '#c2553a', pics: ['temas/familia/mama.webp', 'temas/familia/papa.webp', 'temas/familia/abuela.webp', 'temas/familia/bebe.webp'] },
    { word: 'NATURALEZA', tema: 'naturaleza', voice: 'naturaleza', color: '#3f8f3a', pics: ['temas/naturaleza/arbol.webp', 'temas/naturaleza/flor.webp', 'temas/naturaleza/mar.webp', 'temas/naturaleza/montana.webp'] },
    { word: 'JUEGOS', tema: 'juegos', voice: 'juegos', color: '#d2438a', pics: ['temas/juegos/pelota.webp', 'temas/juegos/peluche.webp', 'temas/juegos/bloques.webp', 'temas/juegos/tobogan.webp'] },
    { word: 'INSTRUMENTOS', tema: 'instrumentos', voice: 'instrumentos', color: '#b07a1e', pics: ['temas/instrumentos/guitarra.webp', 'temas/instrumentos/piano.webp', 'temas/instrumentos/tambor.webp', 'temas/instrumentos/trompeta.webp'] },
    { word: '¿CÓMO ES?', tema: 'adjetivos', voice: 'adjetivos', color: '#2b86a8', pics: ['temas/adjetivos/rapido.webp', 'temas/adjetivos/lento.webp', 'temas/adjetivos/limpio.webp', 'temas/adjetivos/sucio.webp'] },
    { word: 'SÍ Y NO', tema: 'extra', voice: 'extra', color: '#4d9a3c', pics: ['temas/extra/si.webp', 'temas/extra/no.webp', 'temas/extra/mucho.webp', 'temas/extra/ayuda.webp'] },
    { word: 'PRONOMBRES', tema: 'pronombres', voice: 'pronombres', color: '#a34a8f', pics: ['temas/pronombres/yo.webp', 'temas/pronombres/tu.webp', 'temas/pronombres/nosotros.webp', 'temas/pronombres/ellos.webp'] },
    { word: 'DÍA', tema: 'dia', voice: 'dia', color: '#e08a1e', pics: ['temas/dia/manana.webp', 'temas/dia/tarde.webp', 'temas/dia/noche.webp', 'temas/dia/lunes.webp'] },
    { word: 'FORMAS Y|MEDIDAS', tema: 'formas', voice: 'formas', color: '#4a62c4', pics: ['temas/formas/circulo.webp', 'temas/formas/cuadrado.webp', 'temas/formas/triangulo.webp', 'temas/formas/corazon.webp'] },
    { word: 'COLORES',  tema: 'colores',  voice: 'colores',  color: '#7a4bb0', pics: ['rojo', 'azul', 'amarillo', 'verde'] },
    { word: 'CLIMA',    tema: 'tiempo',   voice: 'clima',    color: '#2673b8', pics: ['sol', 'lluvia', 'arcoiris', 'nieve'] }
  ];
  window.picHTML = p => ART[p] || `<img onerror="this.style.visibility='hidden'" src="${p.includes('/') ? p : `images/${p}.webp`}" alt="" draggable="false">`;
})();
