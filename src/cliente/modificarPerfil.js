async function actualizarPerfil(token, datos) {
    //DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
    const { API_URL, fetch } = require('../conexionAPI');
    //ENVIAR PETICIÓN PATCH PARA MODIFICAR EL PERFIL
    const respuesta = await fetch(
        `${API_URL}/api/v1/me`,
        {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(datos)
        }
    );
    //LEER LA RESPUESTA DEL SERVIDOR
    const resultado = await respuesta.json();
    //COMPROBAR SI LA PETICIÓN HA SIDO CORRECTA
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al modificar el perfil'
        );
        error.status = respuesta.status;
        throw error;
    }
    //DEVOLVER LOS DATOS ACTUALIZADOS DEL PERFIL
    return resultado;
}
module.exports = actualizarPerfil;