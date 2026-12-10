//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION cerrarLocal QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE PERMITE AL ADMIN MODIFICAR LAS MESAS
async function modificarMesa(token, idMesa, datos, ip) {
    const { API_URL, fetch } = require('../conexionAPI');
    const cabeceras = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'X-Forwarded-For': ip
    };
    const respuesta = await fetch(
        `${API_URL}/api/v1/admin/tables/${idMesa}`,
        {
            method: 'PATCH',
            headers: cabeceras,
            body: JSON.stringify(datos)
        }
    );
    const resultado = await respuesta.json();

    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al modificar la mesa'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        error.field = resultado.error?.field;
        throw error;
    }
    return resultado;
}

module.exports = modificarMesa;