//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION separarMesaReserva QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE PERMITE PERMITE EXTRAER UN ARCHIVO CSV CON EL RESUMEN DE LAS RESERVAS PARA UNA FECHA DETERMINADA
async function exportarExcelAgenda(token, fecha,ip) {
    //CONSTRUIR LOS PARAMETROS DE LA CONSULTA
    const parametros = new URLSearchParams();
    if (fecha) {
        parametros.append('date', fecha);
    }
    //REALIZAR LA PETICION A LA API
    const respuesta = await fetch(
        `${API_URL}/api/v1/panel/reservations.csv?${parametros.toString()}`,
        {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'X-Forwarded-For': ip
            }
        }
    );
    //SI HAY UN ERROR, LA API DEVUELVE JSON
    if (!respuesta.ok) {
        const resultado = await respuesta.json();
        //CON LA ? DE resultado.error? NOS ASEGURAMOS Q NO HAYA ERROR EN EL CASO DE Q NO EXISTA resultado.error
        const error = new Error(resultado.error?.message || 'Error al exportar la agenda');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    //RECUPERAR EL ARCHIVO CSV SIN TRANSFORMARLO
    const contenido = Buffer.from(await respuesta.arrayBuffer());
    //DEVOLVER EL CONTENIDO Y LAS CABECERAS DEL ARCHIVO
    return {
        contenido,
        contentType: respuesta.headers.get('content-type'),
        contentDisposition: respuesta.headers.get('content-disposition')
    };
}

module.exports = exportarExcelAgenda;