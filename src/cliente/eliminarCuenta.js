async function eliminarCuenta(token, password) {

    // DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
    const { API_URL, fetch } = require('../conexionAPI');

    // ENVIAR PETICIÓN GET PARA OBTENER EL PERFIL
    const respuesta = await fetch(
        `${API_URL}/api/v1/me`,
        {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({password})
        }
    );

    // LEER LA RESPUESTA DEL SERVIDOR
    const resultado = await respuesta.json();

    // COMPROBAR SI LA PETICIÓN HA SIDO CORRECTA
    if (!respuesta.ok) {
        const error = new Error(resultado?.error?.message || 'Error al eliminar la cuenta');

        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }

    // DEVOLVER LOS DATOS DEL PERFIL
    return resultado;
}

module.exports = eliminarCuenta;