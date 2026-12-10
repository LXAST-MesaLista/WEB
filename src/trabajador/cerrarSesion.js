//FUNCION UTILIZADA EN APItrabajador.js PARA QUE EL TRABAJADOR PUEDA CERRAR SESIÓN
async function cerrarSesion(token) {

    // DIRECCION DE LA API DEL SERVIDOR MESALISTA
    const { API_URL, fetch } = require('../conexionAPI');

    // ENVIAR PETICION POST PARA CERRAR SESION
    const respuesta = await fetch(
        `${API_URL}/api/v1/panel/logout`,
        {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        }
    );
    // LEER LA RESPUESTA DE LA API
    const resultado = await respuesta.json();
    // COMPROBAR SI SE HA PRODUCIDO UN ERROR
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al cerrar sesión'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}
module.exports = cerrarSesion;