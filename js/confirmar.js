//PIDE CONFIRMACIÓN ANTES DE ENVIAR LOS FORMULARIOS CON data-confirmar="pregunta".
//ANTES ERA onsubmit="return confirm(...)" EN LA PÁGINA, QUE LA CSP NO PERMITE
document.querySelectorAll('form[data-confirmar]').forEach((formulario) => {
    formulario.addEventListener('submit', (evento) => {
        if (!window.confirm(formulario.dataset.confirmar)) {
            evento.preventDefault();
        }
    });
});
