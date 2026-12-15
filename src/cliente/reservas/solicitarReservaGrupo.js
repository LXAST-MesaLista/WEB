//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION solicitarReservaGrupo QUE UTILIZARÁ SERVIDOR.JS
//ESTA CLASE PERMITE  SOLICITAR RESERVAS DE GRUPO
async function solicitarReservaGrupo(token, datos,ip) {
    //ENVIAR PETICIÓN POST PARA SOLICITAR UNA RESERVA DE GRUPO
    const respuesta = await fetch(
        `${API_URL}/api/v1/group-requests`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                'X-Forwarded-For': ip
            },
            body: JSON.stringify(datos)
        }
    );
    //LEER LA RESPUESTA DEL SERVIDOR
    const resultado = await respuesta.json();
    //COMPROBAR SI LA PETICIÓN HA SIDO CORRECTA
    if (!respuesta.ok) {
        //CON LA ? DE resultado.error? NOS ASEGURAMOS Q NO HAYA ERROR EN EL CASO DE Q NO EXISTA resultado.error
        const error = new Error(resultado.error?.message || 'Error al solicitar la reserva de grupo');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    //DEVOLVER LOS DATOS DE LA SOLICITUD
    return resultado;
}

module.exports = solicitarReservaGrupo;