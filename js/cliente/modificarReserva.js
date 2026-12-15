//JAVASCRIPT DE vistas/cliente/modificarReserva.ejs (EN UN ARCHIVO APARTE: LA CSP NO PERMITE SCRIPTS EN LÍNEA)
document.querySelector('form').addEventListener('submit', function(event) {
    const consentimiento = document.querySelector('.consentimiento');
    const opciones = document.querySelectorAll('.opcion-menu');
    const nota = document.querySelector('.nota-reserva');
    const hayOpciones = Array.from(opciones).some(opcion => opcion.checked);
    const hayNota = nota.value.trim() !== '';
    if ((hayOpciones || hayNota) && !consentimiento.checked) {
        event.preventDefault();
        alert('Debes aceptar el consentimiento para guardar preferencias de menú o notas.');
        consentimiento.focus();
    }
});
