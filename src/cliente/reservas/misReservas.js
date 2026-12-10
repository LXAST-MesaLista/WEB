//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION obtenerMisReservas QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE TE DEVUELVE TODAS LAS RESERVAS TIENE EL USUARIO
async function obtenerMisReservas(token) {
    const { API_URL, fetch } = require('../../conexionAPI');

    const respuesta = await fetch(
        `${API_URL}/api/v1/reservations`,
        {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        }
    );
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al obtener las reservas'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}

module.exports = obtenerMisReservas;