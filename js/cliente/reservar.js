//JAVASCRIPT DE vistas/cliente/reservar.ejs (EN UN ARCHIVO APARTE: LA CSP NO PERMITE SCRIPTS EN LÍNEA)
document.querySelectorAll('form[action="/confirmarReserva"]').forEach(form => {
    form.addEventListener('submit', function(event) {
        const consentimiento = form.querySelector('.consentimiento');
        const opciones = form.querySelectorAll('.opcion-menu:checked');
        const nota = form.querySelector('.nota-reserva');
        const hayPreferencias =
            opciones.length > 0 ||
            nota.value.trim() !== '';
        if (hayPreferencias && !consentimiento.checked) {
            event.preventDefault();
            alert(
                'Debes aceptar el consentimiento para indicar opciones de menú o escribir una nota.'
            );
            consentimiento.focus();
        }
    });
});
