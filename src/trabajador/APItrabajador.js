//IMPORTAMOS ESTA FUNCION iniciarSesion DEFINIDA EN iniciarSesion.js
const iniciarSesion = require('./iniciarSesion');
//IMPORTAMOS ESTA FUNCION cerrarSesion DEFINIDA EN cerrarSesion.js
const cerrarSesion = require('./cerrarSesion');
//IMPORTAMOS ESTA FUNCION consultarMiPerfil DEFINIDA EN consultarMiPerfil.js QUE SIRVE PARA PODER QUE EL TRABAJADOR PUEDA VER SU INFORMACION
const consultarMiPerfil = require('./consultarMiPerfil');
//IMPORTAMOS ESTA FUNCION consultarReservas DEFINIDA EN consultarReservas.js
const consultarReservas = require('./consultarReservas');
//IMPORTAMOS ESTA FUNCION consultarDisponibilidadMesas DEFINIDA EN consultarDisponibilidadMesas.js
const consultarDisponibilidadMesas = require('./consultarDisponibilidadMesas');
//IMPORTAMOS ESTA FUNCION crearReservaPresencial DEFINIDA EN creaarReservaPresencial.js QUE SIRVE PARA CREAR UNA RESERVA PRESENCIALMENTE
const crearReservaPresencial = require('./crearReservaPresencial');
//REUTILIZAMOS LA FUNCION DEFINIDA EN LA CARPETA CLIENTE, SIRVE PARA VER CUAL ES EL NUMERO MAXIMO DE COMENSALES PARA COMENZAR A PAGAR, EL MAXIMO DE COMENSALES TOTAL....
const obtenerConfiguracion = require('../cliente/obtenerConfiguracionWEB');
//IMPORTAMOS ESTA FUNCION consultarTicketReserva DEFINIDA EN consultarTicketReserva.js QUE SIRVE PARA PODER VER EL QR/TICKER DE UNA RESERVA EN CONCRETO
const consultarTicketReserva = require('./consultarTicketReserva');
//IMPORTAMOS ESTA FUNCION registrarLlegadaQR DEFINIDA EN registrarLlegadaQR.js QUE SIRVE PARA PODER LEER LOS QR DE LOS CLIENTES QUE LLEGAN
const registrarLlegadaQR = require('./registrarLlegadaQR');
//IMPORTAMOS ESTA FUNCION QUE SIRVE PARA PODER VER EL ESTADO DE LAS MESAS EN LA SALA ACTUALMENTE
const consultarSala = require('./consultarSala');
//IMPORTAMOS ESTA FUNCION QUE SIRVE PARA QUE EL TRABAJADOR PUEDA VER LAS SOLICITUDES DE GRUPOS GRANDES REALIZADAS POR EL CLIENTE
const consultarSolicitudesGrupo = require('./consultarSolicitudesGrupo');
//IMPORTAMOS ESTA FUNCION QUE SIRVE PARA QUE EL TRABAJADOR PUEDA VER LAS MESAS DISPONIBLES PARA LAS SOLICITUDES DE GRUPOS GRANDES
const consultarMesasDisponiblesGrupo = require('./consultarMesasDisponiblesGrupo');
//IMPORTAMOS ESTA FUNCION QUE SIRVE PARA QUE EL TRABAJADOR PUEDA ACEPTAR LAS SOLICITUDES DE GRUPOS GRANDES
const aceptarSolicitudGrupo = require('./aceptarSolicitudGrupo');
//IMPORTAMOS ESTA FUNCION QUE SIRVE PARA QUE EL TRABAJADOR PUEDA RECHAZAR LAS SOLICITUDES DE GRUPOS GRANDES
const rechazarSolicitudGrupo = require('./rechazarSolicitudGrupo');
//IMPORTAMOS ESTA FUNCION QUE SIRVE PARA QUE EL TRABAJADOR PUEDA REGISTRAR RESERVAS MANUALMENTE
const registrarLlegadaManual = require('./registrarLlegadaManual');
//IMPORTAMOS ESTA FUNCION QUE SIRVE PARA QUE EL TRABAJADOR PUEDA DAR POR FINALIZADA UNA RESERVA Y ASI LIBERAR UNA MESA
const finalizarReserva = require('./finalizarReserva');
//IMPORTAMOS ESTA FUNCION QUE SIRVE PARA QUE EL TRABAJADOR PUEDA AÑADIR PERSONAS A UNA RESERVA QUE YA ESTA EN CURSO
const anadirComensalesReserva = require('./anadirComensalesReserva');
//IMPORTAMOS ESTA FUNCION QUE SIRVE PARA QUE EL TRABAJADOR PUEDA CANCELAR CUALQUIER RESERVA(Y DEVOLVER EL DINERO SI HACE FALTA)
const cancelarReserva = require('./cancelarReserva');
//IMPORTAMOS ESTA FUNCION QUE SIRVE PARA QUE EL TRABAJADOR PUEDA VER QUE MESAS LIBRES HAY ACTUALMENTE PARA ASIGNAR UNA MESA A CLIENTES QUE LLEGAN SIN RESERVA
const consultarMesasLibresAhora = require('./consultarMesasLibresAhora');
const sentarClientesSinReserva = require('./sentarClientesSinReserva');
//IMPORTAMOS ESTA FUNCION QUE SIRVE PARA QUE EL TRABAJADOR PUEDA CAMBIAR LA MESA(O MESAS) A UNA RESERVA
const consultarMesasLibresReserva = require('./consultarMesasLibresReserva');
const moverReservaMesa = require('./moverReservaMesa');
//IMPORTAMOS ESTA FUNCION QUE SIRVE PARA QUE EL TRABAJADOR PUEDA UNIR UNA MESA(O MESAS) A UNA RESERVA
const unirMesasReserva = require('./unirMesasReserva');
//IMPORTAMOS ESTA FUNCION QUE SIRVE PARA QUE EL TRABAJADOR PUEDA QUITAR UNA LA MESA A UNA RESERVA
const separarMesaReserva = require('./separarMesaReserva');
//IMPORTAMOS ESTA FUNCION QUE SIRVE PARA QUE EL TRABAJADOR PUEDA OBTENER UN EXCEL DEL RESUMEN DE RESERVAS EN UNA FECHA DETERMINADA
const exportarExcelAgenda = require('./exportarExcelAgenda');
//IMPORTAMOS ESTA FUNCION QUE SIRVE PARA QUE EL TRABAJADOR PUEDA CONSULTAR QUE MESAS ESTAN BLOQUEADAS
const consultarBloqueos = require('./consultarBloqueos');
//IMPORTAMOS ESTA FUNCION QUE SIRVE PARA QUE EL TRABAJADOR PUEDA BLOQUEAR MESAS DEL RESTAURANTE
const crearBloqueo = require('./crearBloqueo');
//IMPORTAMOS ESTA FUNCION QUE SIRVE PARA QUE EL TRABAJADOR PUEDA ELIMINAR BLOQUEOS A UNA MESA BLOQUEADA
const eliminarBloqueo = require('./eliminarBloqueo');
//IMPORTAMOS ESTA FUNCION QUE SIRVE PARA QUE EL TRABAJADOR PUEDA CERRAR EL LOCAL
const cerrarLocal = require('./cerrarLocal');



const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
//PARA EMPEZAR UNA SESIÓN NUEVA AL INICIAR SESIÓN
const renovarSesion = require('../renovarSesion');

//////////////////////////////////////////////////////////////////////////////////
//ABRIR PAGINA PRINCIPAL DEL TRABAJADOR
//////////////////////////////////////////////////////////////////////////////////
router.get('/', (req, res) => {
    //COMPROBAR SI HA INICIADO SESION
    if (req.session.panelToken) {
        //SI ES ADMINISTRADOR, IR A SU PANEL
        if (req.session.panelUser?.role === 'admin') {
            return res.redirect('/admin');
        }
        //SI ES TRABAJADOR, SU PAGINA PRINCIPAL ES LA AGENDA DEL DIA
        return mostrarAgenda(req, res);
    }
    //SI NO HA INICIADO SESION, MOSTRAR LA PAGINA PRINCIPAL
    res.render('trabajador/index');
});

//////////////////////////////////////////////////////////////////////////////////
//COMPROBAR SI EL TRABAJADOR HA INICIADO SESION AUNQUE YA HAYA INICIADO SESION, SIEMPRE COMPROBAREMOS QUE TENGA UN TOKEN PAR AAUMENTAR LA SEGURIDAD
//////////////////////////////////////////////////////////////////////////////////
function comprobarSesion(req, res, next) {
    //COMPROBAR SI EXISTE UN TOKEN DEL PANEL
    if (!req.session.panelToken) {
        return res.redirect('/trabajador/iniciarSesion');
    }
    //SI EXISTE, CONTINUAR CON LA RUTA
    next();
}

//////////////////////////////////////////////////////////////////////////////////
//INICIAR SESION
//////////////////////////////////////////////////////////////////////////////////
router.get('/iniciarSesion', (req, res) => {
    // SI YA HA INICIADO SESION, VOLVER A LA PAGINA PRINCIPAL
    if (req.session.panelToken) {
        return res.redirect('/trabajador');
    }
    res.render('trabajador/iniciarSesion', {
        error: null,
        email: ''
    });
});

router.post('/iniciarSesion', async (req, res) => {
    // RECOGER LAS CREDENCIALES DEL FORMULARIO
    const datos = {
        email: req.body.email,
        password: req.body.password
    };
    try {
        //INICIAR SESION MEDIANTE LA API
        const resultado = await iniciarSesion(datos);
        //SESIÓN NUEVA (CONSERVANDO LA DEL CLIENTE SI LA HABÍA)
        await renovarSesion(req);
        //GUARDAR EL TOKEN Y LOS DATOS DEL USUARIO EN LA SESION
        req.session.panelToken = resultado.session.token;
        req.session.panelUser = resultado.user;
        //VOLVER A LA PAGINA PRINCIPAL DEL TRABAJADOR
        if (resultado.user.role === 'admin') {
            res.redirect('/admin');
        } else {
            res.redirect('/trabajador');
        }
    } catch (error) {
        // MOSTRAR EL ERROR EN EL FORMULARIO
        let mensaje = error.message;
        if (error.status === 401) {
            mensaje = 'El correo electrónico o la contraseña son incorrectos.';
        } else if (error.status === 429) {
            mensaje = 'Demasiados intentos. Espera 15 minutos antes de volver a intentarlo.';
        }
        res.status(error.status || 500).render('trabajador/iniciarSesion', {
            error: mensaje,
            email: datos.email
        });
    }
});


//////////////////////////////////////////////////////////////////////////////////
//CERRAR SESION
//////////////////////////////////////////////////////////////////////////////////
//EN TODOS LOS POST, GET,.... MENOS INICIAR SESION E INDEX, TIENEN SIEMPRE EL ARGUMENTO comprobarSesion PARA DAR MAS SEGURIDAD A LA WEB DEL TRABAJADOR
router.post('/cerrarSesion', comprobarSesion, async (req, res) => {
    //RECUPERAR EL TOKEN DEL PANEL
    const token = req.session.panelToken;
    try {
        //CERRAR LA SESION EN LA API
        await cerrarSesion(token,req.ip);
    } catch (error) {
        //MOSTRAR EL ERROR EN CONSOLA SI NO SE HA PODIDO CERRAR EN LA API
        console.error('Error al cerrar sesión en la API:', error.message);
    //AUNQUE LA API NO RESPONDA, SE CIERRA LA SESION LOCALMENTE
    } finally {
        //DESTRUIR LA SESION LOCAL
        req.session.destroy((error) => {
            if (error) {
                return res.status(500).send('Error al cerrar la sesión');
            }
            //ELIMINAR LA COOKIE DE SESION
            res.clearCookie('mesalista.sid');
            //VOLVER A LA PAGINA DE INICIO DEL TRABAJADOR
            res.redirect('/trabajador');
        });
    }
});

//////////////////////////////////////////////////////////////////////////////////
//CONSULTAR MI PERFIL
//////////////////////////////////////////////////////////////////////////////////
router.get('/miPerfil', comprobarSesion, async (req, res) => {
    try {
        //CONSULTAR LOS DATOS DEL USUARIO MEDIANTE LA API
        const resultado = await consultarMiPerfil(req.session.panelToken,req.ip);
        //MOSTRAR LOS DATOS DEL USUARIO
        res.render('trabajador/miPerfil', {
            usuario: resultado.user,
            error: null
        });
    } catch (error) {
        //SI EL TOKEN HA CADUCADO, CERRAR LA SESION LOCAL
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        //MOSTRAR EL ERROR
        res.status(error.status || 500).render('trabajador/miPerfil', {
            usuario: null,
            error: error.message || 'No se ha podido consultar el perfil.'
        });
    }
});


//////////////////////////////////////////////////////////////////////////////////
//CONSULTAR LAS RESERVAS
//////////////////////////////////////////////////////////////////////////////////
router.get('/reservas', comprobarSesion, (req, res) => mostrarAgenda(req, res));

//LA AGENDA ES TAMBIEN LA PAGINA PRINCIPAL DEL TRABAJADOR (/trabajador)
async function mostrarAgenda(req, res) {
    // RECUPERAR LOS PARAMETROS DE BUSQUEDA
    let fecha = req.query.date || '';
    const busqueda = req.query.q || '';

    try {
        //RECUPERAR EL TOKEN DEL PANEL
        const token = req.session.panelToken;
        //SIN FECHA, LA AGENDA ES LA DE HOY (LA FECHA DE HOY LA DA LA API)
        const configuracion = await obtenerConfiguracion(req.ip);
        fecha = fecha || configuracion.today || '';
        //CONSULTAR LAS RESERVAS MEDIANTE LA API
        const resultado = await consultarReservas(token, fecha, busqueda, req.ip);
        //MOSTRAR LAS RESERVAS
        res.render('trabajador/consultarReservas', {
            reservas: resultado.reservations,
            fecha: fecha,
            busqueda: busqueda,
            configuracion,
            error: null
        });
    } catch (error) {
        //SI EL TOKEN HA CADUCADO, CERRAR LA SESION LOCAL
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        //MOSTRAR LA PAGINA CON EL ERROR
        res.status(error.status || 500).render('trabajador/consultarReservas', {
            reservas: [],
            fecha: fecha,
            busqueda: busqueda,
            configuracion: { menu_options: [] },
            error: error.message
        });
    }
}


//////////////////////////////////////////////////////////////////////////////////
//CONSULTAR EL TICKET DE UNA RESERVA
//////////////////////////////////////////////////////////////////////////////////
router.get('/reservas/:id/ticket', comprobarSesion, async (req, res) => {
    //RECUPERAR EL IDENTIFICADOR DE LA RESERVA
    const idReserva = req.params.id;
    try {
        //CONSULTAR EL TICKET MEDIANTE LA API
        const resultado = await consultarTicketReserva(req.session.panelToken, idReserva, req.ip);
        //RECUPERAR EL TICKET DE LA RESPUESTA
        const ticket = resultado.ticket || resultado;
        //GENERAR LA IMAGEN QR
        const qrImagen = await QRCode.toDataURL(ticket.qr);
        //MOSTRAR EL TICKET
        res.render('trabajador/verTicketReserva', {
            ticket,
            qrImagen,
            idReserva,
            error: null
        });
    } catch (error) {
        //SI EL TOKEN HA CADUCADO, CERRAR LA SESIÓN LOCAL
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        //MOSTRAR EL ERROR
        res.status(error.status || 500).render('trabajador/verTicketReserva', {
            ticket: null,
            qrImagen: null,
            idReserva,
            error: error.message
        });
    }
});


//////////////////////////////////////////////////////////////////////////////////
//CREAR RESERVA PRESENCIAL
//////////////////////////////////////////////////////////////////////////////////
//MOSTRAR EL FORMULARIO PARA CONSULTAR LA DISPONIBILIDAD ANTES DE CREAR UNA RESERVA PRESENCIAL
router.get('/crearReservaPresencial', comprobarSesion, async (req, res) => {
    try {
        // CONSULTAR LA CONFIGURACION DEL RESTAURANTE
        const configuracion = await obtenerConfiguracion(req.ip);
        // MOSTRAR EL FORMULARIO
        res.render('trabajador/crearReservaPresencial', {
            configuracion,
            fecha: configuracion.today,
            comensales: configuracion.min_party,
            horarios: [],
            error: null
        });
    } catch (error) {
        res.render('trabajador/crearReservaPresencial', {
            configuracion: null,
            fecha: '',
            comensales: '',
            horarios: [],
            error: 'No se ha podido cargar la configuración del restaurante.'
        });
    }
});

//CONSULTAR LAS HORAS DISPONIBLES PARA UNA RESERVA PRESENCIAL
router.get('/consultarDisponibilidadMesas', comprobarSesion, async (req, res) => {
    // RECUPERAR LA FECHA Y EL NUMERO DE COMENSALES
    const fecha = req.query.date;
    const comensales = req.query.party;
    try {
        //CONSULTAR LA CONFIGURACION DEL RESTAURANTE
        const configuracion = await obtenerConfiguracion(req.ip);
        //COMPROBAR QUE SE HAN INTRODUCIDO LOS DATOS
        if (!fecha || !comensales) {
            return res.render('trabajador/crearReservaPresencial', {
                configuracion,
                fecha: fecha || configuracion.today,
                comensales: comensales || configuracion.min_party,
                horarios: [],
                error: 'Debes seleccionar una fecha y el número de comensales.'
            });
        }
        //CONSULTAR LA DISPONIBILIDAD EN LA API
        const resultado = await consultarDisponibilidadMesas(req.session.panelToken, fecha, comensales, req.ip);
        //MOSTRAR LOS HORARIOS DISPONIBLES
        res.render('trabajador/crearReservaPresencial', {
            configuracion,
            fecha,
            comensales,
            horarios: resultado.times,
            error: null
        });
    } catch (error) {
        // SI EL TOKEN HA CADUCADO, CERRAR LA SESION LOCAL
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        // MOSTRAR EL FORMULARIO CON EL ERROR
        let configuracion = null;
        try {
            configuracion = await obtenerConfiguracion(req.ip);
        } catch (errorConfiguracion) {
            console.error('Error al recuperar la configuración:', errorConfiguracion);
        }
        res.render('trabajador/crearReservaPresencial', {
            configuracion,
            fecha,
            comensales,
            horarios: [],
            error: error.message || 'No se ha podido consultar la disponibilidad.'
        });
    }
});


//RELLENAMOS EL FORMULARIO PARA CREAR LA RESERVA PRESENCIAL
router.post('/crearReservaPresencial', comprobarSesion, async (req, res) => {
    //RECUPERAR LOS DATOS DEL FORMULARIO
    const consentimiento = req.body.consent === 'true';
    const datos = {
        name: (req.body.name || '').trim(),
        phone: (req.body.phone || '').trim(),
        date: req.body.date,
        time: req.body.time,
        party: Number(req.body.party),
        consent: consentimiento
    };
    //LAS OPCIONES Y LA NOTA SOLO SE ENVIAN CON CONSENTIMIENTO
    if (consentimiento) {
        const opciones = req.body.menu_options;
        datos.menu_options = opciones
            ? (Array.isArray(opciones) ? opciones : [opciones]).map(Number)
            : [];

        datos.note = req.body.note ? req.body.note.trim() : '';
    }
    try {
        //ENVIAR LOS DATOS A LA API PARA CREAR LA RESERVA
        const resultado = await crearReservaPresencial(req.session.panelToken, datos, req.ip);
        //GENERAR LA IMAGEN QR A PARTIR DEL CONTENIDO DEVUELTO POR LA API
        const qrImagen = await QRCode.toDataURL(resultado.ticket.qr);

        //MOSTRAR LA RESERVA Y SU TICKET
        res.render('trabajador/resultadoReservaPresencial', {
            reserva: resultado.reservation,
            ticket: resultado.ticket,
            qrImagen
        });

    } catch (error) {
        //SI EL TOKEN HA CADUCADO, CERRAR LA SESION LOCAL
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        //RECUPERAR LA CONFIGURACION PARA VOLVER A MOSTRAR EL FORMULARIO
        let configuracion = null;
        try {
            configuracion = await obtenerConfiguracion(req.ip);
        } catch (errorConfiguracion) {
            console.error('Error al recuperar la configuración:', errorConfiguracion);
        }
        //MOSTRAR EL ERROR SIN PERDER LOS DATOS INTRODUCIDOS
        res.render('trabajador/crearReservaPresencial', {
            configuracion,
            fecha: datos.date,
            comensales: datos.party,
            horarios: [datos.time],
            datos,
            error: error.message || 'No se ha podido crear la reserva presencial.'
        });
    }
});

//////////////////////////////////////////////////////////////////////////////////
//REGISTRAR LLEGADA DE UNA RESERVA LEYENDO QR
//////////////////////////////////////////////////////////////////////////////////
router.get('/registrarLlegadaQR', comprobarSesion, (req, res) => {
    //MOSTRAR LA PAGINA DEL ESCANER
    res.render('trabajador/registrarLlegadaQR', {
        error: null
    });
});

//PRIMERO LEEMOS EL QR, QUE NOS LLEVARA A UNA PAGINA Q PERMITA AL TRABAJADOR REGISTRAR LA LLEGADA O REGISTRAR LA LLEGADA TEMPRANA
router.post('/registrarLlegadaQR', comprobarSesion, async (req, res) => {
    const qr = req.body.qr;
    if (!qr) {
        return res.status(400).render('trabajador/registrarLlegadaQR', {
            error: 'No se ha recibido ningún código QR.'
        });
    }
    //MOSTRAR LA CONFIRMACION ANTES DE REGISTRAR LA LLEGADA
    res.render('trabajador/confirmarLlegadaQR', {
        qr,
        error: null
    });
});


//UNA VEZ YA HEMOS LEIDO EL QR, CON ESTE POST REGISTRAMOS LA LLEGADA/LLEGA TEMPRANA
router.post('/registrarLlegadaQR/confirmar', comprobarSesion, async (req, res) => {
    //RECUPERAR EL QR Y EL TIPO DE LLEGADA
    const qr = req.body.qr;
    const early = req.body.early === 'true';
    try {
        //REGISTRAR LA LLEGADA MEDIANTE LA API
        const resultado = await registrarLlegadaQR(req.session.panelToken, qr, early, req.ip);
        //MOSTRAR LOS DATOS DE LA RESERVA ACTUALIZADA
        res.render('trabajador/resultadoLlegadaManual', {
            reserva: resultado.reservation,
            error: null
        });
    } catch (error) {
        //SI EL TOKEN HA CADUCADO, CERRAR LA SESION LOCAL
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        //MOSTRAR EL ERROR EN LA PAGINA DE CONFIRMACION
        res.status(error.status || 500).render('trabajador/confirmarLlegadaQR', {
            qr,
            error: error.message || 'No se ha podido registrar la llegada.'
        });
    }
});

//////////////////////////////////////////////////////////////////////////////////
//CONSULTAR EL ESTADO ACTUAL DE LA SALA
////////////////////////////////////////////////////////////////////////////////// 
router.get('/consultarSala', comprobarSesion, async (req, res) => {
    try {
        // CONSULTAR LOS DATOS DE LA SALA MEDIANTE LA API
        const resultado = await consultarSala(req.session.panelToken,req.ip);
        //MOSTRAR LA INFORMACION DE LA SALA
        res.render('trabajador/consultarSala', {
            sala: resultado,
            error: null
        });
    } catch (error) {
        //SI EL TOKEN HA CADUCADO, CERRAR LA SESION LOCAL
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        //MOSTRAR EL ERROR
        res.status(error.status || 500).render('trabajador/consultarSala', {
            sala: null,
            error: error.message || 'No se ha podido consultar la sala.'
        });
    }
});

//////////////////////////////////////////////////////////////////////////////////
//CONSULTAR SOLICITUDES DE RESERVAS DE GRUPO
//////////////////////////////////////////////////////////////////////////////////
router.get('/solicitudesGrupo', comprobarSesion, async (req, res) => {
    //RECUPERAR LOS MENSAJES DE LA SESION
    const mensaje = req.session.mensajeSolicitudesGrupo;
    const tipoMensaje = req.session.tipoMensajeSolicitudesGrupo;
    //ELIMINAR LOS MENSAJES PARA QUE NO SE REPITAN
    delete req.session.mensajeSolicitudesGrupo;
    delete req.session.tipoMensajeSolicitudesGrupo;
    try {
        // CONSULTAR LAS SOLICITUDES MEDIANTE LA API
        const resultado = await consultarSolicitudesGrupo(req.session.panelToken);
        //MOSTRAR LAS SOLICITUDES
        res.render('trabajador/consultarSolicitudesGrupo', {
            solicitudes: resultado.requests,
            error: null,
            mensaje,
            tipoMensaje
        });
    } catch (error) {
        //SI EL TOKEN HA CADUCADO, CERRAR LA SESION LOCAL
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        //MOSTRAR EL ERROR
        res.status(error.status || 500).render(
            'trabajador/consultarSolicitudesGrupo',
            {
                solicitudes: [],
                error: error.message || 'No se han podido consultar las solicitudes.',
                mensaje,
                tipoMensaje
            }
        );
    }
});


//////////////////////////////////////////////////////////////////////////////////
//CONSULTAR MESAS DISPONIBLES PARA UNA SOLICITUD DE GRUPO
//////////////////////////////////////////////////////////////////////////////////
router.get('/solicitudesGrupo/:id/mesas', comprobarSesion, async (req, res) => {
    const idSolicitud = req.params.id;
    try {
        //CONSULTAR LAS MESAS DISPONIBLES PARA LA SOLICITUD
        const resultado = await consultarMesasDisponiblesGrupo(
            req.session.panelToken,
            idSolicitud
        );
        //CONSULTAR LA DISTRIBUCION FISICA DE LA SALA
        const resultadoSala = await consultarSala(req.session.panelToken,req.ip);
        //COMBINAR LA INFORMACION DE LAS DOS CONSULTAS
        const mesas = resultadoSala.tables.map(mesaSala => {
            const disponibilidad = resultado.tables.find(
                mesa => mesa.id === mesaSala.id
            );
            return {
                //EL ...mesaSala quiere decir, añade todos los atributos de mesaSala
                ...mesaSala,
                ...(disponibilidad || {}),
                free: disponibilidad?.free === true
            };
        });
        res.render('trabajador/consultarMesasDisponiblesGrupo', {
            solicitudId: idSolicitud,
            mesas: mesas,
            error: null
        });
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        res.status(error.status || 500).render(
            'trabajador/consultarMesasDisponiblesGrupo',
            {
                solicitudId: idSolicitud,
                mesas: [],
                error: error.message || 'No se han podido consultar las mesas.'
            }
        );
    }
});


//////////////////////////////////////////////////////////////////////////////////
//ACEPTAR UNA SOLICITUD DE RESERVA DE GRUPO
//////////////////////////////////////////////////////////////////////////////////
router.post('/solicitudesGrupo/:id/aceptar', comprobarSesion, async (req, res) => {
    //RECUPERAR EL IDENTIFICADOR DE LA SOLICITUD
    const idSolicitud = req.params.id;
    //RECUPERAR LAS MESAS SELECCIONADAS
    let table_ids = req.body.table_ids;
    //COMPROBAR QUE SE HA SELECCIONADO ALGUNA MESA
    if (!table_ids) {
        return res.status(400).send('Debes seleccionar al menos una mesa.');
    }
    //NORMALIZAR LA SELECCION A UN ARRAY
    if (!Array.isArray(table_ids)) {
        table_ids = [table_ids];
    }
    //CONVERTIR LOS IDENTIFICADORES A NUMEROS
    table_ids = table_ids.map(id => Number(id));
    //RECUPERAR LA RESPUESTA DEL TRABAJADOR
    const reply = req.body.reply;
    try {
        //ACEPTAR LA SOLICITUD MEDIANTE LA API
        const resultado = await aceptarSolicitudGrupo(
            req.session.panelToken,
            idSolicitud,
            table_ids,
            reply
        );
        //MOSTRAR EL RESULTADO DE LA ACEPTACION
        res.render('trabajador/resultadoAceptarSolicitudGrupo', {
            reserva: resultado.reservation,
            solicitudes: resultado.requests,
            error: null
        });
    } catch (error) {
        //SI EL TOKEN HA CADUCADO, CERRAR LA SESION LOCAL
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        //MOSTRAR EL ERROR
        res.status(error.status || 500).send(
            error.message || 'No se ha podido aceptar la solicitud.'
        );
    }
});


//////////////////////////////////////////////////////////////////////////////////
//RECHAZAR UNA SOLICITUD DE RESERVA DE GRUPO
//////////////////////////////////////////////////////////////////////////////////
router.post('/solicitudesGrupo/:id/rechazar', comprobarSesion, async (req, res) => {
    const idSolicitud = req.params.id;
    const reply = req.body.reply;
    //COMPROBAR QUE SE HA INDICADO UN MOTIVO
    if (!reply || !reply.trim()) {
        req.session.mensajeSolicitudesGrupo = 'Debes indicar el motivo del rechazo.';
        req.session.tipoMensajeSolicitudesGrupo = 'error';
        return res.redirect('/trabajador/solicitudesGrupo');
    }
    try {
        //RECHAZAR LA SOLICITUD MEDIANTE LA API
        await rechazarSolicitudGrupo(req.session.panelToken, idSolicitud, reply.trim());
        // GUARDAR EL MENSAJE DE EXITO
        req.session.mensajeSolicitudesGrupo = 'La solicitud de grupo se ha rechazado correctamente.';
        req.session.tipoMensajeSolicitudesGrupo = 'exito';
    } catch (error) {
        //SI EL TOKEN HA CADUCADO, CERRAR LA SESION LOCAL
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        //GUARDAR EL MENSAJE DE ERROR
        req.session.mensajeSolicitudesGrupo = error.message || 'No se ha podido rechazar la solicitud.';
        req.session.tipoMensajeSolicitudesGrupo = 'error';
    }
    //VOLVER A CONSULTAR LAS SOLICITUDES
    res.redirect('/trabajador/solicitudesGrupo');
});


//////////////////////////////////////////////////////////////////////////////////
//REGISTRAR LLEGADA DE RESERVA MANUALMENTE
//////////////////////////////////////////////////////////////////////////////////
//NO HAY PÁGINA PROPIA: LA LLEGADA MANUAL SE REGISTRA DESDE LA LISTA DE RESERVAS
router.get('/registrarLlegadaManual', comprobarSesion, (req, res) => {
    res.redirect('/trabajador/reservas');
});

router.post('/reservas/:id/registrarLlegada', comprobarSesion, async (req, res) => { 
    const idReserva = req.params.id;
    try {
        const early = req.body.early === 'true';
        const resultado = await registrarLlegadaManual(
            req.session.panelToken,
            idReserva,
            early
        );
        res.render('trabajador/resultadoLlegadaManual', {
            reserva: resultado.reservation,
            error: null
        });
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        res.status(error.status || 500).send(
            error.message || 'No se ha podido registrar la llegada.'
        );
    }
});

//////////////////////////////////////////////////////////////////////////////////
//FINALIZAR UNA RESERVA QUE LOS COMENSALES SE HAYAN IDO PARA ASI LIBERAR UNA MESA
//////////////////////////////////////////////////////////////////////////////////
router.post('/reservas/:id/finalizar', comprobarSesion, async (req, res) => {
    const idReserva = req.params.id;
    try {
        const resultado = await finalizarReserva(
            req.session.panelToken,
            idReserva
        );
        res.render('trabajador/resultadoFinalizarReserva', {
            reserva: resultado.reservation,
            error: null
        });
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        res.status(error.status || 500).send(
            error.message || 'No se ha podido finalizar la reserva.'
        );
    }
});


//////////////////////////////////////////////////////////////////////////////////
//AÑADIR PERSONAS A RESERVA EN CURSO
//////////////////////////////////////////////////////////////////////////////////
router.post('/reservas/:id/anadirComensales', comprobarSesion, async (req, res) => {
    const idReserva = req.params.id;
    const party = Number(req.body.party);
    // Comprobar que el número de comensales sea válido
    if (!Number.isInteger(party) || party <= 0) {
        return res.status(400).send(
            'Debes introducir un número válido de comensales.'
        );
    }
    try {
        const resultado = await anadirComensalesReserva(
            req.session.panelToken,
            idReserva,
            party
        );
        res.render('trabajador/resultadoAnadirComensalesReserva', {
            reserva: resultado.reservation,
            error: null
        });
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        res.status(error.status || 500).send(
            error.message || 'No se ha podido modificar el número de comensales.'
        );
    }
});


//////////////////////////////////////////////////////////////////////////////////
//MODIFICAR MESAS A UNA RESERVA, OJO ESTO PERMITE RECOGER LAS 3 FUNCIONALIDADES QUE HAY ABAJO:
//CAMBIAR MESA PRINCIPAL (O MESAS) A UNA RESERVA, UNIR UNA MESA (O MESAS) A UNA RESERVA, SEPARAR UNA MESA A UNA RESERVA
//////////////////////////////////////////////////////////////////////////////////
router.get('/reservas/:id/modificarMesas', comprobarSesion, async (req, res) => {
    try {
        const idReserva = Number(req.params.id);
        const fecha = req.query.date;
        if (!Number.isInteger(idReserva) || idReserva < 1) {
            return res.status(400).send('Identificador de reserva no válido');
        }
        if (!fecha) {
            return res.status(400).send('Fecha de reserva no indicada');
        }
        const [resultado, sala, resultadoMesas] = await Promise.all([
            consultarReservas(req.session.panelToken, fecha, '', req.ip),
            consultarSala(req.session.panelToken,req.ip),
            consultarMesasLibresReserva(req.session.panelToken, idReserva)
        ]);
        const reserva = resultado.reservations.find(
            reserva => reserva.id === idReserva
        );
        if (!reserva) {
            return res.status(404).send('Reserva no encontrada');
        }
        res.render('trabajador/modificarMesasReserva', {
            reserva,
            sala,
            mesasDisponibles: resultadoMesas.tables,
            pestaña: req.query.pestana || 'mover',
            mensaje: req.query.mensaje || null,
            error: req.query.error || null
        });
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }

        res.status(error.status || 500).send(error.message);
    }
});

//////////////////////////////////////////////////////////////////////////////////
//CAMBIAR MESA PRINCIPAL (O MESAS) A UNA RESERVA
//////////////////////////////////////////////////////////////////////////////////
router.post('/reservas/:id/mover', comprobarSesion, async (req, res) => {
    try {
        const idReserva = Number(req.params.id);
        const idMesa = Number(req.body.table_id);
        const fecha = req.body.date;
        if (
            !Number.isInteger(idReserva) || idReserva < 1 ||
            !Number.isInteger(idMesa) || idMesa < 1 ||
            !fecha
        ) {
            return res.status(400).send('Datos de la reserva no válidos');
        }
        await moverReservaMesa(
            req.session.panelToken,
            idReserva,
            idMesa
        );
        res.redirect(
            `/trabajador/reservas/${idReserva}/modificarMesas?date=${encodeURIComponent(fecha)}&mensaje=${encodeURIComponent('Mesa principal modificada correctamente')}`
        );
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        const fecha = req.body.date;
        if (fecha) {
            return res.redirect(
                `/trabajador/reservas/${req.params.id}/modificarMesas?date=${encodeURIComponent(fecha)}&error=${encodeURIComponent(error.message)}`
            );
        }
        res.status(error.status || 500).send(error.message);
    }
});

//////////////////////////////////////////////////////////////////////////////////
//UNIR UNA MESA (O MESAS) A UNA RESERVA
//////////////////////////////////////////////////////////////////////////////////
router.post('/reservas/:id/unirMesas', comprobarSesion, async (req, res) => {
    try {
        const idReserva = Number(req.params.id);
        const fecha = req.body.date;
        let idsMesas = req.body.table_ids || [];
        if (!Array.isArray(idsMesas)) {
            idsMesas = [idsMesas];
        }
        idsMesas = idsMesas.map(Number);
        if (
            !Number.isInteger(idReserva) || idReserva < 1 ||
            !fecha ||
            idsMesas.length === 0 ||
            idsMesas.some(id => !Number.isInteger(id) || id < 1) ||
            new Set(idsMesas).size !== idsMesas.length
        ) {
            return res.status(400).send('Datos de las mesas no válidos');
        }
        await unirMesasReserva(
            req.session.panelToken,
            idReserva,
            idsMesas
        );
        res.redirect(
            `/trabajador/reservas/${idReserva}/modificarMesas?date=${encodeURIComponent(fecha)}&mensaje=${encodeURIComponent('Mesas unidas correctamente')}`
        );
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        const fecha = req.body.date;
        if (fecha) {
            return res.redirect(
                `/trabajador/reservas/${req.params.id}/modificarMesas?date=${encodeURIComponent(fecha)}&error=${encodeURIComponent(error.message)}`
            );
        }
        res.status(error.status || 500).send(error.message);
    }
});

//////////////////////////////////////////////////////////////////////////////////
//SEPARAR UNA MESA A UNA RESERVA
//////////////////////////////////////////////////////////////////////////////////
router.post('/reservas/:id/separarMesa', comprobarSesion, async (req, res) => {
    try {
        const idReserva = Number(req.params.id);
        const idMesa = Number(req.body.table_id);
        const fecha = req.body.date;
        if (
            !Number.isInteger(idReserva) || idReserva < 1 ||
            !Number.isInteger(idMesa) || idMesa < 1 ||
            !fecha
        ) {
            return res.status(400).send('Datos de la reserva o mesa no válidos');
        }
        await separarMesaReserva(
            req.session.panelToken,
            idReserva,
            idMesa
        );
        res.redirect(
            `/trabajador/reservas/${idReserva}/modificarMesas?date=${encodeURIComponent(fecha)}&mensaje=${encodeURIComponent('Mesa separada correctamente')}`
        );
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        const fecha = req.body.date;
        if (fecha) {
            return res.redirect(
                `/trabajador/reservas/${req.params.id}/modificarMesas?date=${encodeURIComponent(fecha)}&error=${encodeURIComponent(error.message)}`
            );
        }
        res.status(error.status || 500).send(error.message);
    }
});


//////////////////////////////////////////////////////////////////////////////////
//CANCELAR RESERVAS(Y DEVOLVER EL DINERO SI HACE FALTA)
//////////////////////////////////////////////////////////////////////////////////
router.post('/reservas/:id/cancelar', comprobarSesion, async (req, res) => {
    try {
        const idReserva = req.params.id;
        const refund = req.body.refund !== 'false';
        const resultado = await cancelarReserva(
            req.session.panelToken,
            idReserva,
            //REFUND ES PARA DEVOLVER EL DINERO
            refund
        );
        res.render('trabajador/resultadoCancelarReserva', {
            reserva: resultado.reservation || resultado,
            error: null
        });
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        res.status(error.status || 500).send(error.message);
    }
});


//////////////////////////////////////////////////////////////////////////////////
//CANCELAR RESERVAS(Y DEVOLVER EL DINERO SI HACE FALTA)
//////////////////////////////////////////////////////////////////////////////////
//Mostrar el formulario para sentar clientes sin reserva
router.get('/sentarClientes', comprobarSesion, (req, res) => {
    res.render('trabajador/consultarMesasLibresAhora', {
        mesas: null,
        sala: null,
        comensales: null,
        error: null
    });
});


//////////////////////////////////////////////////////////////////////////////////
//ASIGNAR MESA LIBRE A CLIENTES SIN RESERVA
//////////////////////////////////////////////////////////////////////////////////
router.get('/consultarMesasLibresAhora', comprobarSesion, async (req, res) => {
    try {
        const comensales = Number(req.query.comensales);
        if (!Number.isInteger(comensales) || comensales < 1) {
            return res.render('trabajador/consultarMesasLibresAhora', {
                mesas: null,
                sala: null,
                comensales: req.query.comensales,
                error: 'Introduce un número válido de comensales'
            });
        }
        //Consultar las mesas disponibles para ese número de comensales
        const resultado = await consultarMesasLibresAhora(req.session.panelToken, comensales);
        //Consultar el plano completo de la sala
        const sala = await consultarSala(req.session.panelToken,req.ip);
        res.render('trabajador/consultarMesasLibresAhora', {
            mesas: resultado.tables,
            sala,
            comensales,
            error: null
        });
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        res.render('trabajador/consultarMesasLibresAhora', {
            mesas: null,
            sala: null,
            comensales: req.query.comensales,
            error: error.message
        });
    }
});

router.post('/sentarClientes', comprobarSesion, async (req, res) => {
    try {
        const comensales = Number(req.body.comensales);
        // Recoger los identificadores de las mesas seleccionadas
        let idsMesas = req.body.idsMesas || [];
        // Si solo se selecciona una mesa, Express puede recibir un string
        if (!Array.isArray(idsMesas)) {
            idsMesas = [idsMesas];
        }
        idsMesas = idsMesas.map(Number);
        // Validar los datos
        if (
            !Number.isInteger(comensales) ||
            comensales < 1 ||
            idsMesas.length === 0 ||
            idsMesas.some(id => !Number.isInteger(id) || id < 1) ||
            new Set(idsMesas).size !== idsMesas.length
        ) {
            return res.status(400).send('Datos de la reserva no válidos');
        }
        const resultado = await sentarClientesSinReserva(
            req.session.panelToken,
            comensales,
            idsMesas
        );
        res.render('trabajador/resultadoSentarClientes', {
            reserva: resultado.reservation || resultado,
            error: null
        });
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        res.status(error.status || 500).send(error.message);
    }
});


//////////////////////////////////////////////////////////////////////////////////
//EXPORTAR EXCEL(CSV) CON EL RESUMEN DE RESERVAS QUE HAY EN UNA FECHA DETERMINADA
//////////////////////////////////////////////////////////////////////////////////
router.get('/reservas/exportarExcel', comprobarSesion, async (req, res) => {
    try {
        //OBTENER LA FECHA SELECCIONADA
        const fecha = req.query.date || null;
        //SOLICITAR EL ARCHIVO CSV A LA API
        const resultado = await exportarExcelAgenda(
            req.session.panelToken,
            fecha
        );
        //ESTABLECER EL TIPO DE CONTENIDO
        res.setHeader(
            'Content-Type',
            resultado.contentType || 'text/csv; charset=utf-8'
        );
        //ESTABLECER EL NOMBRE DEL ARCHIVO DESCARGADO
        const nombreArchivo = /^\d{4}-\d{2}-\d{2}$/.test(fecha || '')
            ? `agenda-${fecha}.csv`
            : 'agenda.csv';
        res.setHeader(
            'Content-Disposition',
            resultado.contentDisposition || `attachment; filename="${nombreArchivo}"`
        );
        //ENVIAR EL ARCHIVO CSV AL NAVEGADOR
        res.send(resultado.contenido);
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        console.error('Error al exportar la agenda:', error);
        res.status(error.status || 500).send(error.message);
    }
});


//////////////////////////////////////////////////////////////////////////////////
//CONSULTAR MESAS BLOQUEADAS, CREAR BLOQUEOS
//////////////////////////////////////////////////////////////////////////////////
router.get('/bloqueos', comprobarSesion, async (req, res) => {
    try {
        const fecha = req.query.date || null;
        const hora = req.query.time || null;
        const [resultado, sala] = await Promise.all([
            consultarBloqueos(req.session.panelToken, fecha),
            consultarSala(req.session.panelToken,req.ip)
        ]);
        res.render('trabajador/consultarBloqueos', {
            bloqueos: resultado.holds,
            sala,
            fecha,
            hora,
            mensaje: req.query.mensaje || null,
            error: req.query.error || null
        });
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        res.status(error.status || 500).send(error.message);
    }
});

router.post('/bloqueos/crear', comprobarSesion, async (req, res) => {
    try {
        //OBTENER LOS DATOS DEL FORMULARIO
        const fecha = req.body.date;
        const desde = req.body.from;
        const hasta = req.body.to;
        const motivo = req.body.reason;
        //OBTENER LAS MESAS SELECCIONADAS
        let idsMesas = req.body.table_ids || [];
        if (!Array.isArray(idsMesas)) {
            idsMesas = [idsMesas];
        }
        idsMesas = idsMesas.map(Number);
        //COMPROBAR SI SE QUIEREN BLOQUEAR TODAS LAS MESAS
        const todas = req.body.all === 'true';
        //VALIDAR LOS DATOS
        if (!fecha || !desde || !hasta || !motivo) {
            return res.status(400).send('Faltan datos obligatorios para crear el bloqueo');
        }
        if (desde >= hasta) {
            return res.status(400).send('La hora de inicio debe ser anterior a la hora de finalización');
        }
        if (motivo.length > 120) {
            return res.status(400).send('El motivo no puede superar los 120 caracteres');
        }
        if (!todas && (
            idsMesas.length === 0 ||
            idsMesas.some(id => !Number.isInteger(id) || id < 1) ||
            new Set(idsMesas).size !== idsMesas.length
        )) {
            return res.status(400).send('Selecciona al menos una mesa válida');
        }
        //CREAR EL BLOQUEO
        await crearBloqueo(
            req.session.panelToken,
            fecha,
            desde,
            hasta,
            motivo,
            idsMesas,
            todas
        );
        //VOLVER A LA PANTALLA DE BLOQUEOS
        res.redirect(
            `/trabajador/bloqueos?date=${encodeURIComponent(fecha)}&mensaje=${encodeURIComponent('Bloqueo creado correctamente')}`
        );
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        res.redirect(
            `/trabajador/bloqueos?error=${encodeURIComponent(error.message)}`
        );
    }
});

//PARA ELIMINAR BLOQUEOS DE MESAS BLOQUEADAS
router.post('/bloqueos/:id/eliminar', comprobarSesion, async (req, res) => {
    try {
        //OBTENER EL IDENTIFICADOR DEL BLOQUEO
        const idBloqueo = Number(req.params.id);
        //COMPROBAR QUE EL IDENTIFICADOR ES VÁLIDO
        if (!Number.isInteger(idBloqueo) || idBloqueo < 1) {
            return res.redirect(
                `/trabajador/bloqueos?error=${encodeURIComponent('Identificador de bloqueo no válido')}`
            );
        }
        //ELIMINAR EL BLOQUEO EN LA API
        await eliminarBloqueo(req.session.panelToken, idBloqueo);
        //VOLVER A LA PANTALLA DE BLOQUEOS
        res.redirect(
            `/trabajador/bloqueos?mensaje=${encodeURIComponent('Bloqueo eliminado correctamente')}`
        );
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        res.redirect(
            `/trabajador/bloqueos?error=${encodeURIComponent(error.message)}`
        );
    }
});


//////////////////////////////////////////////////////////////////////////////////
//CERRAR EL LOCAL
//////////////////////////////////////////////////////////////////////////////////
router.get('/cerrarLocal', comprobarSesion, (req, res) => {
    res.render('trabajador/cerrarLocal', {
        resultado: null,
        error: null
    });
});

router.post('/cerrarLocal', comprobarSesion, async (req, res) => {
    try {
        const pin = req.body.pin;
        //COMPROBAR QUE SE HA INTRODUCIDO EL PIN
        if (!pin || !/^[0-9]{4,8}$/.test(pin)) {
            return res.render('trabajador/cerrarLocal', {
                resultado: null,
                error: 'El PIN debe contener entre 4 y 8 números'
            });
        }
        //SOLICITAR EL CIERRE DEL LOCAL
        const resultado = await cerrarLocal(
            req.session.panelToken,
            pin
        );
        res.render('trabajador/cerrarLocal', {
            resultado,
            error: null
        });
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        res.render('trabajador/cerrarLocal', {
            resultado: null,
            error: error.message
        });
    }
});



module.exports = router;