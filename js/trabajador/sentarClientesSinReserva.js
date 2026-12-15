//JAVASCRIPT DE vistas/trabajador/sentarClientesSinReserva.ejs (EN UN ARCHIVO APARTE: LA CSP NO PERMITE SCRIPTS EN LÍNEA)
const formulario = document.getElementById('formSentarClientes');
const contenedorSeleccionadas = document.getElementById('mesasSeleccionadas');
const contenedorIdentificadores = document.getElementById('identificadoresMesas');
const seleccionadas = new Set();
function actualizarSeleccion() {
    const botonesSeleccionados = Array.from(document.querySelectorAll('.mesa.seleccionada, .mesa-extra.seleccionada'));

    const codigos = botonesSeleccionados.map(boton => boton.querySelector('strong').textContent);
    contenedorSeleccionadas.textContent =
        codigos.length > 0
            ? 'Mesas seleccionadas: ' + codigos.join(', ')
            : 'Todavía no has seleccionado ninguna mesa.';
    contenedorIdentificadores.innerHTML = '';
    seleccionadas.forEach(id => {
        const campo = document.createElement('input');
        campo.type = 'hidden';
        campo.name = 'idsMesas';
        campo.value = id;
        contenedorIdentificadores.appendChild(campo);
    });
}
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

if (formulario) {
    formulario.addEventListener('submit', evento => {
        if (seleccionadas.size === 0) {
            evento.preventDefault();
            alert('Debes seleccionar al menos una mesa.');
        }
    });
}
