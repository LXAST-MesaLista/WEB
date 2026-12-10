//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION cerrarDia QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE PERMITE AL ADMIN MODIFICAR CUENTAS DE PERSONAL
async function modificarPersonal(token, id, cambios, ip) {
    const { API_URL, fetch } = require('../conexionAPI');
    const respuesta = await fetch(
        `${API_URL}/api/v1/admin/staff/${id}`,
        {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'X-Forwarded-For': ip
            },
            body: JSON.stringify(cambios)
        }
    );
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al modificar la cuenta del personal.'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        error.field = resultado.error?.field;
        throw error;
    }
    return resultado;
}

module.exports = modificarPersonal;