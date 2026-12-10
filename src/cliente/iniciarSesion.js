//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION REGISTRARUSUARIO QUE UTILIZARÁ SERVIDOR.JS
async function iniciarSesion(datos){

    //DIRECCION DE LA API DEL SERVIDOR MESALISTA????
    const { API_URL, fetch } = require('../conexionAPI');

    //ENVIAMOS LOS DATOS AL SERVIDOR
    const respuesta = await fetch(
        `${API_URL}/api/v1/auth/login` ,
        {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(datos)
        }
    );

    //LEERMOS LA RESPUESTA DEL SERVIDOR A LOS DATOS (EMAIL Y PASSWORD) QUE LE HEMOS ENVIADO
    const resultado = await respuesta.json();

    //COMPROBAMOS SI EL INICIO DE SESION HA SIDO CORRECTO
    if(!respuesta.ok) {
        const error = new Error('Error al iniciar sesión');

        error.status = respuesta.status;
        throw error;
    }
    //DEVOLVEMOS LOS DATOS QUE ENVIA EL SERVIDOR AL CLIENTE PARA QUE EL CLIENTE LOS RECIBA
    return resultado;

}

module.exports = iniciarSesion;