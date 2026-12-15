//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION vincularReserva QUE UTILIZARÁ SERVIDOR.JS
//ESTA CLASE PERMITE AÑADIR PERSONAS A UNA RESERVA QUE YA ESTA EN CURSO, POR EJ EN UNA RESERVA DE 3 PERSONAS DE REPENTE LLEGAN 4
async function anadirComensalesReserva(token, idReserva, party,ip) {
    const respuesta = await fetch(
        `${API_URL}/api/v1/panel/reservations/${idReserva}/party`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                'X-Forwarded-For': ip
            },
            body: JSON.stringify({
                party: party
            })
        }
    );
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        //CON LA ? DE resultado.error? NOS ASEGURAMOS Q NO HAYA ERROR EN EL CASO DE Q NO EXISTA resultado.error
        const error = new Error(resultado.error?.message || 'Error al añadir comensales a la reserva');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}

module.exports = anadirComensalesReserva;