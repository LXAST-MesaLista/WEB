//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../conexionAPI');


async function recuperarContrasena(email,ip) {
    //ENVIAR PETICIÓN GET PARA OBTENER EL PERFIL
    const respuesta = await fetch(
        `${API_URL}/api/v1/auth/forgot`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Forwarded-For': ip
            },
            body: JSON.stringify({email})
        }
    );
    //LEER LA RESPUESTA DEL SERVIDOR
    const resultado = await respuesta.json();
    //COMPROBAR SI LA PETICIÓN HA SIDO CORRECTA
    if (!respuesta.ok) {
        const error = new Error('Error al solicitar la recuperción');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    //DEVOLVER LA REPUESTA DEL PERFIL
    return resultado;
}

module.exports = recuperarContrasena;