//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION cancelarReserva QUE UTILIZARÁ SERVIDOR.JS
//ESTA CLASE PERMITE CANCELAR RESERVAS A UN USUARIO
async function cancelarReserva(token, id,ip) {
    const respuesta = await fetch(
        `${API_URL}/api/v1/reservations/${encodeURIComponent(id)}/cancel`,
        {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'X-Forwarded-For': ip
            }
        }
    );
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        const error = new Error(resultado.error?.message || 'Error al cancelar la reserva');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}

module.exports = cancelarReserva;