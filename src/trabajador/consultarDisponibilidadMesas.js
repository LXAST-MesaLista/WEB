//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../conexionAPI');

//FUNCION UTILIZADA EN APItrabajador.js PARA QUE EL TRABAJADOR PUEDA CONSULTAR CUANTAS MESAS HAY EN X FECHA
async function consultarDisponibilidadMesas(token, fecha, comensales, ip) {
    //CONSTRUIR LOS PARAMETROS DE LA CONSULTA
    const parametros = new URLSearchParams({
        date: fecha,
        party: comensales
    });
    //CABECERAS DE LA PETICIÓN
    const cabeceras = {
        'Authorization': `Bearer ${token}`,
        'X-Forwarded-For': ip
    };
    //ENVIAR PETICION GET PARA CONSULTAR LA DISPONIBILIDAD
    const respuesta = await fetch(
        `${API_URL}/api/v1/panel/availability?${parametros.toString()}`,
        {
            method: 'GET',
            headers: cabeceras
        }
    );
    //LEER LA RESPUESTA DE LA API
    const resultado = await respuesta.json();
    // COMPROBAR SI SE HA PRODUCIDO UN ERROR
    if (!respuesta.ok) {
        //CON LA ? DE resultado.error? NOS ASEGURAMOS Q NO HAYA ERROR EN EL CASO DE Q NO EXISTA resultado.error
        const error = new Error(resultado.error?.message || 'Error al consultar la disponibilidad');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}

module.exports = consultarDisponibilidadMesas;