//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION obtenerConfiguracion QUE UTILIZARÁ SERVIDOR.JS
async function obtenerConfiguracion(ip) {
    const { API_URL, fetch } = require('../conexionAPI');
    const cabeceras = {
        'X-Forwarded-For': ip
    };
    const respuesta = await fetch(
        `${API_URL}/api/v1/config`,
        {
            method: 'GET',
            headers: cabeceras
        }
    );
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al obtener la configuración'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}

module.exports = obtenerConfiguracion;