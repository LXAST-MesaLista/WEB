//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION cerrarDia QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE PERMITE AL ADMIN CONSULTAR ESTADISTICAS DE LAS RESERVAS DEL RESTAURANTE
async function consultarEstadisticas(token, desde, hasta, ip) {
    const { API_URL, fetch } = require('../conexionAPI');
    const parametros = new URLSearchParams();
    if (desde) {
        parametros.append('from', desde);
    }
    if (hasta) {
        parametros.append('to', hasta);
    }
    const consulta = parametros.toString();
    const respuesta = await fetch(
        `${API_URL}/api/v1/admin/stats${consulta ? `?${consulta}` : ''}`,
        {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'X-Forwarded-For': ip
            }
        }
    );
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al consultar las estadísticas.'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        error.field = resultado.error?.field;
        throw error;
    }
    return resultado;
}

module.exports = consultarEstadisticas;