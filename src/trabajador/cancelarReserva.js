const { API_URL, fetch } = require('../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION vincularReserva QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE PERMITE AÑADIR PERSONAS A UNA RESERVA QUE YA ESTA EN CURSO, POR EJ EN UNA RESERVA DE 3 PERSONAS DE REPENTE LLEGAN 4
async function cancelarReserva(token, idReserva, refund = true) {
    const respuesta = await fetch(
        `${API_URL}/api/v1/panel/reservations/${idReserva}/cancel`,
        {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ refund })
        }
    );
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al cancelar la reserva'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}

module.exports = cancelarReserva;