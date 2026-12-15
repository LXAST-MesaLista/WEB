//JAVASCRIPT DE vistas/admin/configurarMesas.ejs (EN UN ARCHIVO APARTE: LA CSP NO PERMITE SCRIPTS EN LÍNEA)
//RECUPERAR LOS DATOS DE TODAS LAS MESAS
const mesas = JSON.parse(document.getElementById('datos-mesas').textContent);
//DATOS DEL PLANO QUE SE ENVIARÁN AL SERVIDOR
const mesasPlano = mesas
    .filter(mesa => !mesa.join_only)
    .map(mesa => ({
        id: mesa.id,
        pos_x: mesa.pos_x,
        pos_y: mesa.pos_y,
        shape: mesa.shape || 'rect'
    }));
let mesaArrastrada = null;
//BUSCAR LOS DATOS DE UNA MESA EN EL PLANO
function obtenerMesaPlano(idMesa) {
    return mesasPlano.find(mesa => String(mesa.id) === String(idMesa));
}
//INICIAR EL ARRASTRE
document.querySelectorAll('[data-layout-id]').forEach(elemento => {
    elemento.addEventListener('dragstart', evento => {
        mesaArrastrada = elemento;
        evento.dataTransfer.setData('text/plain', elemento.dataset.layoutId);
        evento.dataTransfer.effectAllowed = 'move';
    });
    elemento.addEventListener('dragend', () => {
        mesaArrastrada = null;
        document.querySelectorAll('.plano').forEach(plano => {
            plano.classList.remove('arrastrando');
        });
    });
});
//PERMITIR SOLTAR MESAS EN LOS PLANOS
document.querySelectorAll('.plano').forEach(plano => {
    plano.addEventListener('dragover', evento => {
        evento.preventDefault();
        plano.classList.add('arrastrando');
    });
    plano.addEventListener('dragleave', () => {
        plano.classList.remove('arrastrando');
    });
    plano.addEventListener('drop', evento => {
        evento.preventDefault();
        plano.classList.remove('arrastrando');
        if (!mesaArrastrada) {
            return;
        }
        const zonaMesa = mesas.find(mesa => String(mesa.id) === mesaArrastrada.dataset.layoutId);
        //No permitimos mover una mesa a otra zona.
        if (!zonaMesa || zonaMesa.zone !== plano.dataset.zona) {
            return;
        }
        const rectangulo = plano.getBoundingClientRect();
        //Centramos la mesa en el punto donde se suelta.
        let x = evento.clientX - rectangulo.left - 50;
        let y = evento.clientY - rectangulo.top - 40;
        //Evitamos que la mesa salga de los límites del plano.
        x = Math.max(0, Math.min(900, x));
        y = Math.max(0, Math.min(540, y));
        x = Math.round(x);
        y = Math.round(y);
        //Actualizamos la posición.
        const datosMesa = obtenerMesaPlano(mesaArrastrada.dataset.layoutId);
        datosMesa.pos_x = x;
        datosMesa.pos_y = y;
        //Colocamos visualmente la mesa.
        mesaArrastrada.classList.remove('mesa-pendiente');
        mesaArrastrada.style.position = 'absolute';
        mesaArrastrada.style.left = x + 'px';
        mesaArrastrada.style.top = y + 'px';
        plano.appendChild(mesaArrastrada);
    });
});
//PERMITIR DEVOLVER UNA MESA A "MESAS SIN COLOCAR"
document.querySelectorAll('.mesas-sin-colocar').forEach(contenedor => {
    contenedor.addEventListener('dragover', evento => {
        evento.preventDefault();
    });
    contenedor.addEventListener('drop', evento => {
        evento.preventDefault();
        if (!mesaArrastrada) {
            return;
        }
        const zonaMesa = mesas.find(mesa => String(mesa.id) === mesaArrastrada.dataset.layoutId);
        if (!zonaMesa || zonaMesa.zone !== contenedor.dataset.zona) {
            return;
        }
        const datosMesa = obtenerMesaPlano(mesaArrastrada.dataset.layoutId);
        //La mesa deja de tener posición en el plano.
        datosMesa.pos_x = null;
        datosMesa.pos_y = null;
        mesaArrastrada.style.position = 'relative';
        mesaArrastrada.style.left = 'auto';
        mesaArrastrada.style.top = 'auto';
        mesaArrastrada.classList.add('mesa-pendiente');
        contenedor.appendChild(mesaArrastrada);
    });
});
//CAMBIAR LA FORMA DE LA MESA SELECCIONADA
document.getElementById('aplicarFormaMesa').addEventListener('click', () => {
    const seleccionada = document.querySelector('[data-layout-id].seleccionada');
    if (!seleccionada) {
        alert('Primero selecciona una mesa del plano.');
        return;
    }
    const forma = document.getElementById('formaMesa').value;
    const datosMesa = obtenerMesaPlano(seleccionada.dataset.layoutId);
    if (!datosMesa) {
        return;
    }
    datosMesa.shape = forma;
    seleccionada.classList.remove('rect', 'round');
    seleccionada.classList.add(forma);
});
//ACTUALIZAR EL SELECTOR CUANDO SE SELECCIONA UNA MESA
document.querySelectorAll('[data-layout-id]').forEach(elemento => {
    elemento.addEventListener('click', () => {
        const datosMesa = obtenerMesaPlano(elemento.dataset.layoutId);
        if (datosMesa) {
            document.getElementById('formaMesa').value =
                datosMesa.shape || 'rect';
        }
    });
});
//ENVIAR TODA LA DISTRIBUCIÓN AL SERVIDOR
document.getElementById('formularioPlano').addEventListener('submit', () => {
    document.getElementById('datosPlano').value = JSON.stringify(mesasPlano);
});
//RECUPERAR LA FICHA DE INFORMACIÓN
const fichaMesa = document.getElementById('fichaMesa');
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
//MOSTRAR LA INFORMACIÓN DE UNA MESA
function mostrarMesa(idMesa) {
    const mesa = mesas.find(
        elemento => String(elemento.id) === String(idMesa)
    );
    if (!mesa) {
        return;
    }
    //LIMPIAR LA FICHA ANTERIOR
    fichaMesa.replaceChildren();
    //MOSTRAR EL TÍTULO
    const titulo = document.createElement('h2');
    titulo.textContent = 'Mesa ' + mesa.code;
    fichaMesa.appendChild(titulo);
    //MOSTRAR LOS DATOS DE LA MESA
    agregarDato('Identificador', mesa.id);
    agregarDato('Número', mesa.number);
    agregarDato('Código', mesa.code);
    agregarDato('Zona', mesa.zone);
    agregarDato('Capacidad mínima', mesa.min_capacity);
    agregarDato('Capacidad máxima', mesa.max_capacity);
    agregarDato('Mesa auxiliar', mesa.join_only ? 'Sí' : 'No');
    agregarDato('Activa', mesa.active ? 'Sí' : 'No');
    agregarDato('Posición X', mesa.pos_x);
    agregarDato('Posición Y', mesa.pos_y);
    agregarDato('Forma', mesa.shape === 'round' ? 'Redonda' : 'Rectangular');
}
//PERMITIR SELECCIONAR LAS MESAS
document.querySelectorAll('[data-mesa-id]').forEach(elemento => {
    elemento.addEventListener('click', () => {
        //QUITAR LA SELECCIÓN ANTERIOR
        document.querySelectorAll('[data-mesa-id]').forEach(mesa => {
            mesa.classList.remove('seleccionada');
        });
        //MARCAR LA MESA SELECCIONADA
        elemento.classList.add('seleccionada');
        //MOSTRAR SU INFORMACIÓN
        mostrarMesa(elemento.dataset.mesaId);
    });

});
//PARA MODIFICAR MESAS
const seccionModificarMesa = document.getElementById('seccionModificarMesa');
const formularioModificarMesa = document.getElementById('formularioModificarMesa');
const identificadorMesaModificar = document.getElementById('identificadorMesaModificar');
document.querySelectorAll('[data-modificar-mesa-id]').forEach(boton => {
    boton.addEventListener('click', () => {
        const idMesa = boton.dataset.modificarMesaId;
        const mesa = mesas.find(elemento =>
            String(elemento.id) === String(idMesa)
        );
        if (!mesa) {
            return;
        }
        //Cargamos los datos actuales de la mesa.
        document.getElementById('modificarNumber').value = mesa.number;
        document.getElementById('modificarZone').value = mesa.zone;
        document.getElementById('modificarMinCapacity').value = mesa.min_capacity;
        document.getElementById('modificarMaxCapacity').value = mesa.max_capacity;
        document.getElementById('modificarActive').checked = mesa.active;
        document.getElementById('modificarJoinOnly').checked = mesa.join_only;
        //Indicamos qué mesa estamos modificando.
        identificadorMesaModificar.textContent =
            `Estás modificando la mesa ${mesa.code} (ID: ${mesa.id})`;
        //Configuramos la ruta del formulario.
        formularioModificarMesa.action =
            `/admin/mesas/${mesa.id}/modificar`;
        seccionModificarMesa.hidden = false;
        seccionModificarMesa.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    });
});
//Cancelamos la modificación y ocultamos el formulario.
document.getElementById('cancelarModificarMesa').addEventListener('click', () => {
    formularioModificarMesa.reset();
    seccionModificarMesa.hidden = true;
});
