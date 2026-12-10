//FUNCION UTILIZADA EN APItrabajador.js PARA QUE EL TRABAJADOR PUEDA INICIAR SESION
async function iniciarSesion(datos) {

    // DIRECCION DE LA API DEL SERVIDOR MESALISTA
    const { API_URL, fetch } = require('../conexionAPI');

    // ENVIAR PETICION POST PARA INICIAR SESION
    const respuesta = await fetch(
        `${API_URL}/api/v1/panel/login`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datos)
        }
    );
    // LEER LA RESPUESTA DE LA API
    const resultado = await respuesta.json();
    // COMPROBAR SI SE HA PRODUCIDO UN ERROR
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al iniciar sesión'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}

module.exports = iniciarSesion;