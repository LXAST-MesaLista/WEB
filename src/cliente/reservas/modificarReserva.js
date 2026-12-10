//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION modificarReserva QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE PERMITE MODIFICAR RESERVAS A UN USUARIO
async function modificarReserva(token, id, datos) {
    const { API_URL, fetch } = require('../../conexionAPI');

    const respuesta = await fetch(
        `${API_URL}/api/v1/reservations/${encodeURIComponent(id)}`,
        {
            method: 'PATCH',
            headers: {
                'Content-type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(datos)
        }
    );
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al modificar la reserva'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}

module.exports = modificarReserva;