//COLOCA LAS MESAS DEL PLANO SEGÚN SUS ATRIBUTOS data-x Y data-y (EN PÍXELES).
//ANTES LO HACÍA UN style="left: ...; top: ..." EN LA PÁGINA, QUE LA CSP NO PERMITE
document.querySelectorAll('[data-x][data-y]').forEach((elemento) => {
    const x = Number(elemento.dataset.x);
    const y = Number(elemento.dataset.y);
    if (elemento.dataset.x !== '' && elemento.dataset.y !== '' && Number.isFinite(x) && Number.isFinite(y)) {
        elemento.style.left = x + 'px';
        elemento.style.top = y + 'px';
    }
});
