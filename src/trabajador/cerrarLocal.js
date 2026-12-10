//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION cerrarLocal QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE PERMITE PERMITE CERRAR EL LOCAL
async function cerrarLocal(token, pin) {
    //DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
    const { API_URL, fetch } = require('../conexionAPI');
    //ENVIAR LA PETICIÓN PARA CERRAR EL LOCAL
    const respuesta = await fetch(`${API_URL}/api/v1/panel/close`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ pin })
    });
    //OBTENER LA RESPUESTA
    const resultado = await respuesta.json();
    //COMPROBAR SI HA HABIDO ALGÚN ERROR
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al cerrar el local'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}

module.exports = cerrarLocal;