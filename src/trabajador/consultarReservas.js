//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../conexionAPI');

//FUNCION UTILIZADA EN APItrabajador.js PARA QUE EL TRABAJADOR PUEDA CERRAR SESIÓN
async function consultarReservas(token, fecha, busqueda,ip) {
    //CONSTRUIR LOS PARAMETROS DE LA CONSULTA
    const parametros = new URLSearchParams();
    //AÑADIR LA FECHA SI SE HA INDICADO
    if (fecha) {
        parametros.append('date', fecha);
    }
    //AÑADIR LA BUSQUEDA SI SE HA INDICADO
    //CON q PUEDES FILTRAR NOMBRE O TELEFONO, NO DISTINGUE DE MAYUSCULAS NI ACENTOS
    if (busqueda) {
        parametros.append('q', busqueda);
    }
    //CABECERAS DE LA PETICIÓN
    const cabeceras = {
        'Authorization': `Bearer ${token}`,
        'X-Forwarded-For': ip
    };
    //ENVIAR PETICION GET PARA CONSULTAR LAS RESERVAS
    const respuesta = await fetch(
        `${API_URL}/api/v1/panel/reservations?${parametros.toString()}`,
        {
            method: 'GET',
            headers: cabeceras
        }
    );
    //LEER LA RESPUESTA DE LA API
    const resultado = await respuesta.json();
    //COMPROBAR SI SE HA PRODUCIDO UN ERROR
    if (!respuesta.ok) {
        //CON LA ? DE resultado.error? NOS ASEGURAMOS Q NO HAYA ERROR EN EL CASO DE Q NO EXISTA resultado.error
        const error = new Error(resultado.error?.message || 'Error al consultar las reservas');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}

module.exports = consultarReservas;