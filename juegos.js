// Игры на витрине. Новая игра = новая запись. listo: false — дверь закрыта, «скоро».
const JUEGOS = [
  { id: 'oruguita', color: '#b83280', listo: true, zip: 'descargas/oruguita.zip', mb: '&lt;1', idioma: true,
    fotos: ['oruguita/fotos/oruga.svg', 'oruguita/fotos/flechas.svg', 'oruguita/fotos/letras.svg', 'oruguita/fotos/mariposa.svg'],
    es: ['La oruguita', 'Una oruga, un coche, un tren o un avión: aprender las flechas y formar palabras. En español, ucraniano, ruso e inglés.', 'Teclado o tableta'], uk: ['Гусеничка', 'Гусеничка, машинка, паровозик або літачок: вчимо стрілки і збираємо слова. Українською, іспанською, російською та англійською.', 'Клавіатура або планшет'] },
  { id: 'letras', color: '#6a4fb3', listo: true, zip: 'descargas/letras.zip', mb: '&lt;1', idioma: true,
    fotos: ['letras/fotos/letra.svg', 'letras/fotos/salva.svg', 'letras/fotos/mano.svg', 'letras/fotos/tecla.svg'],
    es: ['Lluvia de letras', 'Encontrar cada letra en el teclado. En español, ucraniano, ruso e inglés.'], uk: ['Буквопад', 'Знайти кожну літеру на клавіатурі. Українською, іспанською, російською та англійською.'] },
  { id: 'palabras', color: '#2f8f5b', listo: true, zip: 'descargas/palabras-es.zip', mb: 27,
    fotos: ['palabras/images/leon.webp', 'palabras/temas/verbos/saltar.webp', 'palabras/temas/frutas/manzana.webp', 'palabras/temas/familia/familia.webp'],
    es: ['Palabras', 'En español. 27 temas, 315 palabras.'], uk: ['Слова', 'Іспанською. 27 тем, 315 слів.'] },
  { id: 'slova', color: '#2673b8', listo: true, zip: 'descargas/slova-uk.zip', mb: 28,
    fotos: ['palabras/images/gato.webp', 'palabras/temas/naturaleza/flor.webp', 'palabras/images/sol.webp', 'palabras/temas/juegos/pelota.webp'],
    es: ['Palabras', 'En ucraniano. 27 temas, 315 palabras.'], uk: ['Слова', 'Українською. 27 тем, 315 слів.'] },
  { id: 'frases', color: '#c9472f', listo: false,
    fotos: ['palabras/temas/pronombres/yo.webp', 'palabras/temas/verbos/comer.webp', 'palabras/temas/frutas/manzana.webp', 'palabras/temas/amables/gracias.webp'],
    es: ['Frases', 'De las palabras a las frases.'], uk: ['Речення', 'Від слів до речень.'] }
];
const T = {
  es: { titulo: 'Abre la puerta', lema: 'Juegos para aprender las flechas, encontrar las letras y escribir palabras con el teclado. Para niños que hablan y para los que todavía no.', jugar: 'Jugar', bajar: 'Descargar', pronto: 'Muy pronto', teclado: 'Hace falta un teclado',
    comoT: 'Por dónde empezar', como1: 'Flechas: lleva a la oruguita hasta la comida, paso a paso. No se puede perder.', como2: 'Letras: dispara a la letra que cae pulsando su tecla. Las manos muestran con qué dedo.', como3: 'Palabras: elige una puerta, escucha la palabra y escríbela letra a letra. Se abre el telón y aparece la imagen.', como4: 'Frases: muy pronto.',
    bajarT: 'Cómo descargarlo', bajar1: 'Pulsa «Descargar» y abre el archivo ZIP.', bajar2: 'Elige «Extraer todo».', bajar3: 'En la carpeta, haz doble clic en index.html. Funciona sin internet.' },
  uk: { titulo: 'Відчини двері', lema: 'Ігри, щоб навчитися користуватися стрілками, знаходити літери й писати слова на клавіатурі. Для дітей, які говорять, і для тих, які ще ні.', jugar: 'Грати', bajar: 'Завантажити', pronto: 'Незабаром', teclado: 'Потрібна клавіатура',
    comoT: 'З чого почати', como1: 'Стрілки: веди гусеничку до їжі крок за кроком. Програти не можна.', como2: 'Літери: влуч у літеру, що падає, натиснувши її клавішу. Руки показують, яким пальцем.', como3: 'Слова: вибери двері, послухай слово і набери його по літерах. Завіса відкриється, і з’явиться картинка.', como4: 'Речення: незабаром.',
    bajarT: 'Як завантажити', bajar1: 'Натисни «Завантажити» і відкрий ZIP-файл.', bajar2: 'Вибери «Видобути все».', bajar3: 'У папці двічі клацни index.html. Працює без інтернету.' }
};
function pintar(l) {
  const url = j => `${j.id}/index.html${j.idioma ? '#' + l : ''}`; // игра с четырьмя языками открывается на языке страницы
  const t = T[l]; document.documentElement.lang = l;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t[e.dataset.t]; });
  document.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
  document.getElementById('juegos').innerHTML = JUEGOS.map(j => {
    const fotos = `<span class="fotos">${j.fotos.map(f => `<img src="${f}" alt="">`).join('')}</span><span class="panel"></span><i></i>`;
    return `<article class="${j.listo ? 'listo' : 'pronto'}" style="--c:${j.color}">
      ${j.listo ? `<a class="puerta" href="${url(j)}" aria-label="${t.jugar}: ${j[l][0]}">${fotos}</a>` : `<div class="puerta">${fotos}</div>`}
      <h2>${j[l][0]}</h2><p>${j[l][1]}</p>
      ${j.listo ? `<div class="botones"><a class="jugar" href="${url(j)}">${t.jugar}</a><a class="bajar" href="${j.zip}" download>${t.bajar} <small>${j.mb} MB</small></a></div><p class="nota">⌨ ${j[l][2] || t.teclado}</p>` : `<p class="espera">${t.pronto}</p>`}
    </article>`; }).join('');
}
const guardado = (() => { try { return localStorage.getItem('idioma'); } catch { return null; } })();
document.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { pintar(b.dataset.l); try { localStorage.setItem('idioma', b.dataset.l); } catch {} });
pintar(T[guardado] ? guardado : /^uk/.test(navigator.language) ? 'uk' : 'es');
