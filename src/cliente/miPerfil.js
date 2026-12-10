async function obtenerPerfil(token) {

    // DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
    const { API_URL, fetch } = require('../conexionAPI');

    // ENVIAR PETICIÓN GET PARA OBTENER EL PERFIL
    const respuesta = await fetch(
        `${API_URL}/api/v1/me`,
        {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        }
    );

    // LEER LA RESPUESTA DEL SERVIDOR
    const resultado = await respuesta.json();

    // COMPROBAR SI LA PETICIÓN HA SIDO CORRECTA
    if (!respuesta.ok) {
        const error = new Error(resultado?.error?.message || 'Error al obtener el perfil');

        error.status = respuesta.status;
        throw error;
    }

    // DEVOLVER LOS DATOS DEL PERFIL
    return resultado;
}

module.exports = obtenerPerfil;