//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION consultarDisponibilidad QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE ES NECESARIA PARA CUANDO reservas.ejs SOLICITA DISPONIBILIDAD EN UNA FECHA Y NUMERO DE COMENSALES
async function consultarDisponibilidad(fecha, comensales,ip) {
    const respuesta = await fetch(
        //A TRAVES DE LA URL SOLICITAMOS VISITAR EL ARCHIVO /api/v1/availability PASANDO LAS VARIABLES date Y party
        `${API_URL}/api/v1/availability?date=${encodeURIComponent(fecha)}&party=${encodeURIComponent(comensales)}`,
        {
            //SOLICITAMOS (GET) DISPONIBILIDAD
            method: 'GET',
            headers: {
                'X-Forwarded-For': ip
            }
        }
    );
    //ESPERAMOS LA RESPUESTA DEL SERVIDOR
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        const error = new Error('Error al consultar la disponibilidad');
        error.status = respuesta.status;
        throw error;
    }
    return resultado;
}

module.exports = consultarDisponibilidad;