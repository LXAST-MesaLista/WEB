//JAVASCRIPT DE vistas/admin/configurarServicio.ejs (EN UN ARCHIVO APARTE: LA CSP NO PERMITE SCRIPTS EN LÍNEA)
const formulario = document.getElementById('formConfiguracion');
if (formulario) {
    formulario.addEventListener('submit', function (evento) {
        const valores = {};
        document.querySelectorAll('.valorConfiguracion').forEach(input => {
            valores[input.dataset.parametro] = Number(input.value);
        });
        document.getElementById('configuracion').value = JSON.stringify(valores);
    });
}
