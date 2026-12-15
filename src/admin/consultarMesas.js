//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION cerrarLocal QUE UTILIZARÁ SERVIDOR.JS
//ESTA CLASE PERMITE AL ADMIN COMSULTAR LAS MESAS QUE HAY ACTUALMENTE
async function consultarMesas(token, ip) {
    //PREPARAR LAS CABECERAS DE LA PETICIÓN
    const cabeceras = {
        'Authorization': `Bearer ${token}`,
        //AÑADIMOS LA IP DEL NAVEGDOR PQ EL SERVIDOR LO CONTEMPLA
        'X-Forwarded-For': ip
    };
    //ENVIAR PETICIÓN GET PARA CONSULTAR LAS MESAS
    const respuesta = await fetch(
        `${API_URL}/api/v1/admin/tables`,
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
        const error = new Error(resultado.error?.message || 'Error al consultar las mesas');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}

module.exports = consultarMesas;