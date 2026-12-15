//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION cerrarLocal QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE PERMITE AL ADMIN ELIMINAR MESAS
async function eliminarMesa(token, idMesa, ip) {
    const cabeceras = {
        'Authorization': `Bearer ${token}`,
        'X-Forwarded-For': ip
    };
    const respuesta = await fetch(
        `${API_URL}/api/v1/admin/tables/${idMesa}`,
        {
            method: 'DELETE',
            headers: cabeceras
        }
    );
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        //CON LA ? DE resultado.error? NOS ASEGURAMOS Q NO HAYA ERROR EN EL CASO DE Q NO EXISTA resultado.error
        const error = new Error(resultado.error?.message || 'Error al eliminar la mesa');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        error.field = resultado.error?.field;
        throw error;
    }
    return resultado;
}

module.exports = eliminarMesa;