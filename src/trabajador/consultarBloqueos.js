//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION separarMesaReserva QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE PERMITE PERMITE EXTRAER UN ARCHIVO CSV CON EL RESUMEN DE LAS RESERVAS PARA UNA FECHA DETERMINADA
async function consultarBloqueos(token, fecha,ip) {
    //CONSTRUIR LOS PARAMETROS DE LA CONSULTA
    const parametros = new URLSearchParams();
    if (fecha) {
        parametros.append('date', fecha);
    }
    //REALIZAR LA PETICION A LA API
    const respuesta = await fetch(
        `${API_URL}/api/v1/panel/holds?${parametros.toString()}`,
        {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'X-Forwarded-For': ip
            }
        }
    );
    //PROCESAR LA RESPUESTA
    const resultado = await respuesta.json();
    //COMPROBAR SI HA HABIDO ALGUN ERROR
    if (!respuesta.ok) {
        //CON LA ? DE resultado.error? NOS ASEGURAMOS Q NO HAYA ERROR EN EL CASO DE Q NO EXISTA resultado.error
        const error = new Error(resultado.error?.message || 'Error al consultar los bloqueos');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}

module.exports = consultarBloqueos;