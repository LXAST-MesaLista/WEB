//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION modificarReserva QUE UTILIZARÁ SERVIDOR.JS
//ESTA CLASE PERMITE MODIFICAR RESERVAS A UN USUARIO
async function consultarHorariosGrupo(fecha,ip) {
    //ENVIAR PETICIÓN GET PARA CONSULTAR LOS HORARIOS DE GRUPO
    const respuesta = await fetch(
        `${API_URL}/api/v1/group-requests/times?date=${encodeURIComponent(fecha)}`,
        {
            method: 'GET',
            headers: {
                'X-Forwarded-For': ip
            }
        }
    );
    //LEER LA RESPUESTA DEL SERVIDOR
    const resultado = await respuesta.json();
    //COMPROBAR SI LA PETICIÓN HA SIDO CORRECTA
    if (!respuesta.ok) {
        const error = new Error(resultado.error?.message || 'Error al consultar los horarios de grupo');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    //DEVOLVER LOS HORARIOS DISPONIBLES
    return resultado;
}

module.exports = consultarHorariosGrupo ;