//FUNCION UTILIZADA EN APItrabajador.js PARA QUE EL TRABAJADOR PUEDA RECHAZAR SOLICITUDES DE GRUPO
async function rechazarSolicitudGrupo(token, idSolicitud, reply) {

    const { API_URL, fetch } = require('../conexionAPI');

    const respuesta = await fetch(
        `${API_URL}/api/v1/panel/group-requests/${idSolicitud}/reject`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                reply: reply
            })
        }
    );
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al rechazar la solicitud de grupo'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}

module.exports = rechazarSolicitudGrupo;