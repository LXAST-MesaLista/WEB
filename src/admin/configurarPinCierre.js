//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION cerrarDia QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE PERMITE AL ADMIN GENERAR UN PIN PARA CERRAR EL RESTAURANTE, ESTE CIERRE LO Q PROVOCA ES FINALIZAR TODAS LAS RESERVAS QUE SE ESTEN REALIZANDO
async function configurarPinCierre(token, pin, ip) {
    const { API_URL, fetch } = require('../conexionAPI');
    const respuesta = await fetch(`${API_URL}/api/v1/admin/close-pin`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'X-Forwarded-For': ip
        },
        body: JSON.stringify({
            pin: pin
        })
    });
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al configurar el PIN de cierre.'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        error.field = resultado.error?.field;
        throw error;
    }
    return resultado;
}

module.exports = configurarPinCierre;