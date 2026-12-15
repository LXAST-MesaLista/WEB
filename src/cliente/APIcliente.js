//res y req son objetos de Express!!!
//req tiene las siguientes propiedades: .body, .params, .query, .headers, .ip, .session

const express = require('express');
const router = express.Router();

//IMPORTAMOS LA FUNCION obtenerConfiguracion DEFINIDA EN obtenerConfiguracionWEB.js PARA OBTENER PARAMETROS DE LA WEB COMO: MAXIMO NUMERO DE COMENSALES, PRECIO POR RESERVA....
const obtenerConfiguracion = require('./obtenerConfiguracionWEB');
//IMPORTAMOS LA FUNCIÓN registrarUsuario DEFINIDA EN REGISTRO.JS UTIL PARA EL APARTADO DE REGISTRARSE
const registrarUsuario = require('./registro');
//IMPORTAMOS LA FUNCIÓN iniciarSesion DEFINIDA EN iniciarSesion.js PARA EL APARTADO DE INICIAR SESION
const iniciarSesion = require('./iniciarSesion');
//AL INICIAR SESIÓN SE CAMBIA EL IDENTIFICADOR DE LA COOKIE Y EL TOKEN CSRF
const renovarSesion = require('../renovarSesion');
//IMPORTAMOS LA FUNCIÓN obtenerPerfil DEFINIDA EN miPerfil.js PARA EL APARTADO DE /me
const obtenerPerfil = require('./miPerfil');
//IMPORTAMOS LA FUNCIÓN actualizarPerfil DEFINIDA EN modificarPerfil.js PARA PODER MODIFICAR NOMBRE Y/O TELEFONO
const actualizarPerfil = require('./modificarPerfil');
//IMPORTAMOS LA FUNCION eliminarCuenta DEFINIDA EN eliminarCuenta.js PARA PODER ELIMINAR LA CUENTA
const eliminarCuenta = require('./eliminarCuenta');
//IMPORTAMOS LA FUNCION recuperarContrasena DEFINIDA EN recuperarContrasena.js
const recuperarContrasena = require('./recuperarContrasena');
//IMPORTAMOS LA FUNCION restablecerContrasena DEFINIDA EN restablecerContrasena.js
const restablecerContrasena = require('./restablecerContrasena');
//IMPORTAMOS LA FUNCION cerrarSesion DEFINIDA EN cerrarSesion.js PARA EL APARTADO /auth/logout
const cerrarSesion = require('./cerrarSesion');
//IMPORTAMOS LA FUNCION consultarDisponibilidad DEFINIDA EN disponibilidad.js PARA EL APARTADO /availability
const consultarDisponibilidad = require('./reservas/disponibilidad');
//IMPORTAMOS LA FUNCION crearReserva DEFINIDA EN crearReserva.js PARA EL APARTADO /reservations
const crearReserva = require('./reservas/crearReserva');
//IMPORTAMOS LA FUNCION vincularReserva PARA QUE UN USUARIO PUEDA ASOCIAR A SU CUENTA (A TRAVES DE UN CODIGO DE 10DIGITOS) UNA RESERVA REALIZADA POR TELEFONO O PRESENCIALMENTE
const vincularReserva = require('./reservas/vincularReserva');
//IMPORTAMOS LA FUNCION obtenerMisReservas DEFINIDA EN misReservas.js 
const obtenerMisReservas = require('./reservas/misReservas');
//IMPORTAMOS LA FUNCION cancelarReserva DEFINIDA EN cancelarReservas.js
const cancelarReserva = require('./reservas/cancelarReserva');
//IMPORTAMOS LA FUNCION modificarReserva DEFINIDA EN modificarReserva.js
const modificarReserva = require('./reservas/modificarReserva');
//IMPORTAMOS LAS FUNCIONES consultarHorariosGrupo y solicitarReservaGrupo PARA QUE LOS CLIENTES PUEDAN HACER RESERVAS GRUPALES
const consultarHorariosGrupo = require('./reservas/consultarHorariosGrupo');
const solicitarReservaGrupo = require('./reservas/solicitarReservaGrupo');
//IMPORTAMOS LA FUNCIÓN obtenerMisSolicitudesGrupo PARA PODER REVISAR LAS SOLICITUDES DE GRUPO REALIZADAS Y AUN PENDIENTES DE CONFIRMAR
const obtenerMisSolicitudesGrupo = require('./reservas/misSolicitudesGrupo');
//IMPORTAMOS LA FUNCIÓN obtenerMisSolicitudesGrupo PARA PODER CANCELAR LAS SOLICITUDES DE GRUPO REALIZADAS Y AUN PENDIENTES DE CONFIRMAR
const retirarSolicitudGrupo = require('./reservas/retirarSolicitudGrupo');
//IMPORTAMOS LA FUNCIÓN pagarReserva PARA PODER PAGAR LAS SOLICITUDES DE GRUPO ACEPTADAS Y QUE NO HAN SIDO PAGADAS
const pagarReserva = require('./reservas/pagarReserva');


//PARA GENERAR UN IDENTIFICADOR RANDOM QUE IDENTIFICARA DE MANERA ÚNICA A UNA RESERVA
const { randomUUID } = require('crypto');
//PARA COMPILAR LOS QR QUE ENVIARA EL SERVIDOR AL REALIZARSE/CONSULTAR UNA RESERVA
const QRCode= require('qrcode');


//////////////////////////////////////////////////////////////////////////////////
//PAGINA DE INICIO
//////////////////////////////////////////////////////////////////////////////////
router.get('/', (req, res) => {
    //RECOGER LOS MENSAJES DE LA URL
    const error = req.query.error || null;
    const mensaje = req.query.mensaje || null;
    //COMPROBAR SI EL USUARIO HA INICIADO SESIÓN
    if (req.session.token) {
        return res.render('cliente/indexSesionIniciada', {
            error,
            mensaje
        });
    }
    //MOSTRAR LA PÁGINA PRINCIPAL SIN SESIÓN
    res.render('cliente/index', {
        error,
        mensaje
    });
});


//////////////////////////////////////////////////////////////////////////////////
//REGISTRARSE
//////////////////////////////////////////////////////////////////////////////////

//Mostrar la página de registro PARA CUANDO EL USUARIO QUIERE ENTRAR EN REGISTRO
router.get('/registro', (req, res) => {
  //LO UNICO QUE HACE ES EJECUTAR registro.ejs Y MANDAR AL CLIENTE EL HTML RESULTANTE
    res.render('cliente/registro');
});

//RECIBIR LOS DATOS QUE ENVIA EL USUARIO PARA REGISTRARSE (de registro.ejs)
router.post('/registro', async (req, res) => {
    //RECOGEMOS LOS DATOS DEL FORMULARIO ENVIADO POR EL USUARIO
    const datos = {
        name: req.body.name,
        email: req.body.email,
        phone: req.body.phone,
        password: req.body.password
    };
    try {
        //UTILIZAMOS LA FUNCIÓN registrarUsuario DEFINIDA EN registro.js
        await registrarUsuario(datos,req.ip);
        return res.redirect('/iniciarSesion?mensaje=¡Usuario%20registrado%20correctamente!');

    //EN EL CASO DE ERROR, VOLVEMOS A MANDAR AL USUARIO A LA PAGINA DE REGISTRO
    } catch (error) {
        return res.status(error.status || 500).render('cliente/registro', {
            error: error.message
        });
    }

});


//////////////////////////////////////////////////////////////////////////////////
//INICIAR SESION
//////////////////////////////////////////////////////////////////////////////////
//MOSTRAR LA PAGINA PARA QUE EL USUARIO PUEDA INICIAR SESION
router.get('/iniciarSesion', (req, res) => {
    res.render('cliente/iniciarSesion', {
        error: req.query.error || null,
        mensaje: req.query.mensaje || null,
        email: ''
    });
});

//OBTENER LOS DATOS PARA INCIR SESION Y MANDARSELOS AL SERVIDOR, RECIBIR LA RESPUESTA DEL SERVIDOR....
router.post('/iniciarSesion', async (req, res) => {
    //VARIABLE QUE ALMACENA LOS DATOS DE INICIO DE SESION
    const datos = {
        email: req.body.email,
        password: req.body.password
    };
    try {
        //ENVIAR LOS DATOS A LA API
        const resultado = await iniciarSesion(datos, req.ip);
        //GUARDAR EL TOKEN DE LA SESION DEL USUARIO
        //SESIÓN NUEVA: OTRO IDENTIFICADOR DE COOKIE Y OTRO TOKEN CSRF
        await renovarSesion(req);
        req.session.token = resultado.session.token;
        //GUARDAR TAMBIEN LOS DATOS BASICOS DEL USUARIO
        req.session.usuario = resultado.user;
        //GUARDAR LA SESION ANTES DE REDIRIGIR
        req.session.save((error) => {
            if (error) {
                return res.status(500).render('cliente/iniciarSesion', {
                    error: 'No se ha podido iniciar la sesión. Inténtalo de nuevo.',
                    mensaje: null,
                    email: datos.email
                });
            }

            return res.redirect('/');
        });
    } catch (error) {
            // MOSTRAR UN MENSAJE SEGUN EL ERROR
            let mensaje = error.message;

            if (error.status === 401) {
                mensaje = 'El correo electrónico o la contraseña son incorrectos.';
            } else if (error.status === 429) {
                mensaje = 'Demasiados intentos. Espera 15 minutos antes de volver a intentarlo.';
            }
            return res.status(error.status || 500).render('cliente/iniciarSesion', {
                error: mensaje,
                mensaje: null,
                email: datos.email
            });
        }
});


//////////////////////////////////////////////////////////////////////////////////
//CERRAR SESIÓN
//////////////////////////////////////////////////////////////////////////////////
router.post('/cerrarSesion', async (req, res) => {
    //RECUPERAR EL TOKEN GUARDADO EN LA SESIÓN
    const token = req.session.token;
    try {
        //CERRAR LA SESIÓN EN LA API DE AZURE
        await cerrarSesion(token,req.ip);
    } catch (error) {
    //EL FINALLY ES PARA QUE AUNQUE VAYA MAL EL CIERRE DE SESION EN AZURE, POR LO MENOS QUE CIERRE SESION EN EL ORDENADOR LOCAL
    } finally {
        //DESTRUIR LA SESIÓN LOCAL DE EXPRESS
        req.session.destroy((error) => {
            if (error) {
                return res.redirect('/?error=No%20se%20ha%20podido%20cerrar%20la%20sesi%C3%B3n.');
            }
            //ELIMINAR LA COOKIE DEL NAVEGADOR
            res.clearCookie('mesalista.sid');
            //VOLVER A LA PÁGINA PRINCIPAL
            res.redirect('/');
        });
    }
});


//////////////////////////////////////////////////////////////////////////////////
//OBTENER DATOS DEL PERFIL
//////////////////////////////////////////////////////////////////////////////////
router.get('/miPerfil', async (req, res) => {
    // COMPROBAR SI EL USUARIO HA INICIADO SESIÓN
    if (!req.session.token) {
            return res.redirect('/iniciarSesion?error=Debes%20iniciar%20sesión%20para%20consultar%20tu%20perfil.');
    }
    try {
        //CONSULTAR EL PERFIL EN LA API UTILIZANDO EL TOKEN GUARDADO
        const resultado = await obtenerPerfil(req.session.token,req.ip);
        //MOSTRAR LA PÁGINA CON LOS DATOS DEL USUARIO
        res.render('cliente/miPerfil', {usuario: resultado.user});
    } catch (error) {
        return res.status(error.status || 500).render('cliente/miPerfil', {
            error: error.message,
            usuario: req.session.usuario || {}
        });
    }
});


//////////////////////////////////////////////////////////////////////////////////
//MODIFICAR PERFIL
//////////////////////////////////////////////////////////////////////////////////
router.get('/modificarPerfil', async (req, res) => {
    //COMPROBAR SI EL USUARIO HA INICIADO SESIÓN
    if (!req.session.token) {
        return res.redirect('/iniciarSesion?error=Debes%20iniciar%20sesi%C3%B3n%20para%20modificar%20tu%20perfil.');
    }
    try {
        //CONSULTAR EL PERFIL EN LA API
        const resultado = await obtenerPerfil(req.session.token,req.ip);
        //MOSTRAR EL FORMULARIO CON LOS DATOS ACTUALES
        res.render('cliente/modificarPerfil', {usuario: resultado.user});
    } catch (error) {
        return res.status(error.status || 500).render('cliente/modificarPerfil', {
            error: error.message,
            usuario: req.session.usuario || {}
        });
    }
});

//UNICAMENTE PODEMOS MODIFICAR LOS DATOS name Y phone!!!!
router.post('/modificarPerfil', async (req, res) => {
    //COMPROBAR SI EL USUARIO HA INICIADO SESIÓN
    if (!req.session.token) {
        return res.redirect('/iniciarSesion?error=Debes%20iniciar%20sesi%C3%B3n%20para%20modificar%20tu%20perfil.');
    }
    try {
        //RECOGER LOS DATOS DEL FORMULARIO
        const datos = {
            name: req.body.nombre,
            phone: req.body.telefono
        };
        //ENVIAR LOS NUEVOS DATOS A LA API
        await actualizarPerfil(req.session.token, datos,req.ip);
        //VOLVER AL PERFIL PARA CONSULTAR LOS DATOS ACTUALIZADOS
        res.redirect('/miPerfil');
    } catch (error) {
        return res.status(error.status || 500).render('cliente/modificarPerfil', {
            error: error.message,
            usuario: req.session.usuario || {}
        });
    }
});

//////////////////////////////////////////////////////////////////////////////////
//RECUPERAR CONTRASEÑA OJO CON RECUPERAR CONTRASEÑA SOLICITAS QUE TE ENVIEN UN MAIL PARA PONER UNA NUEVA CONTRASEÑA, ESA NUEVA CONTRASEÑA SE PONE EN RESTABLECER CONTRASEÑA(JUSTO DEBAJO DE ESTE APARTADO)!!!
//////////////////////////////////////////////////////////////////////////////////
router.get('/recuperarContrasena', (req, res) => {
    //MOSTRAR EL FORMULARIO DE RECUPERACIÓN
    res.render('cliente/recuperarContrasena');
});

//AQUI SE PONE EL MAIL Y SE ENVIA UN CORREO A ESE MAIL PARA RECUPERAR CONTRASEÑA, PARA PONER LA NUEVA CONTRASEÑA HAY Q IR A RESTABLECER CONTRASEÑA
router.post('/recuperarContrasena', async (req, res) => {
    try {
        //RECOGER EL CORREO DEL FORMULARIO
        const email = req.body.email;
        //SOLICITAR LA RECUPERACIÓN A LA API
        await recuperarContrasena(email,req.ip);
        //MOSTRAR MENSAJE DE CONFIRMACIÓN
        res.render('cliente/recuperarContrasena', {
            mensaje: 'Si el correo está registrado, recibirás un enlace para recuperar tu contraseña.'
        });
    } catch (error) {
        return res.status(error.status || 500).render('cliente/recuperarContrasena', {
            error: error.message
        });
    }
});



//////////////////////////////////////////////////////////////////////////////////
//RESTABLECER CONTRASEÑA
//////////////////////////////////////////////////////////////////////////////////
router.get('/restablecer', (req, res) => {
    //RECUPERAR EL TOKEN DEL ENLACE DEL CORREO
    const token = req.query.token;
    //COMPROBAR SI EXISTE EL TOKEN
    if (!token) {
        return res.redirect('/iniciarSesion?error=El%20enlace%20de%20recuperaci%C3%B3n%20no%20es%20v%C3%A1lido.');
    }
    //MOSTRAR EL FORMULARIO
    res.render('cliente/restablecerContrasena', {token});
});

router.post('/restablecer', async (req, res) => {
    try {
        //RECOGER LOS DATOS DEL FORMULARIO
        const token = req.body.token;
        const password = req.body.password;
        //ENVIAR LOS DATOS A LA API
        await restablecerContrasena(token, password,req.ip);
        //MOSTRAR MENSAJE DE CONFIRMACIÓN
        res.render('cliente/restablecerContrasena', {
            mensaje: 'Contraseña restablecida correctamente. Ya puedes iniciar sesión.'
        });
        } catch (error) {
            return res.status(error.status || 500).render('cliente/restablecerContrasena', {
                error: error.message,
                token: req.body.token
            });
        }
});



//////////////////////////////////////////////////////////////////////////////////
// ELIMINAR CUENTA
//////////////////////////////////////////////////////////////////////////////////
router.post('/eliminarCuenta', async (req, res) => {
    //COMPROBAR SI EL USUARIO HA INICIADO SESIÓN
    if (!req.session.token) {
        return res.redirect('/iniciarSesion?error=Debes%20iniciar%20sesi%C3%B3n%20para%20eliminar%20tu%20cuenta.');
    }
    try {
        //RECOGER LA CONTRASEÑA DEL FORMULARIO
        const password = req.body.password;
        //ENVIAR LA PETICIÓN A LA API
        await eliminarCuenta(req.session.token, password,req.ip);
        //DESTRUIR LA SESIÓN LOCAL
        req.session.destroy((error) => {
            if (error) {
                return res.redirect('/?error=La%20cuenta%20se%20ha%20eliminado%2C%20pero%20no%20se%20ha%20podido%20cerrar%20la%20sesi%C3%B3n%20local.');
            }
            //ELIMINAR LA COOKIE DE SESIÓN
            res.clearCookie('mesalista.sid');
            // VOLVER A LA PÁGINA PRINCIPAL
            res.redirect('/');
        });

    } catch (error) {
        return res.status(error.status || 500).render('cliente/miPerfil', {
            error: error.message,
            usuario: req.session.usuario || {}
        });
    }
});


//////////////////////////////////////////////////////////////////////////////////
//VER DISPONIBILIDADES PARA REALIZAR UNA RESERVA INDICANDO UN DIA Y NUMERO DE COMENSALES
//////////////////////////////////////////////////////////////////////////////////
//MOSTRAR EL FORMULARIO DE RESERVA TENIENDO EN CUENTA LOS PARAMETROS DE LA WEB, COMO EL NUMERO MAXIMO DE COMENSALES, PRECIO DE RESERVA....
router.get('/reservar', async (req, res) => {
    try {
        //CONSULTAR LA CONFIGURACION DEL RESTAURANTE, AQUI OBTENEMOS LOS PARAMETROS DE NUMERO MAXIMO DE COMENSALES, PRECIO DE RESERVA...
        const configuracion = await obtenerConfiguracion(req.ip);
        //MOSTRAR EL FORMULARIO DE RESERVA
        res.render('cliente/reservar', {
            fecha: '',
            comensales: 2,
            configuracion: configuracion,
            usuarioAutenticado: !!req.session.token
        });
    } catch (error) {
        return res.status(error.status || 500).render('cliente/reservar', {
            error: error.message,
            fecha: '',
            comensales: 2,
            usuarioAutenticado: !!req.session.token
        });
    }
});


//CONSULTAR LA DISPONIBILIDAD EN AZURE
router.post('/reservar', async (req, res) => {
    //RECOGER LOS DATOS DEL FORMULARIO
    const fecha = req.body.fecha;
    const comensales = req.body.comensales;
    try {
        //CONSULTAR LAS HORAS DISPONIBLES EN LA API
        //PARA ESTA ACCION NO HACE FALTA TENER SESION INICIADA NI CUENTA CREADA
        const resultado = await consultarDisponibilidad(fecha, comensales,req.ip);
        //CONSULTAR LA CONFIGURACION DEL RESTAURANTE
        const configuracion = await obtenerConfiguracion(req.ip);
        //MOSTRAR LOS HORARIOS DISPONIBLES
        res.render('cliente/reservar', {
            horarios: resultado.times,
            fecha: fecha,
            comensales: comensales,
            configuracion: configuracion,
            //CON !! NO ENVIAMOS EL TOKEN, LO Q HACEMOS ES ENVIAR UN BOOLEANO INDICANDO SI TIENE SESION INICIADA(TRUE) O NO(FALSE)
            usuarioAutenticado: !!req.session.token
        });
        } catch (error) {
            return res.status(error.status || 500).render('cliente/reservar', {
                error: error.message,
                fecha: fecha,
                comensales: comensales,
                usuarioAutenticado: !!req.session.token
            });
        }
});



//////////////////////////////////////////////////////////////////////////////////
//REALIZAR RESERVA
//////////////////////////////////////////////////////////////////////////////////
router.post('/confirmarReserva', async (req, res) => {
    //COMPROBAR SI EL USUARIO HA INICIADO SESION
    if (!req.session.token) {
        return res.redirect('/iniciarSesion');
    }
    //COMPROBAR SI EL CLIENTE HA ACEPTADO EL CONSENTIMIENTO
    //PARA VERIFICAR QUE EL CLIENTE HA ACEPTADO LA CASILLA DEL CONSENTIEMIENTO PARA OBTENER SUS DATOS AL INTRODUCIR SU DIETA Y/O UNA NOTA PARA LA RESERVA
    const consentimiento = req.body.consent === 'true';
    //RECOGER LAS OPCIONES DE MENU SELECCIONADAS
    let opcionesMenu = req.body.menu_options || [];
    //SI SOLO SE HA SELECCIONADO UNA OPCION, LA CONVERTIMOS EN ARRAY
    if (!Array.isArray(opcionesMenu)) {
        opcionesMenu = [opcionesMenu];
    }
    //RECOGER LA NOTA
    const nota = req.body.note ? req.body.note.trim() : '';
    //COMPROBAR SI EL CLIENTE HA INTRODUCIDO PREFERENCIAS
    const hayPreferencias = opcionesMenu.length > 0 || nota !== '';
    //EXIGIR CONSENTIMIENTO SI HA INTRODUCIDO PREFERENCIAS
    if (hayPreferencias && !consentimiento) {
        return res.status(400).render('cliente/reservar', {
            error: 'Debes aceptar el consentimiento para indicar opciones de menú o escribir una nota.',
            fecha: req.body.fecha,
            comensales: req.body.comensales,
            usuarioAutenticado: !!req.session.token
        });
    }
    //CONSTRUIR LOS DATOS DE LA RESERVA
    const datos = {
        request_id: randomUUID(),
        date: req.body.fecha,
        time: req.body.hora,
        party: Number(req.body.comensales),
        consent: consentimiento
    };
    //SOLO INCLUIR LAS OPCIONES Y LA NOTA SI HAY CONSENTIMIENTO
    if (consentimiento) {
        datos.menu_options = opcionesMenu.map(Number);
        if (nota !== '') {
            datos.note = nota;
        }
    }
    try {
        //ENVIAR LA RESERVA AL SERVIDOR
        const resultado = await crearReserva(req.session.token, datos,req.ip);
        const reserva = resultado.reservation;
        //GENERAR LA IMAGEN QR
        let qrImagen = null;
        if (reserva.qr) {
            try {
                qrImagen = await QRCode.toDataURL(reserva.qr);
            } catch (error) {
            }
        }
        //MOSTRAR LA CONFIRMACION DE LA RESERVA
        res.render('cliente/reservar', {
            reserva: reserva,
            qrImagen: qrImagen,
            fecha: datos.date,
            comensales: datos.party,
            usuarioAutenticado: !!req.session.token
        });
        } catch (error) {
            return res.status(error.status || 500).render('cliente/reservar', {
                error: error.message,
                fecha: datos.date,
                comensales: datos.party,
                usuarioAutenticado: !!req.session.token
            });
        }
});

//////////////////////////////////////////////////////////////////////////////////
//VINCULAR UNA RESERVA HECHA PRESENCIALMENTE O POR TELEFONO A LA CUENTA
//////////////////////////////////////////////////////////////////////////////////
router.get('/vincularReserva', (req, res) => {
    //COMPROBAR QUE EL USUARIO HA INICIADO SESION
    if (!req.session.token) {
        return res.redirect('/iniciarSesion');
    }
    //MOSTRAR EL FORMULARIO
    res.render('cliente/vincularReserva', {
        error: null
    });
});

router.post('/vincularReserva', async (req, res) => {
    //COMPROBAR QUE EL USUARIO HA INICIADO SESION
    if (!req.session.token) {
        return res.redirect('/iniciarSesion');
    }
    try {
        //RECUPERAR LOS DATOS DEL FORMULARIO
        const datos = {
            code: req.body.code,
            phone: req.body.phone
        };
        //VINCULAR LA RESERVA A LA CUENTA DEL CLIENTE
        await vincularReserva(req.session.token, datos,req.ip);
        // REDIRIGIR A MIS RESERVAS
        res.redirect('/misReservas?vinculada=1');

    } catch (error) {
        return res.status(error.status || 500).render('cliente/vincularReserva', {
            error: error.message
        });
    }
});

//////////////////////////////////////////////////////////////////////////////////
//CONSULTAR MIS RESERVAS
//////////////////////////////////////////////////////////////////////////////////
router.get('/misReservas', async (req, res) => {
    //COMPROBAR QUE EL USUARIO HA INICIADO SESION
    if (!req.session.token) {
        return res.redirect('/iniciarSesion');
    }
    try {
        //CONSULTAR LAS RESERVAS EN AZURE
        const resultado = await obtenerMisReservas(req.session.token,req.ip);
        //OBTENEMOS LA CONFIGURACION DE LA WEB
        const configuracion = await obtenerConfiguracion(req.ip);
        //GENERAR LAS IMAGENES QR DE LAS RESERVAS
        const reservas = await Promise.all(
            (resultado.reservations || []).map(async reserva => {
                let qrImagen = null;
                if (reserva.qr) {
                    try {
                        qrImagen = await QRCode.toDataURL(reserva.qr);
                    } catch (error) {
                    }
                }
                return {
                    //CON ...reserva QUEREMOS DECIR QUE AÑADIMOS TODOS LOS ATRIBUTOS DE RESERVA Y ADEMAS AÑADIMOS EL ATRIBUTO: qrImagen: qrImagen
                    //POR EJ RESERVA TIENE: id, date, party... PS TODOS ESOS ATRIBUTOS SE AÑADEN CON ...reserva
                    ...reserva,
                    qrImagen: qrImagen
                };
            })
        );
        //RECUPERAR LOS MENSAJES DE LA SESION
        const mensaje = req.session.mensaje;
        const tipoMensaje = req.session.tipoMensaje;
        //ELIMINAR LOS MENSAJES PARA QUE NO VUELVAN A APARECER
        delete req.session.mensaje;
        delete req.session.tipoMensaje;

        const error = req.query.error || null;
        //MOSTRAR LA PAGINA DE MIS RESERVAS
        res.render('cliente/misReservas', {
            reservas: reservas,
            configuracion,
            vinculada: req.query.vinculada,
            mensaje,
            tipoMensaje,
            error
        });
        } catch (error) {
            return res.status(error.status || 500).render('cliente/misReservas', {
                error: error.message,
                reservas: [],
                configuracion: { menu_options: [] },
                vinculada: req.query.vinculada,
                mensaje: null,
                tipoMensaje: null
            });
        }
});


//////////////////////////////////////////////////////////////////////////////////
//MODIFICAR UNA RESERVA
//////////////////////////////////////////////////////////////////////////////////
//MOSTRAR FORMULARIO PARA MODIFICAR UNA RESERVA
router.get('/modificarReserva/:id', async (req, res) => {
    //COMPROBAR QUE EL USUARIO HA INICIADO SESION
    if (!req.session.token) {
        return res.redirect('/iniciarSesion');
    }
    try {
        //CONSULTAR LAS RESERVAS DEL CLIENTE
        const resultado = await obtenerMisReservas(req.session.token,req.ip);
        //BUSCAR LA RESERVA QUE QUEREMOS MODIFICAR
        const reserva = (resultado.reservations || []).find(
            reserva => String(reserva.id) === req.params.id
        );
        //COMPROBAR QUE LA RESERVA EXISTE
        if (!reserva) {
            return res.redirect('/misReservas?error=No%20se%20ha%20encontrado%20la%20reserva.');
        }
        //OBTENER LA CONFIGURACION DE LA WEB
        const configuracion = await obtenerConfiguracion(req.ip);
        // MOSTRAR EL FORMULARIO CON LOS DATOS ACTUALES
        res.render('cliente/modificarReserva', {
            reserva: reserva,
            configuracion: configuracion
        });
    } catch (error) {
        return res.status(error.status || 500).render('cliente/modificarReserva', {
            error: error.message,
            reserva: {},
            configuracion: { menu_options: [] }
        });
    }
});

//MODIFICAR UNA RESERVA
router.post('/modificarReserva/:id', async (req, res) => {
    //COMPROBAR QUE EL USUARIO HA INICIADO SESION
    if (!req.session.token) {
        return res.redirect('/iniciarSesion');
    }
    try {
        //RECUPERAR LOS DATOS DEL FORMULARIO
        const consentimiento = req.body.consent === 'true';
        //RECUPERAR LAS OPCIONES DE MENU
        let opcionesMenu = req.body.menu_options || [];
        //ASEGURAR QUE LAS OPCIONES SEAN UN ARRAY
        if (!Array.isArray(opcionesMenu)) {
            opcionesMenu = [opcionesMenu];
        }
        //RECUPERAR LA NOTA
        const nota = (req.body.note || '').trim();
        //COMPROBAR EL CONSENTIMIENTO
        if ((opcionesMenu.length > 0 || nota !== '') && !consentimiento) {
            req.session.mensaje = 'Debes aceptar el consentimiento para guardar preferencias de menú o notas.';
            req.session.tipoMensaje = 'error';
            return res.redirect('/modificarReserva/' + req.params.id);
        }
        //PREPARAR LOS DATOS PARA LA API
        const datos = {
            date: req.body.fecha,
            time: req.body.hora,
            party: Number(req.body.comensales),
            consent: consentimiento,
            menu_options: consentimiento ? opcionesMenu.map(Number) : [],
            note: consentimiento ? nota : ''
        };
        //MODIFICAR LA RESERVA EN AZURE
        await modificarReserva(req.session.token, req.params.id, datos,req.ip);
        //GUARDAR EL MENSAJE DE EXITO
        req.session.mensaje = 'La reserva se ha modificado correctamente.';
        req.session.tipoMensaje = 'exito';
    } catch (error) {
        return res.status(error.status || 500).render('cliente/modificarReserva', {
            error: error.message,
            reserva: {
                id: req.params.id,
                date: req.body.fecha,
                time: req.body.hora,
                party: req.body.comensales,
                menu_options: [],
                note: req.body.note || ''
            },
            configuracion: { menu_options: [] }
        });
    }
    //VOLVER A MIS RESERVAS
    res.redirect('/misReservas');
});



//////////////////////////////////////////////////////////////////////////////////
//CANCELAR UNA RESERVA
//////////////////////////////////////////////////////////////////////////////////
router.post('/cancelarReserva', async (req, res) => {
    //COMPROBAR QUE EL USUARIO HA INICIADO SESION
    if (!req.session.token) {
        return res.redirect('/iniciarSesion');
    }
    //RECUPERAR EL ID DE LA RESERVA
    const id = req.body.id;
    try {
        //CANCELAR LA RESERVA EN AZURE
        await cancelarReserva(req.session.token, id,req.ip);
        //GUARDAR EL MENSAJE DE EXITO
        req.session.mensaje = 'La reserva se ha cancelado correctamente.';
        req.session.tipoMensaje = 'exito';
    } catch (error) {
        req.session.mensaje = error.message;
        req.session.tipoMensaje = 'error';
        return res.redirect('/misReservas');
    }
    //VOLVER A MIS RESERVAS
    res.redirect('/misReservas');
});



//////////////////////////////////////////////////////////////////////////////////
//SOLICITAR HORARIOS DISPONIBLES PARA RESERVAS DE GRUPO
//////////////////////////////////////////////////////////////////////////////////

router.post('/consultarHorariosGrupo', async (req, res) => {
    //COMPROBAR SI EL USUARIO HA INICIADO SESIÓN
    if (!req.session.token) {
        return res.redirect('/iniciarSesion');
    }
    try {
        //RECOGER LA FECHA DEL FORMULARIO
        const fecha = req.body.fecha;
        //CONSULTAR LOS HORARIOS DE GRUPO EN LA API
        const resultado = await consultarHorariosGrupo(fecha,req.ip);
        //CONSULTAR LA CONFIGURACIÓN DEL RESTAURANTE
        const configuracion = await obtenerConfiguracion(req.ip);
        // MOSTRAR LOS HORARIOS DISPONIBLES
        res.render('cliente/solicitarReservaGrupo', {
            fecha,
            horarios: resultado.times,
            configuracion
        });
    } catch (error) {
        return res.status(error.status || 500).render('cliente/solicitarReservaGrupo', {
            error: error.message,
            fecha: req.body.fecha,
            configuracion: {
                today: new Date().toISOString().split('T')[0],
                max_group_party: 40
            }
        });
    }
});


//////////////////////////////////////////////////////////////////////////////////
//REALIZAR RESERVAS DE GRUPO
//////////////////////////////////////////////////////////////////////////////////
router.get('/solicitarReservaGrupo', async (req, res) => {
    //COMPROBAR SI EL USUARIO HA INICIADO SESIÓN
    if (!req.session.token) {
        return res.redirect('/iniciarSesion');
    }
    try {
        //CONSULTAR LA CONFIGURACIÓN DEL RESTAURANTE
        const configuracion = await obtenerConfiguracion(req.ip);
        //MOSTRAR EL FORMULARIO DE SOLICITUD DE GRUPO
        res.render('cliente/solicitarReservaGrupo', {
            fecha: '',
            configuracion
        });
    } catch (error) {
        return res.status(error.status || 500).render('cliente/solicitarReservaGrupo', {
            error: error.message,
            fecha: '',
            configuracion: {
                today: new Date().toISOString().split('T')[0],
                max_group_party: 40
            }
        });
    }
});

router.post('/solicitarReservaGrupo', async (req, res) => {
    //COMPROBAR SI EL USUARIO HA INICIADO SESIÓN
    if (!req.session.token) {
        return res.redirect('/iniciarSesion');
    }
    try {
        //RECOGER LOS DATOS DEL FORMULARIO
        const fecha = req.body.fecha;
        const hora = req.body.hora;
        const comensales = Number(req.body.comensales);
        const consentimiento = req.body.consent === 'true';
        const nota = req.body.note?.trim() || '';
        //COMPROBAR EL CONSENTIMIENTO PARA ENVIAR LA NOTA
        if (nota && !consentimiento) {
            const configuracion = await obtenerConfiguracion(req.ip);
            return res.status(400).render('cliente/solicitarReservaGrupo', {
                error: 'Debes aceptar el consentimiento para enviar la nota.',
                fecha,
                configuracion
            });
        }
        //PREPARAR LOS DATOS DE LA SOLICITUD
        const datos = {
            date: fecha,
            time: hora,
            party: comensales
        };
        //AÑADIR LA NOTA SI EL USUARIO HA DADO SU CONSENTIMIENTO
        if (consentimiento) {
            datos.consent = true;
            if (nota) {
                datos.note = nota;
            }
        }
        //ENVIAR LA SOLICITUD A LA API
        await solicitarReservaGrupo(req.session.token, datos,req.ip);
        //CONSULTAR LA CONFIGURACIÓN DEL RESTAURANTE
        const configuracion = await obtenerConfiguracion(req.ip);
        //MOSTRAR MENSAJE DE CONFIRMACIÓN
        res.render('cliente/solicitarReservaGrupo', {
            configuracion,
            mensaje: '¡Solicitud de reserva de grupo enviada correctamente! El restaurante tendrá que revisarla.'
        });
    } catch (error) {
        return res.status(error.status || 500).render('cliente/solicitarReservaGrupo', {
            error: error.message,
            fecha: req.body.fecha,
            configuracion: {
                today: new Date().toISOString().split('T')[0],
                max_group_party: 40
            }
        });
    }
});

//////////////////////////////////////////////////////////////////////////////////
//PAGAR LA SEÑAL DE UNA RESERVA (PAAGAR RESERVAS DE GRUPO)
//////////////////////////////////////////////////////////////////////////////////
router.post('/pagarReserva/:id', async (req, res) => {
    //COMPROBAR QUE EL USUARIO HA INICIADO SESION
    if (!req.session.token) {
        return res.redirect('/iniciarSesion');
    }
    try {
        //INICIAR EL PAGO DE LA RESERVA EN AZURE
        const resultado = await pagarReserva(req.session.token, req.params.id,req.ip);
        //REDIRIGIR AL CLIENTE A PAYPAL
        res.redirect(resultado.approve_url);
    } catch (error) {
        try {
            const resultadoSolicitudes = await obtenerMisSolicitudesGrupo(req.session.token,req.ip);
            const resultadoReservas = await obtenerMisReservas(req.session.token,req.ip);
            return res.status(error.status || 500).render('cliente/misSolicitudesGrupo', {
                error: error.message,
                solicitudes: resultadoSolicitudes.requests,
                reservas: resultadoReservas.reservations
            });
        } catch (errorConsulta) {
            return res.status(error.status || 500).render('cliente/misSolicitudesGrupo', {
                error: error.message,
                solicitudes: [],
                reservas: []
            });
        }
    }
});

//////////////////////////////////////////////////////////////////////////////////
//EL OBTENER RESULTADO DEL PAGO DE UNA RESERVA
//////////////////////////////////////////////////////////////////////////////////

//PAYPAL DEVUELVE AL CLIENTE A LAS DIRECCIONES QUE TIENE LA API EN SU config.json (front.payment_web
//Y front.payment_unknown): /reservas/{id}?pago=... Y /reservas?pago=error. SE LLEVAN A resultadoPago
router.get(['/reservas', '/reservas/:id'], (req, res) => {
    const pago = ['ok', 'error', 'caducado', 'cancelado'].includes(req.query.pago)
        ? req.query.pago
        : 'error';
    res.redirect('/resultadoPago?pago=' + pago);
});

router.get('/resultadoPago', (req, res) => {
    //RECUPERAR EL RESULTADO DEL PAGO
    const pago = req.query.pago;
    //MOSTRAR LA PAGINA CON EL RESULTADO
    res.render('cliente/resultadoPago', {
        pago: pago
    });
});


//////////////////////////////////////////////////////////////////////////////////
// CONSULTAR MIS SOLICITUDES DE GRUPO
//////////////////////////////////////////////////////////////////////////////////
router.get('/misSolicitudesGrupo', async (req, res) => {
    //COMPROBAR QUE EL USUARIO HA INICIADO SESION
    if (!req.session.token) {
        return res.redirect('/iniciarSesion');
    }
    try {
        //CONSULTAR LAS SOLICITUDES DE GRUPO EN AZURE
        const resultadoSolicitudes = await obtenerMisSolicitudesGrupo(req.session.token,req.ip);
        //CONSULTAR LAS RESERVAS DEL CLIENTE EN AZURE
        const resultadoReservas = await obtenerMisReservas(req.session.token,req.ip);
        //MOSTRAR LAS SOLICITUDES Y LAS RESERVAS
        res.render('cliente/misSolicitudesGrupo', {
            solicitudes: resultadoSolicitudes.requests,
            reservas: resultadoReservas.reservations
        });
    } catch (error) {
        return res.status(error.status || 500).render('cliente/misSolicitudesGrupo', {
            error: error.message,
            solicitudes: [],
            reservas: []
        });
    }
});


//////////////////////////////////////////////////////////////////////////////////
//RETIRAR UNA SOLICITUD DE GRUPO
//////////////////////////////////////////////////////////////////////////////////
router.post('/retirarSolicitudGrupo/:id', async (req, res) => {
    //COMPROBAR QUE EL USUARIO HA INICIADO SESION
    if (!req.session.token) {
        return res.redirect('/iniciarSesion');
    }
    try {
        //RETIRAR LA SOLICITUD DE GRUPO
        await retirarSolicitudGrupo(req.session.token, req.params.id,req.ip);
        //VOLVER A MIS SOLICITUDES
        return res.redirect('/misSolicitudesGrupo');
    } catch (error) {
        try {
            const resultadoSolicitudes = await obtenerMisSolicitudesGrupo(req.session.token,req.ip);
            const resultadoReservas = await obtenerMisReservas(req.session.token,req.ip);
            return res.status(error.status || 500).render('cliente/misSolicitudesGrupo', {
                error: error.message,
                solicitudes: resultadoSolicitudes.requests,
                reservas: resultadoReservas.reservations
            });
        } catch (errorConsulta) {
            return res.status(error.status || 500).render('cliente/misSolicitudesGrupo', {
                error: error.message,
                solicitudes: [],
                reservas: []
            });
        }
    }
});



//EXPORTAR LAS RUTAS DEL CLIENTE
module.exports = router;