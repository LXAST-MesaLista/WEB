const express = require('express');
const router = express.Router();

//IMPORTAMOS LA FUNCION obtenerConfiguracion DEFINIDA EN obtenerConfiguracionWEB.js PARA OBTENER PARAMETROS DE LA WEB COMO: MAXIMO NUMERO DE COMENSALES, PRECIO POR RESERVA....
const obtenerConfiguracion = require('./obtenerConfiguracionWEB');
//IMPORTAMOS LA FUNCIÓN registrarUsuario DEFINIDA EN REGISTRO.JS UTIL PARA EL APARTADO DE REGISTRARSE
const registrarUsuario = require('./registro');
//IMPORTAMOS LA FUNCIÓN iniciarSesion DEFINIDA EN iniciarSesion.js PARA EL APARTADO DE INICIAR SESION
const iniciarSesion = require('./iniciarSesion');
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
//PARA EMPEZAR UNA SESIÓN NUEVA AL INICIAR SESIÓN
const renovarSesion = require('../renovarSesion');


//////////////////////////////////////////////////////////////////////////////////
//PAGINA DE INICIO
//////////////////////////////////////////////////////////////////////////////////
router.get('/', (req, res) => {
    // COMPROBAMOS SI EL USUARIO HA INICIADO SESIÓN
    if (req.session.token) {
        return res.render('cliente/indexSesionIniciada');
    }
    // SI NO HA INICIADO SESIÓN, MOSTRAR LA PÁGINA PRINCIPAL
    res.render('cliente/index');
});



//////////////////////////////////////////////////////////////////////////////////
//REGISTRARSE
//////////////////////////////////////////////////////////////////////////////////

// Mostrar la página de registro PARA CUANDO EL USUARIO QUIERE ENTRAR EN REGISTRO
router.get('/registro', (req, res) => {
  //LO UNICO QUE HACE ES EJECUTAR registro.ejs Y MANDAR AL CLIENTE EL HTML RESULTANTE
    res.render('cliente/registro');
});

// Recibir los datos del formulario RECIBIR LOS DATOS QUE ENVIA EL USUARIO PARA REGISTRARSE (de registro.ejs)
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
        const resultado = await registrarUsuario(datos);

        //YA PUEDE INICIAR SESIÓN CON SU CORREO Y CONTRASEÑA
        res.redirect('/iniciarSesion');

    } catch (error) {
        console.error('Error al registrar usuario:');
        console.error('Estado:', error.status);
        console.error('Código:', error.code);
        console.error('Mensaje:', error.message);

        res.status(error.status || 500).send(error.message);
    }

});


//////////////////////////////////////////////////////////////////////////////////
//INICIAR SESIÓN
//////////////////////////////////////////////////////////////////////////////////
//MOSTRAR LA PAGINA PARA QUE EL USUARIO PUEDA INICIAR SESION
router.get('/iniciarSesion', (req,res) => {
  res.render('cliente/iniciarSesion')
});

//OBTENER LOS DATOS PARA INCIR SESION Y MANDARSELOS AL SERVIDOR, ENVIAR LA RESPUESTA DEL SERVIDOR....
router.post('/iniciarSesion', async (req,res) => {
  //VARIABLE QUE ALMACENA LOS DATOS DE INICIO DE SESION RELLENADOS POR EL USUARIO
  const datos = {email: req.body.email,
                 password: req.body.password};
  
  try {
    //LA FUNCION iniciarSesion(datos) DEFINIDA EN iniciarSesion.js EL CUAL DEVUELVE LOS DATOS QUE ENVIA EK SERVIDOR AL CLIENTE
    //COMO RESPUESTA AL INTENTO DE INICIAR SESION
    const resultado = await iniciarSesion(datos);

    //SESIÓN NUEVA (CONSERVANDO LA DEL PANEL SI LA HABÍA)
    await renovarSesion(req);

    //GUARDAMOS EL TOKEN DE LA SESION DEL USUARIO!!!! ESTA VARIABLE LA UTILIZAREMOS CADA VEZ QUE EL USUARIO HAGA UNA ACCIONQUE REQUIRA HABER INICIADO SESIÓN
    req.session.token = resultado.session.token;

    //Guardar también los datos básicos del usuario
    req.session.usuario = resultado.user;

    //SI HABÍA EMPEZADO UNA RESERVA SIN SESIÓN, VUELVE A ELLA (SOLO RUTAS DE ESTA WEB)
    const volverA = req.session.volverA;
    delete req.session.volverA;
    const esLocal = typeof volverA === 'string' && volverA.startsWith('/') && !volverA.startsWith('//');
    res.redirect(esLocal ? volverA : '/');

  } catch (error) {
    const estado = error.status || 500;
        if (estado === 401) {
            return res.status(401).send('Correo o contraseña incorrectos.');
        }

        if (estado === 429) {
            return res.status(429).send('Demasiados intentos. Inténtalo más tarde.');
        }

        return res.status(estado).send('No se ha podido iniciar sesión.');

    //res.status(500).send('Error al iniciar sesiónnnnnn', error.message);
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
                return res.status(500).send('No se ha podido cerrar la sesión local.');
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
        return res.status(401).send('Debes iniciar sesión para consultar tu perfil.');
    }

    try {

        //CONSULTAR EL PERFIL EN LA API UTILIZANDO EL TOKEN GUARDADO
        const resultado = await obtenerPerfil(req.session.token);

        //MOSTRAR LA PÁGINA CON LOS DATOS DEL USUARIO
        res.render('cliente/miPerfil', {usuario: resultado.user});

    } catch (error) {

        const estado = error.status || 500;

        if (estado === 401) {
            return res.status(401).send('Tu sesión ha caducado. Inicia sesión de nuevo.');
        }

        return res.status(estado).send('No se ha podido obtener el perfil.');
    }
});


//////////////////////////////////////////////////////////////////////////////////
// MODIFICAR PERFIL
//////////////////////////////////////////////////////////////////////////////////
router.get('/modificarPerfil', async (req, res) => {

    // COMPROBAR SI EL USUARIO HA INICIADO SESIÓN
    if (!req.session.token) {
        return res.status(401).send('Debes iniciar sesión para modificar tu perfil.');
    }

    try {

        // CONSULTAR EL PERFIL EN LA API
        const resultado = await obtenerPerfil(req.session.token);

        // MOSTRAR EL FORMULARIO CON LOS DATOS ACTUALES
        res.render('cliente/modificarPerfil', {usuario: resultado.user});

    } catch (error) {

        const estado = error.status || 500;

        if (estado === 401) {
            return res.status(401).send('Tu sesión ha caducado. Inicia sesión de nuevo.');
        }

        return res.status(estado).send('No se ha podido cargar el formulario de modificación.');
    }
});

//UNICAMENTE PODEMOS MODIFICAR LOS DATOS name Y phone
router.post('/modificarPerfil', async (req, res) => {
    //COMPROBAR SI EL USUARIO HA INICIADO SESIÓN
    if (!req.session.token) {
        return res.status(401).send('Debes iniciar sesión para modificar tu perfil.');
    }
    try {
        //RECOGER LOS DATOS DEL FORMULARIO
        const datos = {
            name: req.body.nombre,
            phone: req.body.telefono
        };
        //ENVIAR LOS NUEVOS DATOS A LA API
        await actualizarPerfil(req.session.token, datos);
        //VOLVER AL PERFIL PARA CONSULTAR LOS DATOS ACTUALIZADOS
        res.redirect('/miPerfil');
    } catch (error) {
        const estado = error.status || 500;
        if (estado === 401) {
            return res.status(401).send('Tu sesión ha caducado. Inicia sesión de nuevo.');
        }
        if (estado === 422) {
            return res.status(422).send('Los datos introducidos no son válidos.');
        }
        return res.status(estado).send('No se ha podido modificar el perfil.');
    }
});

//////////////////////////////////////////////////////////////////////////////////
//RECUPERAR CONTRASEÑA OJO CON RECUPERAR CONTRASEÑA SOLICITAS QUE TE ENVIEN UN MAIL PARA PONER UNA NUEVA CONTRASEÑA, ESA NUEVA CONTRASEÑA SE PONE EN RESTABLECER CONTRASEÑA(JUSTO DEBAJO DE ESTE APARTADO)!!!
//////////////////////////////////////////////////////////////////////////////////

router.get('/recuperarContrasena', (req, res) => {
    // MOSTRAR EL FORMULARIO DE RECUPERACIÓN
    res.render('cliente/recuperarContrasena');

});

router.post('/recuperarContrasena', async (req, res) => {
    try {
        //RECOGER EL CORREO DEL FORMULARIO
        const email = req.body.email;
        //SOLICITAR LA RECUPERACIÓN A LA API
        await recuperarContrasena(email);
        //MOSTRAR MENSAJE DE CONFIRMACIÓN
        res.render('cliente/recuperarContrasena', {
            mensaje: 'Si el correo está registrado, recibirás un enlace para recuperar tu contraseña.'
        });
    } catch (error) {
        const estado = error.status || 500;
        if (estado === 422) {
            return res.status(422).send('El correo electrónico introducido no es válido.');
        }
        return res.status(estado).send('No se ha podido solicitar la recuperación de contraseña.');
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
        return res.status(400).send('El enlace de recuperación no es válido.');
    }

    // MOSTRAR EL FORMULARIO
    res.render('cliente/restablecerContrasena', {token});

});

router.post('/restablecer', async (req, res) => {
    try {
        //RECOGER LOS DATOS DEL FORMULARIO
        const token = req.body.token;
        const password = req.body.password;
        //ENVIAR LOS DATOS A LA API
        await restablecerContrasena(token, password);
        //MOSTRAR MENSAJE DE CONFIRMACIÓN
        res.render('cliente/restablecerContrasena', {
            token: '',
            mensaje: 'Contraseña restablecida correctamente. Ya puedes iniciar sesión.'
        });
    } catch (error) {
        const estado = error.status || 500;
        if (estado === 400) {
            return res.status(400).send('El enlace de recuperación ha caducado o no es válido.');
        }
        if (estado === 422) {
            return res.status(422).send('La nueva contraseña no cumple los requisitos. Debe tener al menos 10 caracteres.');
        }
        return res.status(estado).send('No se ha podido restablecer la contraseña.');
    }
});



//////////////////////////////////////////////////////////////////////////////////
// ELIMINAR CUENTA
//////////////////////////////////////////////////////////////////////////////////

router.post('/eliminarCuenta', async (req, res) => {
    //COMPROBAR SI EL USUARIO HA INICIADO SESIÓN
    if (!req.session.token) {
        return res.status(401).send('Debes iniciar sesión para eliminar tu cuenta.');
    }
    try {
        //RECOGER LA CONTRASEÑA DEL FORMULARIO
        const password = req.body.password;
        //ENVIAR LA PETICIÓN A LA API
        await eliminarCuenta(req.session.token, password);
        //DESTRUIR LA SESIÓN LOCAL
        req.session.destroy((error) => {
            if (error) {
                return res.status(500).send('La cuenta se ha eliminado, pero no se ha podido cerrar la sesión local.');
            }
            //ELIMINAR LA COOKIE DE SESIÓN
            res.clearCookie('mesalista.sid');
            // VOLVER A LA PÁGINA PRINCIPAL
            res.redirect('/');
        });

    } catch (error) {
        const estado = error.status || 500;
        if (estado === 401) {
            return res.status(401).send('Tu sesión ha caducado. Inicia sesión de nuevo.');
        }
        if (estado === 403) {
            return res.status(403).send('La contraseña introducida no es correcta.');
        }
        return res.status(estado).send('No se ha podido eliminar la cuenta.');
    }
});


//////////////////////////////////////////////////////////////////////////////////
//VER DISPONIBILIDADES PARA REALIZAR UNA RESERVA INDICANDO UN DIA Y NUMERO DE COMENSALES
//////////////////////////////////////////////////////////////////////////////////
//SUMAR DÍAS A UNA FECHA AAAA-MM-DD
function sumarDias(fecha, dias) {
    const dia = new Date(fecha + 'T12:00:00Z');
    dia.setUTCDate(dia.getUTCDate() + Number(dias || 0));
    return dia.toISOString().slice(0, 10);
}

//FECHA LEGIBLE: «viernes, 21 de noviembre»
function fechaLegible(fecha) {
    return new Date(fecha + 'T12:00:00Z').toLocaleDateString('es-ES', {
        weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC'
    });
}

//PINTAR LA PÁGINA DE RESERVAR CON TODOS SUS DATOS (LOS QUE FALTEN, CON SU VALOR POR DEFECTO)
function pintarReservar(req, res, datos) {
    res.render('cliente/reservar', {
        configuracion: { menu_options: [] },
        hoy: '',
        ultimoDia: '',
        fecha: '',
        comensales: 2,
        error: null,
        grupo: false,
        sesion: Boolean(req.session.token),
        ...datos
    });
}

//BUSCAR HORAS LIBRES: COMPRUEBA LA FECHA Y LOS COMENSALES CON LOS LÍMITES DEL RESTAURANTE.
//PARA MÁS COMENSALES DE LOS PERMITIDOS EN UNA RESERVA NORMAL, OFRECE LA SOLICITUD DE GRUPO.
async function mostrarReservar(req, res, fechaPedida, comensalesPedidos, errorPrevio) {
    //PARÁMETROS DEL RESTAURANTE: COMENSALES, DÍAS DE ANTELACIÓN, OPCIONES DE MENÚ...
    const configuracion = await obtenerConfiguracion(req.ip);
    const hoy = configuracion.today;
    const ultimoDia = sumarDias(hoy, configuracion.max_advance_days);
    const minimo = Number(configuracion.min_party) || 1;
    const maximo = Number(configuracion.max_party);
    const datos = { configuracion, hoy, ultimoDia, error: errorPrevio || null };

    //SIN FECHA: SOLO EL FORMULARIO
    if (!fechaPedida) {
        datos.fecha = '';
        datos.comensales = Number(comensalesPedidos) || 2;
        return pintarReservar(req, res, datos);
    }
    const fecha = String(fechaPedida);
    const comensales = Number(comensalesPedidos);
    datos.fecha = fecha;
    datos.comensales = comensales || 2;

    if (!Number.isInteger(comensales) || comensales < minimo) {
        datos.error = `El número de comensales tiene que ser ${minimo} o más.`;
    } else if (comensales > maximo) {
        //MUCHOS COMENSALES: NO ES UNA RESERVA NORMAL, ES UNA SOLICITUD DE GRUPO
        datos.grupo = true;
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || fecha < hoy || fecha > ultimoDia) {
        datos.error = `Puedes reservar desde hoy hasta el ${fechaLegible(ultimoDia)}.`;
    } else {
        try {
            const resultado = await consultarDisponibilidad(fecha, comensales);
            const horas = resultado.times || [];
            datos.horarios = horas;
            //LAS HORAS SE AGRUPAN EN COMIDA Y CENA
            datos.comidas = horas.filter(hora => hora < '17:00');
            datos.cenas = horas.filter(hora => hora >= '17:00');
            datos.fechaTexto = fechaLegible(fecha);
        } catch (error) {
            if (!error.status || error.status >= 500) {
                throw error;
            }
            //EL SERVIDOR EXPLICA POR QUÉ NO (DÍA CERRADO, FUERA DE PLAZO...)
            datos.error = error.message;
        }
    }
    return pintarReservar(req, res, datos);
}

//MOSTRAR EL FORMULARIO DE RESERVA (CON ?fecha=...&comensales=... YA BUSCA LAS HORAS LIBRES)
router.get('/reservar', async (req, res) => {
    try {
        await mostrarReservar(req, res, req.query.fecha, req.query.comensales);
    } catch (error) {
        console.error('Error al consultar la disponibilidad:', error);
        res.status(error.status || 500).send('No se ha podido consultar la disponibilidad. Inténtalo de nuevo en un momento.');
    }
});

//EL FORMULARIO TAMBIÉN SE PUEDE ENVIAR POR POST
router.post('/reservar', async (req, res) => {
    try {
        await mostrarReservar(req, res, req.body.fecha, req.body.comensales);
    } catch (error) {
        console.error('Error al consultar la disponibilidad:', error);
        res.status(error.status || 500).send('No se ha podido consultar la disponibilidad. Inténtalo de nuevo en un momento.');
    }
});



//////////////////////////////////////////////////////////////////////////////////
//REALIZAR RESERVA
//////////////////////////////////////////////////////////////////////////////////
router.post('/confirmarReserva', async (req, res) => {
    //SIN SESIÓN: SE PIDE ENTRAR Y DESPUÉS SE VUELVE A LAS HORAS DE ESE DÍA
    if (!req.session.token) {
        req.session.volverA = '/reservar?' + new URLSearchParams({
            fecha: req.body.fecha || '',
            comensales: req.body.comensales || ''
        });
        return res.redirect('/iniciarSesion');
    }
    //COMPROBAR SI EL CLIENTE HA ACEPTADO EL CONSENTIMIENTO
    const consentimiento = req.body.consent === 'true';
    //RECOGER LAS OPCIONES DE MENU SELECCIONADAS
    let opcionesMenu = req.body.menu_options || [];
    //SI SOLO SE HA SELECCIONADO UNA OPCION, LA CONVERTIMOS EN ARRAY
    if (!Array.isArray(opcionesMenu)) {
        opcionesMenu = [opcionesMenu];
    }
    //PARA VERIFICAR QUE EL CLIENTE HA ACEPTADO LA CASILLA DEL CONSENTIEMIENTO PARA OBTENER SUS DATOS AL INTRODUCIR SU DIETA Y/O UNA NOTA PARA LA RESERVA
    //RECOGER LA NOTA
    const nota = req.body.note ? req.body.note.trim() : '';

    //COMPROBAR SI EL CLIENTE HA INTRODUCIDO PREFERENCIAS
    const hayPreferencias =
        opcionesMenu.length > 0 ||
        nota !== '';

    //EXIGIR CONSENTIMIENTO SI HA INTRODUCIDO PREFERENCIAS
    if (hayPreferencias && !consentimiento) {
        return res.status(400).send(
            'Debes aceptar el consentimiento para indicar opciones de menú o escribir una nota.'
        );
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
        const resultado = await crearReserva(req.session.token, datos);
        const reserva = resultado.reservation;
        //GENERAR LA IMAGEN QR
        let qrImagen = null;
        if (reserva.qr) {
            try {
                qrImagen = await QRCode.toDataURL(reserva.qr);
            } catch (error) {
                console.error('Error al generar el QR:', error);
            }
        }
        //MOSTRAR LA CONFIRMACION DE LA RESERVA
        pintarReservar(req, res, {
            reserva: reserva,
            qrImagen: qrImagen,
            fecha: datos.date,
            comensales: datos.party,
            fechaTexto: fechaLegible(datos.date)
        });
    } catch (error) {
        if (error.status === 401) {
            return res.status(401).send(
                'Tu sesión ha caducado. Inicia sesión de nuevo.'
            );
        }
        //LA HORA SE HA OCUPADO, YA TIENE UNA RESERVA ESE DÍA...: SE VUELVEN A ENSEÑAR
        //LAS HORAS LIBRES CON EL MOTIVO QUE DA EL SERVIDOR
        if (error.status >= 400 && error.status < 500) {
            try {
                return await mostrarReservar(req, res, datos.date, datos.party,
                    error.message || 'No se ha podido realizar la reserva.');
            } catch (otroError) {
                console.error('Error al volver a consultar la disponibilidad:', otroError);
            }
        }
        return res.status(error.status || 500).send(
            error.message || 'No se ha podido realizar la reserva.'
        );
    }
});

//////////////////////////////////////////////////////////////////////////////////
//VINCULAR UNA RESERVA HECHA PRESENCIALMENTE O POR TELEFONO A LA CUENTA
//////////////////////////////////////////////////////////////////////////////////

router.get('/vincularReserva', (req, res) => {
    // COMPROBAR QUE EL USUARIO HA INICIADO SESION
    if (!req.session.token) {
        return res.redirect('/iniciarSesion');
    }
    // MOSTRAR EL FORMULARIO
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
        await vincularReserva(req.session.token, datos);
        // REDIRIGIR A MIS RESERVAS
        res.redirect('/misReservas?vinculada=1');

    } catch (error) {
        console.error('Error al vincular la reserva:', error);
        const estado = error.status || 500;
        let mensaje = 'Error al vincular la reserva.';
        if (estado === 404) {
            mensaje = 'No se ha encontrado ninguna reserva con ese código y teléfono.';
        }
        if (estado === 429) {
            mensaje = 'Demasiados intentos. Inténtalo de nuevo más tarde.';
        }
        // VOLVER A MOSTRAR EL FORMULARIO CON EL ERROR
        res.status(estado).render('cliente/vincularReserva', {
            error: mensaje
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
        const resultado = await obtenerMisReservas(req.session.token);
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

        //MOSTRAR LA PAGINA DE MIS RESERVAS
        res.render('cliente/misReservas', {
            reservas: reservas,
            configuracion,
            vinculada: req.query.vinculada,
            mensaje,
            tipoMensaje
        });
    } catch (error) {
        res.status(error.status || 500).send(
            error.message || 'No se han podido consultar tus reservas.'
        );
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
        const resultado = await obtenerMisReservas(req.session.token);
        //BUSCAR LA RESERVA QUE QUEREMOS MODIFICAR
        const reserva = (resultado.reservations || []).find(
            reserva => String(reserva.id) === req.params.id
        );
        //COMPROBAR QUE LA RESERVA EXISTE
        if (!reserva) {
            return res.status(404).send('No se ha encontrado la reserva.');
        }
        //OBTENER LA CONFIGURACION DE LA WEB
        const configuracion = await obtenerConfiguracion(req.ip);
        // MOSTRAR EL FORMULARIO CON LOS DATOS ACTUALES
        res.render('cliente/modificarReserva', {
            reserva: reserva,
            configuracion: configuracion
        });
    } catch (error) {
        res.status(error.status || 500).send(
            error.message || 'No se ha podido consultar la reserva.'
        );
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
        await modificarReserva(req.session.token, req.params.id, datos);
        //GUARDAR EL MENSAJE DE EXITO
        req.session.mensaje = 'La reserva se ha modificado correctamente.';
        req.session.tipoMensaje = 'exito';
    } catch (error) {
        //GUARDAR EL MENSAJE DE ERROR
        req.session.mensaje = error.message || 'No se ha podido modificar la reserva.';
        req.session.tipoMensaje = 'error';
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
        await cancelarReserva(req.session.token, id);
        //GUARDAR EL MENSAJE DE EXITO
        req.session.mensaje = 'La reserva se ha cancelado correctamente.';
        req.session.tipoMensaje = 'exito';
    } catch (error) {
        //GUARDAR EL MENSAJE DE ERROR
        req.session.mensaje = error.message || 'No se ha podido cancelar la reserva.';
        req.session.tipoMensaje = 'error';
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
        const resultado = await consultarHorariosGrupo(fecha);
        //CONSULTAR LA CONFIGURACIÓN DEL RESTAURANTE
        const configuracion = await obtenerConfiguracion(req.ip);
        // MOSTRAR LOS HORARIOS DISPONIBLES
        res.render('cliente/solicitarReservaGrupo', {
            fecha,
            comensales: req.body.comensales || '',
            horarios: resultado.times,
            configuracion
        });
    } catch (error) {
        const estado = error.status || 500;
        return res.status(estado).send('No se han podido consultar los horarios de grupo.');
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
        //DESDE «RESERVAR» LLEGAN LA FECHA Y LOS COMENSALES: SE BUSCAN YA LOS HORARIOS
        const fecha = /^\d{4}-\d{2}-\d{2}$/.test(req.query.fecha || '') ? req.query.fecha : '';
        const datos = { fecha, comensales: req.query.comensales || '', configuracion };
        if (fecha) {
            try {
                datos.horarios = (await consultarHorariosGrupo(fecha)).times;
            } catch (error) {
                datos.horarios = [];
            }
        }
        //MOSTRAR EL FORMULARIO DE SOLICITUD DE GRUPO
        res.render('cliente/solicitarReservaGrupo', datos);
    } catch (error) {
        return res.status(500).send('No se ha podido cargar el formulario de reserva de grupo.');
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
            return res.status(400).send('Debes aceptar el consentimiento para enviar la nota.');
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
        await solicitarReservaGrupo(req.session.token, datos);
        //CONSULTAR LA CONFIGURACIÓN DEL RESTAURANTE
        const configuracion = await obtenerConfiguracion(req.ip);
        //MOSTRAR MENSAJE DE CONFIRMACIÓN
        res.render('cliente/solicitarReservaGrupo', {
            configuracion,
            mensaje: '¡Solicitud de reserva de grupo enviada correctamente! El restaurante tendrá que revisarla.'
        });
    } catch (error) {
        const estado = error.status || 500;
        if (estado === 401) {
            return res.status(401).send('Tu sesión ha caducado. Inicia sesión de nuevo.');
        }
        if (estado === 409) {
            return res.status(409).send('No se puede realizar la solicitud para ese horario.');
        }
        if (estado === 422) {
            return res.status(422).send('Los datos de la solicitud no son válidos.');
        }
        return res.status(estado).send('No se ha podido enviar la solicitud de grupo.');
    }
});

//////////////////////////////////////////////////////////////////////////////////
//PAGAR LA SEÑAL DE UNA RESERVA (PAAGAR RESERVAS DE GRUPO)
//////////////////////////////////////////////////////////////////////////////////

router.post('/pagarReserva/:id', async (req, res) => {

    // COMPROBAR QUE EL USUARIO HA INICIADO SESION
    if (!req.session.token) {
        return res.redirect('/iniciarSesion');
    }

    try {

        // INICIAR EL PAGO DE LA RESERVA EN AZURE
        const resultado = await pagarReserva(
            req.session.token,
            req.params.id
        );

        // REDIRIGIR AL CLIENTE A PAYPAL
        res.redirect(resultado.approve_url);

    } catch (error) {

        console.error('Error al iniciar el pago de la reserva:', error);

        const estado = error.status || 500;

        res.status(estado).send(
            'Error al iniciar el pago de la reserva.'
        );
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
    // RECUPERAR EL RESULTADO DEL PAGO
    const pago = req.query.pago;
    // MOSTRAR LA PAGINA CON EL RESULTADO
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
        const resultadoSolicitudes = await obtenerMisSolicitudesGrupo(req.session.token);
        //CONSULTAR LAS RESERVAS DEL CLIENTE EN AZURE
        const resultadoReservas = await obtenerMisReservas(req.session.token);
        //MOSTRAR LAS SOLICITUDES Y LAS RESERVAS
        res.render('cliente/misSolicitudesGrupo', {
            solicitudes: resultadoSolicitudes.requests,
            reservas: resultadoReservas.reservations
        });
    } catch (error) {
        const estado = error.status || 500;
        res.status(estado).send('Error al consultar las solicitudes de grupo.');
    }
});


//////////////////////////////////////////////////////////////////////////////////
// RETIRAR UNA SOLICITUD DE GRUPO
//////////////////////////////////////////////////////////////////////////////////

router.post('/retirarSolicitudGrupo/:id', async (req, res) => {
    // COMPROBAR QUE EL USUARIO HA INICIADO SESION
    if (!req.session.token) {
        return res.redirect('/iniciarSesion');
    }
    try {
        // RETIRAR LA SOLICITUD DE GRUPO
        await retirarSolicitudGrupo(req.session.token, req.params.id);
        // VOLVER A CONSULTAR LAS SOLICITUDES
        res.redirect('/misSolicitudesGrupo');
    } catch (error) {
        const estado = error.status || 500;
        res.status(estado).send('Error al retirar la solicitud de grupo.');
    }
});



//EXPORTAR LAS RUTAS DEL CLIENTE
module.exports = router;