//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../conexionAPI');

//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION REGISTRARUSUARIO QUE UTILIZARÁ SERVIDOR.JS
async function registrarUsuario(datos,ip) {
    //Enviar los datos al servidor
    //CON FETCH() ENVIAMOS UNA PETICIÓN AL SERVIDOR ORIGINAL NO A SERVIDOR.JS
    const respuesta = await fetch(
        //URL DE LA API PARA REGISTRO
        `${API_URL}/api/v1/auth/register`,
        {
            method: 'POST',
            //CON HEADERS LE INDICAMOS AL SERVIDOR QUE VAMOS A ENVIAR LOS DATOS EN FORMATO JSON
            headers: {
                'Content-Type': 'application/json',
                'X-Forwarded-For': ip
            },
            //CONVERTIMOS EL OBJETO JAVASCRIPT EN UN TEXTO JSON
            body: JSON.stringify(datos)
        }
    );
    // Leer la respuesta del servidor AWAIT PERMITE ESPERAR A QUE LLEGUE LA RESPUESTA DEL SERVIDOR ANTES DE CONTINUAR
    //TAMBIEN LEEMOS LA RESPUESTA
    const resultado = await respuesta.json();
    //Comprobar si el registro ha sido correcto
    if (!respuesta.ok) {
        //CON LA ? DE resultado.error? NOS ASEGURAMOS Q NO HAYA ERROR EN EL CASO DE Q NO EXISTA resultado.error
        const error = new Error(resultado.error?.message || 'Error al registrar el usuario');
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
        return resultado;
    }

module.exports = registrarUsuario;