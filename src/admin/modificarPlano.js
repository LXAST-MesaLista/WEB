//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION cerrarLocal QUE UTILIZARÁ SERVIDOR.JS
//ESTA CLASE PERMITE AL ADMIN MOVER LAS MESAS DEL PLANO
async function modificarPlano(token, mesas, ip) {
    const cabeceras = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'X-Forwarded-For': ip
    };
    const respuesta = await fetch(
        `${API_URL}/api/v1/admin/tables/layout`,
        {
            method: 'PUT',
            headers: cabeceras,
            body: JSON.stringify({
                tables: mesas
            })
        }
    );
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        //CON LA ? DE resultado.error? NOS ASEGURAMOS Q NO HAYA ERROR EN EL CASO DE Q NO EXISTA resultado.error
        const error = new Error(resultado.error?.message || 'Error al guardar el plano');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        error.field = resultado.error?.field;
        throw error;
    }
    return resultado;
}

module.exports = modificarPlano;