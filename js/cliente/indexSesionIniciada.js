//JAVASCRIPT DE vistas/cliente/indexSesionIniciada.ejs (EN UN ARCHIVO APARTE: LA CSP NO PERMITE SCRIPTS EN LÍNEA)
const galeria = document.querySelector('.fotosMovimiento');

if(galeria){
const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
            entrada.target.classList.add('is-visible');
        }
    });
});

observador.observe(galeria);
}

const botonMenu = document.getElementById("botonMenu");
const botones = document.querySelector(".botones");

botonMenu.addEventListener("click", () => {
    botones.classList.toggle("abierto");
});
