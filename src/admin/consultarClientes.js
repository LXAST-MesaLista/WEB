//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION cerrarDia QUE UTILIZARÁ SERVIDOR.JS

//ESTA CLASE PERMITE AL ADMIN CONSULTAR TODA LA INFORMACION DE LOS CLIENTES, OJO NO PERMITE MODIFICARLA
async function consultarClientes(token, busqueda, ip) {
    const parametros = new URLSearchParams();
    if (busqueda) {
        parametros.append('q', busqueda);
    }
    const consulta = parametros.toString();
    const respuesta = await fetch(
        `${API_URL}/api/v1/admin/clients${consulta ? `?${consulta}` : ''}`,
        {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'X-Forwarded-For': ip
            }
        }
    );
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        //CON LA ? DE resultado.error? NOS ASEGURAMOS Q NO HAYA ERROR EN EL CASO DE Q NO EXISTA resultado.error
        const error = new Error(resultado.error?.message || 'Error al consultar los clientes.');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        error.field = resultado.error?.field;
        throw error;
    }
    return resultado;
}

module.exports = consultarClientes;