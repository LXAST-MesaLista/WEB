async function restablecerContrasena(token, password) {
    //DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
    const { API_URL, fetch } = require('../conexionAPI');

    //ENVIAR PETICIÓN POST PARA RESTABLECER LA CONTRASEÑA
    const respuesta = await fetch(
        `${API_URL}/api/v1/auth/reset`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                token,
                password
            })
        }
    );

    //LEER LA RESPUESTA DEL SERVIDOR
    const resultado = await respuesta.json();
    //COMPROBAR SI LA PETICIÓN HA SIDO CORRECTA
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al restablecer la contraseña'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    // DEVOLVER LA RESPUESTA DEL SERVIDOR
    return resultado;
}
module.exports = restablecerContrasena;