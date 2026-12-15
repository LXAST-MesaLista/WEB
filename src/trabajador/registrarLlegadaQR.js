//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../conexionAPI');

//FUNCION UTILIZADA EN APItrabajador.js PARA REGISTRAR LA LLEGADA MEDIANTE QR
async function registrarLlegadaQR(token, qr, early, ip) {
    //ENVIAR EL QR Y EL TIPO DE LLEGADA A LA API
    const respuesta = await fetch(
        `${API_URL}/api/v1/panel/arrive-qr`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                'X-Forwarded-For': ip
            },
            body: JSON.stringify({
                qr: qr,
                early: early
            })
        }
    );
    //LEER LA RESPUESTA DE LA API
    const resultado = await respuesta.json();
    //COMPROBAR SI SE HA PRODUCIDO ALGÚN ERROR
    if (!respuesta.ok) {
        //CON LA ? DE resultado.error? NOS ASEGURAMOS Q NO HAYA ERROR EN EL CASO DE Q NO EXISTA resultado.error
        const error = new Error(resultado.error?.message || 'Error al registrar la llegada del cliente');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        error.field = resultado.error?.field;

        throw error;
    }
    //DEVOLVER LA RESERVA ACTUALIZADA
    return resultado;
}

module.exports = registrarLlegadaQR;