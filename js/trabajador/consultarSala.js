//JAVASCRIPT DE vistas/trabajador/consultarSala.ejs (EN UN ARCHIVO APARTE: LA CSP NO PERMITE SCRIPTS EN LÍNEA)
//RECUPERAR LOS DATOS DE TODAS LAS MESAS
let mesas = JSON.parse(document.getElementById('datos-mesas').textContent);
//RECUPERAR LA FICHA DE INFORMACION
const fichaMesa = document.getElementById('fichaMesa');
//TRADUCIR LOS ESTADOS DE LAS MESAS
function traducirEstado(estado) {
    const estados = {
        free: 'Libre',
        occupied: 'Ocupada',
        blocked: 'Bloqueada',
        out_of_service: 'Fuera de servicio'
    };

    return estados[estado] || estado || 'No disponible';
}
//AÑADIR UN DATO A LA FICHA
function agregarDato(etiqueta, valor) {
    const parrafo = document.createElement('p');
    const negrita = document.createElement('strong');
    negrita.textContent = etiqueta + ': ';
    const texto = document.createElement('span');
    texto.textContent =
        valor !== null && valor !== undefined && valor !== ''
            ? valor
            : 'No disponible';

    parrafo.appendChild(negrita);
    parrafo.appendChild(texto);
    fichaMesa.appendChild(parrafo);
}
//MOSTRAR LA INFORMACION DE UNA RESERVA
function mostrarReserva(titulo, reserva) {
    const encabezado = document.createElement('h3');
    encabezado.textContent = titulo;
    fichaMesa.appendChild(encabezado);
    if (!reserva) {
        const mensaje = document.createElement('p');
        mensaje.textContent = 'No hay ninguna reserva.';

        fichaMesa.appendChild(mensaje);
        return;
    }
    agregarDato('Identificador', reserva.id);
    agregarDato('Estado', reserva.status);
    agregarDato('Origen', reserva.source);
    agregarDato('Nombre', reserva.name);
    agregarDato('Teléfono', reserva.phone);
    agregarDato('Fecha', reserva.date);
    agregarDato('Hora', reserva.time);
    agregarDato('Hora de finalización', reserva.end_time);
    agregarDato('Comensales', reserva.party);
    agregarDato('Mesa', reserva.table);
    agregarDato('Zona', reserva.zone);
    agregarDato('Llegada', reserva.arrived_at);
    agregarDato('Nota', reserva.note);
}

//MOSTRAR LOS DETALLES DE UNA MESA
function mostrarMesa(idMesa) {
    const mesa = mesas.find(
        elemento => String(elemento.id) === String(idMesa)
    );
    if (!mesa) {
        return;
    }
    //LIMPIAR LA FICHA ANTERIOR
    fichaMesa.replaceChildren();
    const titulo = document.createElement('h2');
    titulo.textContent = 'Mesa ' + mesa.code;
    fichaMesa.appendChild(titulo);
    agregarDato('Número', mesa.number);
    agregarDato('Zona', mesa.zone);
    agregarDato('Estado', traducirEstado(mesa.state));
    agregarDato('Capacidad mínima', mesa.min_capacity);
    agregarDato('Capacidad máxima', mesa.max_capacity);
    agregarDato('Forma', mesa.shape === 'round' ? 'Redonda' : 'Rectangular');
    agregarDato('Mesa auxiliar', mesa.join_only ? 'Sí' : 'No');

    if (mesa.joined_to !== null) {
        agregarDato('Unida a', mesa.joined_to);
    }
    if (mesa.hold) {
        const tituloBloqueo = document.createElement('h3');
        tituloBloqueo.textContent = 'Información del bloqueo';
        fichaMesa.appendChild(tituloBloqueo);
        agregarDato('Bloqueo', JSON.stringify(mesa.hold));
    }
    //MOSTRAR RESERVA ACTUAL
    mostrarReserva('Reserva actual', mesa.current);
    //MOSTRAR PROXIMA RESERVA
    mostrarReserva('Próxima reserva', mesa.next);
}
//PERMITIR SELECCIONAR LAS MESAS
document.querySelectorAll('[data-mesa-id]').forEach(elemento => {
    elemento.addEventListener('click', () => {
        //QUITAR LA SELECCION ANTERIOR
        document.querySelectorAll('[data-mesa-id]').forEach(mesa => {
            mesa.classList.remove('seleccionada');
        });
        //MARCAR LA MESA SELECCIONADA
        elemento.classList.add('seleccionada');
        //MOSTRAR SU INFORMACION
        mostrarMesa(elemento.dataset.mesaId);
    });

});

//////////////////////////////////////////////////////////////////////////////////
//LA SALA SE ACTUALIZA SOLA (RF-34, RR-04)
//////////////////////////////////////////////////////////////////////////////////
//CADA SEGUNDO SE PREGUNTA A LA WEB SI LA MARCA DE CAMBIOS DE LA API HA CAMBIADO. SI HA
//CAMBIADO, SE PIDEN LOS DATOS DE LA SALA Y SE REPINTAN LOS ESTADOS SIN RECARGAR LA PÁGINA
const CLASES_ESTADO = {
    free: 'libre',
    occupied: 'ocupada',
    blocked: 'bloqueada',
    out_of_service: 'fuera-servicio'
};
const INTERVALO_MS = 1000;
const avisoActualizacion = document.getElementById('avisoActualizacion');
const horaSala = document.getElementById('horaSala');
let versionActual = null;
let mesaSeleccionada = null;
let consultando = false;

//RECORDAR LA MESA ABIERTA EN LA FICHA PARA VOLVER A PINTARLA CON LOS DATOS NUEVOS
document.querySelectorAll('[data-mesa-id]').forEach(elemento => {
    elemento.addEventListener('click', () => {
        mesaSeleccionada = elemento.dataset.mesaId;
    });
});

async function pedirJSON(direccion) {
    const respuesta = await fetch(direccion, {
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { 'Accept': 'application/json' }
    });
    //LA SESIÓN DEL PANEL HA CADUCADO: A INICIAR SESIÓN
    if (respuesta.status === 401) {
        window.location.href = '/trabajador/iniciarSesion';
        throw new Error('sin_sesion');
    }
    if (!respuesta.ok) {
        throw new Error('no_disponible');
    }
    return respuesta.json();
}

//PONER EN CADA MESA DEL PLANO SU ESTADO NUEVO
function repintarSala(tablas) {
    const anteriores = mesas.map(mesa => String(mesa.id)).sort().join(',');
    const nuevas = tablas.map(mesa => String(mesa.id)).sort().join(',');
    //SI SE HAN AÑADIDO O QUITADO MESAS (ADMINISTRACIÓN), EL PLANO ES OTRO: SE VUELVE A PEDIR
    if (anteriores !== nuevas) {
        window.location.reload();
        return;
    }
    mesas = tablas;
    tablas.forEach(mesa => {
        document.querySelectorAll(`[data-mesa-id="${CSS.escape(String(mesa.id))}"]`).forEach(elemento => {
            if (elemento.classList.contains('mesa')) {
                Object.values(CLASES_ESTADO).forEach(clase => elemento.classList.remove(clase));
                elemento.classList.add(CLASES_ESTADO[mesa.state] || 'fuera-servicio');
            }
            const texto = elemento.querySelector('.estado-texto');
            if (texto) {
                texto.textContent = traducirEstado(mesa.state);
            }
        });
    });
    //SI HAY UNA MESA ABIERTA EN LA FICHA, SE PINTA CON LOS DATOS NUEVOS
    if (mesaSeleccionada !== null) {
        mostrarMesa(mesaSeleccionada);
    }
}

async function comprobarCambios() {
    //NO SE PREGUNTA CON LA PESTAÑA OCULTA NI SI LA PREGUNTA ANTERIOR NO HA TERMINADO
    if (consultando || document.hidden) {
        return;
    }
    consultando = true;
    try {
        const { version } = await pedirJSON('/trabajador/sala/version');
        if (versionActual === null) {
            //LA PRIMERA MARCA: LA PÁGINA SE ACABA DE PINTAR, PERO PUEDE HABER CAMBIOS DE ENTRETANTO
            versionActual = version;
            await actualizarDatos();
        } else if (version !== versionActual) {
            versionActual = version;
            await actualizarDatos();
        }
        avisoActualizacion.textContent = 'La sala se actualiza sola.';
        avisoActualizacion.classList.remove('sin-conexion');
    } catch (error) {
        avisoActualizacion.textContent = 'Sin conexión con el servidor: la sala no se está actualizando.';
        avisoActualizacion.classList.add('sin-conexion');
    } finally {
        consultando = false;
    }
}

async function actualizarDatos() {
    const datos = await pedirJSON('/trabajador/sala/datos');
    if (horaSala && datos.now) {
        horaSala.textContent = datos.now;
    }
    repintarSala(datos.tables || []);
}

if (mesas.length > 0) {
    setInterval(comprobarCambios, INTERVALO_MS);
    //AL VOLVER A LA PESTAÑA SE PREGUNTA ENSEGUIDA
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            comprobarCambios();
        }
    });
}
