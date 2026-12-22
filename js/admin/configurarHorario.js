//JAVASCRIPT DE vistas/admin/configurarHorario.ejs (EN UN ARCHIVO APARTE: LA CSP NO PERMITE SCRIPTS EN LÍNEA)
const tablaFranjas = document.getElementById('tablaFranjas');
const diasSemana = [
    { numero: 1, nombre: 'Lunes' },
    { numero: 2, nombre: 'Martes' },
    { numero: 3, nombre: 'Miércoles' },
    { numero: 4, nombre: 'Jueves' },
    { numero: 5, nombre: 'Viernes' },
    { numero: 6, nombre: 'Sábado' },
    { numero: 7, nombre: 'Domingo' }
];
document.getElementById('anadirFranja').addEventListener('click', function() {
    const fila = document.createElement('tr');
    fila.classList.add('fila-franja');
    const opcionesDias = diasSemana.map(dia =>
        `<option value="${dia.numero}">${dia.nombre}</option>`
    ).join('');
    fila.innerHTML = `
        <td>
            <select class="dia-franja">
                ${opcionesDias}
            </select>
        </td>
        <td>
            <input type="time" class="hora-apertura campoRedondeado" value="13:00" required>
        </td>
        <td>
            <input type="time" class="hora-cierre campoRedondeado" value="16:00" required>
        </td>
        <td>
            <div class="botonesPequeños">
                <button type="button" class="eliminar-franja">Eliminar</button>
            </div>
        </td>
    `;
    tablaFranjas.appendChild(fila);
});
tablaFranjas.addEventListener('click', function(event) {
    if (event.target.classList.contains('eliminar-franja')) {
        event.target.closest('tr').remove();
    }
});
document.getElementById('formularioHorarios').addEventListener('submit', function(event) {
    const filas = document.querySelectorAll('.fila-franja');
    const franjas = [];
    for (const fila of filas) {
        const weekday = Number(fila.querySelector('.dia-franja').value);
        const open = fila.querySelector('.hora-apertura').value;
        const close = fila.querySelector('.hora-cierre').value;
        if (!open || !close || (open >= close && close !== '00:00')) {
            event.preventDefault();
            alert('Comprueba las horas de apertura y cierre de todas las franjas.');
            return;
        }
        franjas.push({
            weekday: weekday,
            open: open,
            close: close
        });
    }
    if (franjas.length === 0) {
        event.preventDefault();
        alert('Debes configurar al menos una franja horaria.');
        return;
    }
    document.getElementById('franjas').value = JSON.stringify(franjas);
});
