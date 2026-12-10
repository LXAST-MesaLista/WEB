const { API_URL, fetch } = require('../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION separarMesaReserva QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE PERMITE PERMITE UNIR UNA MESA(O MESAS) A UNA RESERVA
async function separarMesaReserva(token, idReserva, idMesa) {
    const respuesta = await fetch(
        `${API_URL}/api/v1/panel/reservations/${idReserva}/separate`,
        {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                table_id: idMesa
            })
        }
    );
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al separar la mesa de la reserva'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}

module.exports = separarMesaReserva;