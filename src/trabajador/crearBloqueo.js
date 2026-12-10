//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION crearBloqueo QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE PERMITE PERMITE BLOQUEAR MESAS DEL RESTAURANTE
async function crearBloqueo(token, fecha, desde, hasta, motivo, idsMesas, todas) {
    //DIRECCION DE LA API DEL SERVIDOR MESALISTA
    const { API_URL, fetch } = require('../conexionAPI');
    //CONSTRUIR EL CUERPO DE LA PETICION
    const datos = {
        date: fecha,
        from: desde,
        to: hasta,
        reason: motivo
    };
    //SI SE QUIEREN BLOQUEAR TODAS LAS MESAS
    if (todas) {
        datos.all = true;
    } else {
        //SI SE QUIEREN BLOQUEAR MESAS CONCRETAS
        datos.table_ids = idsMesas;
    }
    //REALIZAR LA PETICION A LA API
    const respuesta = await fetch(`${API_URL}/api/v1/panel/holds`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(datos)
    });
    //PROCESAR LA RESPUESTA
    const resultado = await respuesta.json();
    //COMPROBAR SI HA HABIDO ALGUN ERROR
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al crear el bloqueo'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}
module.exports = crearBloqueo;