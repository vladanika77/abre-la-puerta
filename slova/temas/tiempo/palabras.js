// Погода. Человечек из js/figura.js показывает, что в такую погоду делают.
// Где стоит человечек: nieve — слева, чтобы не закрывать зайчика.
window.FIG_AT = Object.assign(window.FIG_AT || {}, { nieve: 'bl' });

tema('tiempo', `

СОНЦЕ = sol
ДОЩ = lluvia
СНІГ = nieve
ВІТЕР = viento
ХМАРА = nube
ГРОЗА = tormenta
ВЕСЕЛКА = arcoiris

`);
