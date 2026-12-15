//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION vincularReserva QUE UTILIZARÁ SERVIDOR.JS
//ESTA CLASE PERMITE PERMITE VER QUE MESAS LIBRES HAY PARA VER SI PUEDE CAMBIAR DE MESA A UNA RESERVA
async function consultarMesasLibresReserva(token, idReserva,ip) {
    const respuesta = await fetch(
        `${API_URL}/api/v1/panel/reservations/${idReserva}/free-tables`,
        {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'X-Forwarded-For': ip
            }
        }
    );
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        //CON LA ? DE resultado.error? NOS ASEGURAMOS Q NO HAYA ERROR EN EL CASO DE Q NO EXISTA resultado.error
        const error = new Error(resultado.error?.message || 'Error al consultar las mesas libres');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}

module.exports = consultarMesasLibresReserva;