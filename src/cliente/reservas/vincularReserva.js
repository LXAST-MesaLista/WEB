//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION vincularReserva QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE PERMITE PODER VINCULAR UNA RESERVA REALIZADA POR TELEFONO O PRESENCIALMENTE A TU CUENTA A TRAVES DE UN CODIGO (QUE DARA EL RESTAURANTE) Y EL TELEFONO
async function vincularReserva(token, datos) {

    //DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
    const { API_URL, fetch } = require('../../conexionAPI');

    //ENVIAR PETICIÓN POST PARA VINCULAR LA RESERVA
    const respuesta = await fetch(
        `${API_URL}/api/v1/reservations/link`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(datos)
        }
    );
    //LEER LA RESPUESTA DE LA API
    const resultado = await respuesta.json();

    //COMPROBAR SI SE HA PRODUCIDO ALGÚN ERROR
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al vincular la reserva'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    // DEVOLVER EL RESULTADO
    return resultado;
}

module.exports = vincularReserva;