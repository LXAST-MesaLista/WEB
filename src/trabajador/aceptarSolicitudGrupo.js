//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../conexionAPI');

//FUNCION UTILIZADA EN APItrabajador.js PARA QUE EL TRABAJADOR PUEDA CONSULTAR LAS MESAS DISPONIBLES PARA UNA SOLICITUD DE RESERVA DE GRUPO GRANDE
async function aceptarSolicitudGrupo(token, idSolicitud, table_ids, reply,ip) {
    //PREPARAR LOS DATOS DE LA ACEPTACIÓN
    const datos = {
        table_ids: table_ids
    };
    //AÑADIR LA RESPUESTA SI SE HA INDICADO
    if (reply) {
        datos.reply = reply;
    }
    //ENVIAR LA ACEPTACIÓN A LA API
    const respuesta = await fetch(
        `${API_URL}/api/v1/panel/group-requests/${idSolicitud}/accept`,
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
    //LEER LA RESPUESTA DE LA API
    const resultado = await respuesta.json();
    //COMPROBAR SI SE HA PRODUCIDO ALGÚN ERROR
    if (!respuesta.ok) {
        //CON LA ? DE resultado.error? NOS ASEGURAMOS Q NO HAYA ERROR EN EL CASO DE Q NO EXISTA resultado.error
        const error = new Error(resultado.error?.message || 'Error al aceptar la solicitud de grupo');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    //DEVOLVER LA RESERVA Y LAS SOLICITUDES ACTUALIZADAS
    return resultado;
}

module.exports = aceptarSolicitudGrupo;