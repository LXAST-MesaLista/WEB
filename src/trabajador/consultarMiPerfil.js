//FUNCION UTILIZADA EN APItrabajador.js PARA QUE EL TRABAJADOR PUEDA VER LA INFORMACION DE SU PERFIL
async function consultarMiPerfil(token, ip) {
    //DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
    const { API_URL, fetch } = require('../conexionAPI');
    //CABECERAS DE LA PETICIÓN
    const cabeceras = {
        'Authorization': `Bearer ${token}`,
        'X-Forwarded-For': ip
    };
    //CONSULTAR LOS DATOS DEL USUARIO DEL PANEL
    const respuesta = await fetch(
        `${API_URL}/api/v1/panel/me`,
        {
            method: 'GET',
            headers: cabeceras
        }
    );
    //LEER LA RESPUESTA DE LA API
    const resultado = await respuesta.json();
    //COMPROBAR SI SE HA PRODUCIDO ALGÚN ERROR
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al consultar el perfil'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    //DEVOLVER LOS DATOS DEL USUARIO
    return resultado;
}
module.exports = consultarMiPerfil;