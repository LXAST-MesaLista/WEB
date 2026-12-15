//////////////////////////////////////////////////////////////////////////////////
//EMPEZAR UNA SESIÓN NUEVA AL INICIAR SESIÓN
//////////////////////////////////////////////////////////////////////////////////
//AL INICIAR SESIÓN SE CAMBIA EL IDENTIFICADOR DE LA COOKIE: SI ALGUIEN HUBIERA CONSEGUIDO
//QUE EL NAVEGADOR USARA UNA COOKIE SUYA, NO LE SERVIRÍA PARA ENTRAR EN LA CUENTA.
//SE CONSERVAN LOS DATOS QUE YA HABÍA (POR EJEMPLO, LA SESIÓN DEL CLIENTE AL ENTRAR EN EL PANEL).
function renovarSesion(req) {
    const datosAnteriores = { ...req.session };
    delete datosAnteriores.cookie;
    //EL TOKEN CSRF TAMBIÉN SE CAMBIA: LA PÁGINA SIGUIENTE YA LLEVA EL NUEVO (src/seguridad.js)
    delete datosAnteriores.csrf;

    return new Promise((resolver, rechazar) => {
        req.session.regenerate((error) => {
            if (error) {
                return rechazar(error);
            }
            Object.assign(req.session, datosAnteriores);
            resolver();
        });
    });
}

module.exports = renovarSesion;
