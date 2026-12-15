//JAVASCRIPT DE vistas/cliente/solicitarReservaGrupo.ejs (EN UN ARCHIVO APARTE: LA CSP NO PERMITE SCRIPTS EN LÍNEA)
//COMPROBAR EL CONSENTIMIENTO SI SE HA ESCRITO UNA NOTA
const formulario = document.querySelector('form[action="/solicitarReservaGrupo"]');
if (formulario) {
    formulario.addEventListener('submit', function(event) {
        const nota = document.getElementById('note').value.trim();
        const consentimiento = document.getElementById('consent').checked;
        if (nota && !consentimiento) {
            event.preventDefault();
            alert('Debes aceptar el consentimiento para enviar la nota.');
        }
    });
}
