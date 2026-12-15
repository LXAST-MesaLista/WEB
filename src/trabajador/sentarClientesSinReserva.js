const { API_URL, fetch } = require('../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION vincularReserva QUE UTILIZARÁ SERVIDOR.JS
//ESTA CLASE PERMITE ASIGNAR UNA MESA A CLIENTES QUE LLEGAN SIN RESERVA
async function sentarClientesSinReserva(token, comensales, idsMesas,ip) {
    const respuesta = await fetch(
        `${API_URL}/api/v1/panel/walkin`,
        {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'X-Forwarded-For': ip
            },
            body: JSON.stringify({
                party: comensales,
                table_ids: idsMesas
            })
        }
    );
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        //CON LA ? DE resultado.error? NOS ASEGURAMOS Q NO HAYA ERROR EN EL CASO DE Q NO EXISTA resultado.error
        const error = new Error(resultado.error?.message || 'Error al sentar a los clientes');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    return resultado;
}

module.exports = sentarClientesSinReserva;