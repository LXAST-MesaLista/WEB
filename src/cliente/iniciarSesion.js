//DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
const { API_URL, fetch } = require('../conexionAPI');


//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION REGISTRARUSUARIO QUE UTILIZARÁ SERVIDOR.JS
async function iniciarSesion(datos,ip){
    //ENVIAMOS LOS DATOS AL SERVIDOR
    //fetch() FUNCION DE JAVASCRIPT Q PERMITE REALIZAR PETICIONES HTTP AL SERVIDOR
    const respuesta = await fetch(
        //CON API_URL SE PONE LA DIRECCION DEL SERVIDOR Y EL RESTO DE LA RUTA ES LA DIRECCION DENTRO DEL SERVIDOR
        `${API_URL}/api/v1/auth/login`,
        {
            method: 'POST', //LA VARIABLE respuesta TENDRA LA PROPIEDAD respuesta.method
            headers: { //LA VARIABLE respuesta TENDRA LA PROPIEDAD respuesta.headers
                'Content-Type': 'application/json',
                'X-Forwarded-For': ip
            },
            //SE CONVIERTE EL OBJETO (datos) EN UN JSON
            body: JSON.stringify(datos) //LA VARIABLE respuesta TENDRA LA PROPIEDAD respuesta.body
        }
    );

    //LEERMOS LA RESPUESTA DEL SERVIDOR A LOS DATOS (EMAIL Y PASSWORD) QUE LE HEMOS ENVIADO
    //LA RESPUESTA EN JSON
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