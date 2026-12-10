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

//ALGUNAS PÁGINAS NO TIENEN MENÚ DESPLEGABLE: SIN ESTA COMPROBACIÓN EL SCRIPT SE PARARÍA
if (botonMenu && botones) {
    botonMenu.addEventListener("click", () => {
        botones.classList.toggle("abierto");
    });
}
