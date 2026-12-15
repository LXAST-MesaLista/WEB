//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION obtenerMisSolicitudesGrupo QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE PERMITE PODER REVISAR LAS SOLICITUDES DE GRUPO QUE HE REALIZADO
async function obtenerMisSolicitudesGrupo(token,ip) {
    //ENVIAR PETICIÓN GET PARA CONSULTAR LAS SOLICITUDES DE GRUPO
    const respuesta = await fetch(
        `${API_URL}/api/v1/group-requests`,
        {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'X-Forwarded-For': ip
            }
        }
    );
    //LEER LA RESPUESTA DE LA API
    const resultado = await respuesta.json();
    //COMPROBAR SI SE HA PRODUCIDO ALGÚN ERROR
    if (!respuesta.ok) {
        //CON LA ? DE resultado.error? NOS ASEGURAMOS Q NO HAYA ERROR EN EL CASO DE Q NO EXISTA resultado.error
        const error = new Error(resultado.error?.message || 'Error al consultar las solicitudes de grupo');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    //DEVOLVER LAS SOLICITUDES DE GRUPO
    return resultado;
}

module.exports = obtenerMisSolicitudesGrupo;