// Живой человечек есть у глаголов из js/figura.js. Если картинки нет, он показывает глагол один, на всю сцену.
// Где стоит человечек, чтобы не закрывать главное на картинке. Обычно справа внизу.
window.FIG_AT = Object.assign(window.FIG_AT || {}, { dormir: 'bl', nadar: 'bl', dibujar: 'tr', ayudar: 'tr small', dar: 'bc small', imprimir: 'tl', lavar: 'tl', querer: 'tl small' });

tema('verbos', `

ЇСТИ = comer
ПИТИ = beber
СПАТИ = dormir
ГРАТИ = jugar
БІГТИ = correr
СТРИБАТИ = saltar
ЙТИ = ir
ГУЛЯТИ = pasear
ДИВИТИСЯ = ver
ЧИТАТИ = leer
ПИСАТИ = escribir
МАЛЮВАТИ = dibujar
ВЧИТИСЯ = estudiar
ДУМАТИ = pensar
ДРУКУВАТИ = imprimir
СПІВАТИ = cantar
ТАНЦЮВАТИ = bailar
ПЛАВАТИ = nadar
ДУТИ = soplar
МИТИ = lavar
ДАВАТИ = dar
ХОТІТИ = querer
ДОПОМАГАТИ = ayudar
ОБІЙМАТИ = abrazar
УСМІХАТИСЯ = sonreir
ПЛАКАТИ = llorar

`);
