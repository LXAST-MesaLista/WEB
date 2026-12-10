//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION cerrarSesion QUE UTILIZARÁ SERVIDOR.JS
async function cerrarSesion(token, ip) {
    //DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
    const { API_URL, fetch } = require('../conexionAPI');
    //CABECERAS DE LA PETICIÓN
    const cabeceras = {
        'Authorization': `Bearer ${token}`,
        'X-Forwarded-For': ip
    };
    //ENVIAR PETICIÓN PARA CERRAR LA SESIÓN EN AZURE
    const respuesta = await fetch(
        `${API_URL}/api/v1/auth/logout`,
        {
            method: 'POST',
            headers: cabeceras
        }
    );
    //COMPROBAR SI EL CIERRE DE SESIÓN HA SIDO CORRECTO
    if (!respuesta.ok) {
        const error = new Error('Error al cerrar sesión en Azure');

        error.status = respuesta.status;
        throw error;
    }
}

module.exports = cerrarSesion;