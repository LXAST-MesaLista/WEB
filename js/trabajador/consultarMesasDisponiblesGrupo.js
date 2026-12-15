//JAVASCRIPT DE vistas/trabajador/consultarMesasDisponiblesGrupo.ejs (EN UN ARCHIVO APARTE: LA CSP NO PERMITE SCRIPTS EN LÍNEA)
//RECUPERAR LOS ELEMENTOS DEL FORMULARIO
const formulario = document.getElementById('formAceptarSolicitud');
const contenedorSeleccionadas = document.getElementById('mesasSeleccionadas');
const contenedorIdentificadores = document.getElementById('identificadoresMesas');
//GUARDAR LOS IDENTIFICADORES DE LAS MESAS SELECCIONADAS
const seleccionadas = new Set();
//ACTUALIZAR LA SELECCIÓN
function actualizarSeleccion() {
    const ids = Array.from(seleccionadas);
    contenedorSeleccionadas.textContent =
        ids.length > 0
            ? 'Mesas seleccionadas: ' + ids.join(', ')
            : 'Todavía no has seleccionado ninguna mesa.';
    //LIMPIAR LOS CAMPOS OCULTOS
    contenedorIdentificadores.innerHTML = '';
    //CREAR UN CAMPO OCULTO POR CADA MESA
    ids.forEach(id => {
        const campo = document.createElement('input');
        campo.type = 'hidden';
        campo.name = 'table_ids';
        campo.value = id;
        contenedorIdentificadores.appendChild(campo);
    });
}
//PERMITIR SELECCIONAR Y DESELECCIONAR MESAS
document.querySelectorAll('[data-mesa-id]').forEach(mesa => {
    mesa.addEventListener('click', () => {
        const id = mesa.dataset.mesaId;
        if (seleccionadas.has(id)) {
            seleccionadas.delete(id);
            mesa.classList.remove('seleccionada');
        } else {
            seleccionadas.add(id);
            mesa.classList.add('seleccionada');
        }
        actualizarSeleccion();
    });
});
//COMPROBAR QUE SE HA SELECCIONADO ALGUNA MESA
if (formulario) {
    formulario.addEventListener('submit', evento => {
        if (seleccionadas.size === 0) {
            evento.preventDefault();
            alert('Debes seleccionar al menos una mesa.');
        }
    });
}
