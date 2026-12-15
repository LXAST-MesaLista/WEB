//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../conexionAPI');

//FUNCION UTILIZADA EN APItrabajador.js: PREGUNTA A LA API SI HA CAMBIADO ALGO EN LA SALA (RF-34).
//LA API DEVUELVE UNA MARCA QUE CAMBIA CON CADA RESERVA, LLEGADA, BLOQUEO O CAMBIO DE MESA
async function versionSala(token, ip) {
    const respuesta = await fetch(`${API_URL}/api/v1/panel/version`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'X-Forwarded-For': ip
        }
    });
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        const error = new Error(resultado.error?.message || 'Error al consultar los cambios de la sala');
        error.status = respuesta.status;
        throw error;
    }
    return resultado.version;
}

module.exports = versionSala;
