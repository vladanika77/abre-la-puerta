// Погода. Человечек из js/figura.js показывает, что в такую погоду делают.
// Подробно: файл «Как добавить слово.txt».
// Где стоит человечек: nieve — слева, чтобы не закрывать зайчика.
window.FIG_AT = Object.assign(window.FIG_AT || {}, { nieve: 'bl' });

tema('tiempo', `

SOL
LLUVIA
NIEVE
VIENTO
NUBE
TORMENTA
ARCOÍRIS

`);
