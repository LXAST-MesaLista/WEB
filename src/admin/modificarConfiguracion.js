//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION cerrarDia QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE PERMITE AL ADMIN MODIFICAR LA CONFIGURACION DEL RESTAURANTE
async function modificarConfiguracion(token, configuracion, ip) {
    const { API_URL, fetch } = require('../conexionAPI');
    const respuesta = await fetch(`${API_URL}/api/v1/admin/settings`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'X-Forwarded-For': ip
        },
        body: JSON.stringify(configuracion)
    });
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al modificar la configuración.'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        error.field = resultado.error?.field;
        throw error;
    }
    return resultado;
}

module.exports = modificarConfiguracion;