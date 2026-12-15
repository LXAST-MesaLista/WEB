//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION eliminarBloqueo QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE PERMITE PERMITE ELIMINAR UN BLOQUEO DE UNA MESA QUE ESTA BLOQUEADA
async function eliminarBloqueo(token, idBloqueo,ip) {
    //REALIZAR LA PETICIÓN PARA ELIMINAR EL BLOQUEO
    const respuesta = await fetch(
        `${API_URL}/api/v1/panel/holds/${idBloqueo}`,
        {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
                'X-Forwarded-For': ip
            }
        }
    );
    //PROCESAR LA RESPUESTA
    const resultado = await respuesta.json();
    //COMPROBAR SI HA HABIDO ALGÚN ERROR
    if (!respuesta.ok) {
        //CON LA ? DE resultado.error? NOS ASEGURAMOS Q NO HAYA ERROR EN EL CASO DE Q NO EXISTA resultado.error
        const error = new Error(resultado.error?.message || 'Error al eliminar el bloqueo');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}

module.exports = eliminarBloqueo;