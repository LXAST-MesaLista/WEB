//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION consultarHorario QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE PERMITE AL ADMIN MODIFICAR LAS FRANJAS, OJO UNA FRANJA CONTIENE DIA DE LA SEMANA, HORA DE APERTURA Y HORA DE CIERRE
//POR EJEMPLO UN SLOT PUEDE SER LUNES DE 13:00 A 16:00 Y OTRO SLOT LUNES DE 20:00 A 00:00
async function modificarFranjas(token, franjas, ip) {
    const respuesta = await fetch(`${API_URL}/api/v1/admin/schedule/slots`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            'X-Forwarded-For': ip
        },
        body: JSON.stringify({
            slots: franjas
        })
    });
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        //CON LA ? DE resultado.error? NOS ASEGURAMOS Q NO HAYA ERROR EN EL CASO DE Q NO EXISTA resultado.error
        const error = new Error(resultado.error?.message || 'Error al modificar los horarios.');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        error.field = resultado.error?.field;
        throw error;
    }
    return resultado;
}

module.exports = modificarFranjas;