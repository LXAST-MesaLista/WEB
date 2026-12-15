//JAVASCRIPT DE vistas/trabajador/consultarBloqueos.ejs (EN UN ARCHIVO APARTE: LA CSP NO PERMITE SCRIPTS EN LÍNEA)
//RECUPERAR LOS ELEMENTOS DEL FORMULARIO
const formulario = document.getElementById('formCrearBloqueo');
const bloquearTodas = document.getElementById('bloquearTodas');
const seleccionMesas = document.getElementById('seleccionMesas');
const camposMesas = document.getElementById('camposMesas');
const textoMesas = document.getElementById('textoMesas');
//GUARDAR LOS IDENTIFICADORES DE LAS MESAS SELECCIONADAS
const mesasSeleccionadas = new Set();
//ACTUALIZAR LOS CAMPOS OCULTOS DEL FORMULARIO
function actualizarSeleccion() {
    camposMesas.replaceChildren();
    const codigos = [];
    mesasSeleccionadas.forEach(id => {
        const campo = document.createElement('input');
        campo.type = 'hidden';
        campo.name = 'table_ids';
        campo.value = id;
        camposMesas.appendChild(campo);
        const mesa = document.querySelector(
            `[data-mesa-id="${id}"]`
        );
        if (mesa) {
            const codigo = mesa.querySelector('strong');
            codigos.push(codigo ? codigo.textContent : id);
        }
    });
    textoMesas.textContent = codigos.length > 0
        ? codigos.join(', ')
        : 'Todavía no has seleccionado ninguna mesa.';
}
//PERMITIR SELECCIONAR Y DESELECCIONAR MESAS
document.querySelectorAll('[data-mesa-id]').forEach(elemento => {
    elemento.addEventListener('click', () => {
        if (bloquearTodas.checked) {
            return;
        }
        const id = elemento.dataset.mesaId;
        if (mesasSeleccionadas.has(id)) {
            mesasSeleccionadas.delete(id);
            elemento.classList.remove('seleccionada');
        } else {
            mesasSeleccionadas.add(id);
            elemento.classList.add('seleccionada');
        }
        actualizarSeleccion();
    });
});
//BLOQUEAR TODO EL RESTAURANTE
bloquearTodas.addEventListener('change', () => {
    seleccionMesas.style.display = bloquearTodas.checked
        ? 'none'
        : 'block';
    if (bloquearTodas.checked) {
        mesasSeleccionadas.clear();
        document.querySelectorAll('[data-mesa-id]').forEach(elemento => {
            elemento.classList.remove('seleccionada');
        });
        actualizarSeleccion();
    }
});
//COMPROBAR LA SELECCIÓN ANTES DE ENVIAR
formulario.addEventListener('submit', event => {
    if (!bloquearTodas.checked && mesasSeleccionadas.size === 0) {
        event.preventDefault();
        alert('Selecciona al menos una mesa o marca la opción de bloquear todas las mesas.');
    }
    const desde = document.getElementById('from').value;
    const hasta = document.getElementById('to').value;
    if (desde >= hasta) {
        event.preventDefault();
        alert('La hora de inicio debe ser anterior a la hora de finalización.');
    }
});
