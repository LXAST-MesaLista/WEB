//JAVASCRIPT DE vistas/trabajador/modificarMesasReserva.ejs (EN UN ARCHIVO APARTE: LA CSP NO PERMITE SCRIPTS EN LÍNEA)
// CAMBIAR ENTRE LAS CUATRO PESTAÑAS
const botonesPestana = document.querySelectorAll('.pestana');
const contenidos = document.querySelectorAll('.contenido-pestana');

function mostrarPestana(nombre) {

    botonesPestana.forEach(pestana => {
        pestana.classList.remove('activa');
    });

    contenidos.forEach(contenido => {
        contenido.classList.remove('activo');
    });

    document.querySelector(`[data-pestana="${nombre}"]`).classList.add('activa');
    document.getElementById('contenido-' + nombre).classList.add('activo');
}

botonesPestana.forEach(boton => {
    boton.addEventListener('click', () => {
        mostrarPestana(boton.dataset.pestana);
    });
});

// Mostrar primero las mesas actuales.
mostrarPestana('actuales');


// CAMBIAR MESA PRINCIPAL
const formMover = document.getElementById('formMover');

if (formMover) {

    const campoMover = document.getElementById('table_id_mover');
    const textoMover = document.getElementById('textoMover');

    formMover.querySelectorAll('.mesa:not(:disabled)').forEach(mesa => {

        mesa.addEventListener('click', () => {

            formMover.querySelectorAll('.seleccionada').forEach(
                boton => boton.classList.remove('seleccionada')
            );

            mesa.classList.add('seleccionada');

            campoMover.value = mesa.dataset.mesaId;

            textoMover.textContent =
                'Nueva mesa principal: ' + mesa.dataset.mesaCode;

        });

    });
    formMover.addEventListener('submit', evento => {
        if (!campoMover.value) {
            evento.preventDefault();
            alert('Debes seleccionar una nueva mesa principal.');
        }

    });

}
//UNIR MESAS
const formUnir = document.getElementById('formUnir');
if (formUnir) {
    const textoUnir = document.getElementById('textoUnir');
    const camposUnir = document.getElementById('camposMesasUnir');
    const seleccionadas = new Map();
    formUnir.querySelectorAll(
        '.mesa:not(:disabled), .mesa-extra:not(:disabled)'
    ).forEach(mesa => {
        mesa.addEventListener('click', () => {
            const id = mesa.dataset.mesaId;
            const codigo = mesa.dataset.mesaCode;
            if (seleccionadas.has(id)) {

                seleccionadas.delete(id);
                mesa.classList.remove('seleccionada');
            } else {
                seleccionadas.set(id, codigo);
                mesa.classList.add('seleccionada');
            }
            textoUnir.textContent =
                seleccionadas.size > 0
                    ? 'Mesas seleccionadas: ' +
                      Array.from(seleccionadas.values()).join(', ')
                    : 'Todavía no has seleccionado ninguna mesa.';
            camposUnir.innerHTML = '';
            seleccionadas.forEach((codigo, id) => {
                const campo = document.createElement('input');
                campo.type = 'hidden';
                campo.name = 'table_ids';
                campo.value = id;
                camposUnir.appendChild(campo);
            });
        });
    });
    formUnir.addEventListener('submit', evento => {
        if (seleccionadas.size === 0) {
            evento.preventDefault();
            alert('Debes seleccionar al menos una mesa para unir.');
        }
    });
}
//SEPARAR UNA MESA
const formSeparar = document.getElementById('formSeparar');
if (formSeparar) {
    const campoSeparar = document.getElementById('table_id_separar');
    const textoSeparar = document.getElementById('textoSeparar');
    formSeparar.querySelectorAll(
        '.mesa:not(:disabled), .mesa-extra:not(:disabled)'
    ).forEach(mesa => {
        mesa.addEventListener('click', () => {
            formSeparar.querySelectorAll('.seleccionada').forEach(boton => boton.classList.remove('seleccionada'));
            mesa.classList.add('seleccionada');
            campoSeparar.value = mesa.dataset.mesaId;
            textoSeparar.textContent ='Mesa seleccionada para separar: ' + mesa.dataset.mesaCode;
        });
    });
    formSeparar.addEventListener('submit', evento => {
        if (!campoSeparar.value) {
            evento.preventDefault();
            alert('Debes seleccionar una mesa para separar.');
        }
    });
}
