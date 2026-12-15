//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION cerrarDia QUE UTILIZARÁ SERVIDOR.JS
//ESTA CLASE PERMITE AL ADMIN CERRAR EL RESTAURANTE UN DIA EN CONCRETO
async function cerrarDia(token, fecha, ip) {
    const respuesta = await fetch(`${API_URL}/api/v1/admin/schedule/closed`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            'X-Forwarded-For': ip
        },
        body: JSON.stringify({
            date: fecha
        })
    });
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        //CON LA ? DE resultado.error? NOS ASEGURAMOS Q NO HAYA ERROR EN EL CASO DE Q NO EXISTA resultado.error
        const error = new Error(resultado.error?.message || 'Error al cerrar el día.');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        error.field = resultado.error?.field;
        throw error;
    }
    return resultado;
}

module.exports = cerrarDia;