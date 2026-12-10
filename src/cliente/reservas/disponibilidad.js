//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION consultarDisponibilidad QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE ES NECESARIA PARA CUANDO reservas.ejs SOLICITA DISPONIBILIDAD EN UNA FECHA Y NUMERO DE COMENSALES
async function consultarDisponibilidad(fecha, comensales) {
    const { API_URL, fetch } = require('../../conexionAPI');
    const respuesta = await fetch(
        //A TRAVES DE LA URL SOLICITAMOS VISITAR EL ARCHIVO //api/v1/availability PASANDO LAS VARIABLES date(FECHA PARA RESERVAR) Y party (NUMERO DE COMENSALES)
        `${API_URL}/api/v1/availability?date=${encodeURIComponent(fecha)}&party=${encodeURIComponent(comensales)}`,
        {
            //SOLICITAMOS(GET) DISPONIBILIDAD
            method: 'GET'
        }
    );
    //ESPERAMOS LA RESPUESTA DEL SERVIDOR
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        const error = new Error(resultado?.error?.message || 'Error al consultar la disponibilidad');
        error.status = respuesta.status;
        throw error;
    }
    return resultado;
}

module.exports = consultarDisponibilidad;