//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION crearReserva QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE ES NECESARIA PARA CUANDO reservas.ejs QUIERE REALIZAR UNA RESERVA EN UNA FECHA Y NUMERO DE COMENSALES
//LOS ARGUMENTOS SON token(ya que para reservar hay que tener la sesión iniciada) y datos(para enviar toda la informacion necesaria para reservar que es: request_id, date, time y party)
async function crearReserva(token, datos) {
    const { API_URL, fetch } = require('../../conexionAPI');
    const respuesta = await fetch(
        `${API_URL}/api/v1/reservations`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(datos)
        }
    );
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al crear la reserva'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}

module.exports = crearReserva;