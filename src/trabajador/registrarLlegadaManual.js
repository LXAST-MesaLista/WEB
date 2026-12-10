//FUNCION UTILIZADA EN APItrabajador.js PARA QUE EL TRABAJADOR PUEDA ACEPTAR RESERVAS MANUALMENTE

async function registrarLlegadaManual(token, idReserva, early = false) {
    const { API_URL, fetch } = require('../conexionAPI');
    const respuesta = await fetch(
        `${API_URL}/api/v1/panel/reservations/${idReserva}/arrive`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                early: early
            })
        }
    );
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al registrar la llegada'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}

module.exports = registrarLlegadaManual;