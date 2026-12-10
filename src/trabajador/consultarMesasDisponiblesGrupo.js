//FUNCION UTILIZADA EN APItrabajador.js PARA QUE EL TRABAJADOR PUEDA CONSULTAR LAS MESAS DISPONIBLES PARA UNA SOLICITUD DE RESERVA DE GRUPO GRANDE
async function consultarMesasDisponiblesGrupo(token, idSolicitud) {

    //DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
    const { API_URL, fetch } = require('../conexionAPI');

    //CONSULTAR LAS MESAS PARA LA SOLICITUD DE GRUPO
    const respuesta = await fetch(
        `${API_URL}/api/v1/panel/group-requests/${idSolicitud}/tables`,
        {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        }
    );
    //LEER LA RESPUESTA DE LA API
    const resultado = await respuesta.json();
    //COMPROBAR SI SE HA PRODUCIDO ALGÚN ERROR
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al consultar las mesas disponibles'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;

        throw error;
    }
    //DEVOLVER LAS MESAS
    return resultado;
}

module.exports = consultarMesasDisponiblesGrupo;