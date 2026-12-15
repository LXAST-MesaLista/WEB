//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION obtenerMisSolicitudesGrupo QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE PERMITE PODER REVISAR LAS SOLICITUDES DE GRUPO QUE HE REALIZADO
async function pagarReserva(token, id,ip) {
    //ENVIAR PETICIÓN POST PARA INICIAR EL PAGO
    const respuesta = await fetch(
        `${API_URL}/api/v1/reservations/${encodeURIComponent(id)}/pay`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                'X-Forwarded-For': ip
            },
            body: JSON.stringify({
                from: 'web'
            })
        }
    );
    // LEER LA RESPUESTA DE LA API
    const resultado = await respuesta.json();
    //COMPROBAR SI SE HA PRODUCIDO ALGÚN ERROR
    if (!respuesta.ok) {
        //CON LA ? DE resultado.error? NOS ASEGURAMOS Q NO HAYA ERROR EN EL CASO DE Q NO EXISTA resultado.error
        const error = new Error(resultado.error?.message || 'Error al iniciar el pago de la reserva');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    //DEVOLVER EL RESULTADO CON LA URL DE PAYPAL
    return resultado;
}

module.exports = pagarReserva;