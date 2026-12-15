//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../conexionAPI');

//FUNCION UTILIZADA EN APItrabajador.js PARA QUE EL TRABAJADOR PUEDA CREAR UNA RESERVA PRESENCIAL/TELEFONICA
async function crearReservaPresencial(token, datos, ip) {
    //CABECERAS DE LA PETICIÓN
    const cabeceras = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'X-Forwarded-For': ip
    };
    //ENVIAR PETICIÓN POST
    const respuesta = await fetch(
        `${API_URL}/api/v1/panel/reservations`,
        {
            method: 'POST',
            headers: cabeceras,
            body: JSON.stringify(datos)
        }
    );
    //LEER LA RESPUESTA DE LA API
    const resultado = await respuesta.json();
    //COMPROBAR SI SE HA PRODUCIDO ALGUN ERROR
    if (!respuesta.ok) {
        //CON LA ? DE resultado.error? NOS ASEGURAMOS Q NO HAYA ERROR EN EL CASO DE Q NO EXISTA resultado.error
        const error = new Error(resultado.error?.message || 'Error al crear la reserva presencial');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    //DEVOLVER LA RESERVA Y EL TICKET
    return resultado;
}

module.exports = crearReservaPresencial;