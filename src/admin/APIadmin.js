//IMPORTAMOS ESTA FUNCION PARA QUE EL ADMINSITRADOR PUEDA CONSULTAR LAS MESAS DEL RESTAURANTE
const consultarMesas = require('./consultarMesas');
//IMPORTAMOS ESTA FUNCION PARA QUE EL ADMINISTRADOR PUEDA CCREAR MESAS PARA EL RESTAURANTE
const crearMesa = require('./crearMesa');
//IMPORTAMOS ESTA FUNCION PARA QUE EL ADMINISTRADOR PUEDA MODIFICAR MESAS PARA EL RESTAURANTE
const modificarMesa = require('./modificarMesa');
//IMPORTAMOS ESTA FUNCION PARA QUE EL ADMINISTRADOR PUEDA ELIMINAR MESAS DEL RESTAURANTE
const eliminarMesa = require('./eliminarMesa');
//IMPORTAMOS ESTA FUNCION PARA QUE EL ADMINISTRADOR PUEDA CAMBIAR LA UBICACION DE LAS MESAS POR EL RESTAURANTE
const modificarPlano = require('./modificarPlano');
//IMPORTAMOS ESTA FUNCION PARA QUE EL ADMINSITRADOR PUEDA CONSULTAR LOS HORARIOS DEL RESTAURANTE
const consultarHorario = require('./consultarHorario');
//IMPORTAMOS ESTA FUNCION PARA QUE EL ADMINISTRADOR PUEDA MODIFICAR LAS FRANJAS DE HORARIOS, OJO UNA FRANJA CONTIENE UN DIA DE LA SEMANA UNA HORA DE APERTURA Y UNA HORA DE CIERRE
const modificarFranjas = require('./modificarFranjas');
//IMPORTAMOS ESTA FUNCION PARA QUE EL ADMINISTRADOR PUEDA CERRAR EL RESTAURANTE UN DIA EN CONCRETO
const cerrarDia = require('./cerrarDia');
//IMPORTAMOS ESTA FUNCION PARA QUE EL ADMINISTRADOR PUEDA ABRIR EL RESTAURANTE UN DIA EN EL QUE SE TENIA PUESTO COMO CERRADO
const abrirDia = require('./abrirDia');
//IMPORTAMOS ESTA FUNCION PARA QUE EL ADMINISTRADOR PUEDA VER LA CONFIGURACION GENERAL DEL RESTAURANTE
const consultarConfiguracion = require('./consultarConfiguracion');
//IMPORTAMOS ESTA FUNCION PARA QUE EL ADMINISTRADOR PUEDA MODIFICAR LA CONFIGURACION GENERAL DEL RESTAURANTE
const modificarConfiguracion = require('./modificarConfiguracion');
//IMPORTAMOS ESTA FUNCION PARA QUE EL ADMINISTRADOR PUEDA AÑADIR UNA NUEVA OPCION DE MENU, POR EJ VEGANO, VEGETARIANO...
const anadirOpcionMenu = require('./anadirOpcionMenu');
//IMPORTAMOS ESTA FUNCION PARA QUE EL ADMINISTRADOR PUEDA MODIFICAR UNA OPCION DE MENU EXISTENTE
const modificarOpcionMenu = require('./modificarOpcionMenu');
//IMPORTAMOS ESTA FUNCION PARA QUE EL ADMINISTRADOR PUEDA GENERAR UN PIN PARA CERRAR EL RESTAURANTE
const configurarPinCierre = require('./configurarPinCierre');
//IMPORTAMOS ESTA FUNCION PARA QUE EL ADMINISTRADOR CONSULTAR LAS ESTADISTICAS DE LAS RESERVAS DEL RESTAURANTE
const consultarEstadisticas = require('./consultarEstadisticas');
//IMPORTAMOS ESTA FUNCION PARA QUE EL ADMINISTRADOR PUEDA CONSULTAR LOS DATOS DE LOS CLIENTES
const consultarClientes = require('./consultarClientes');
//IMPORTAMOS ESTA FUNCION PARA QUE EL ADMINISTRADOR PUEDA CONSULTAR LOS DATOS DEL PERSONAL
const consultarPersonal = require('./consultarPersonal');
//IMPORTAMOS ESTA FUNCION PARA QUE EL ADMINISTRADOR CREAR CUENTAS DE PERSONAL
const crearPersonal = require('./crearPersonal');
//IMPORTAMOS ESTA FUNCION PARA QUE EL ADMINISTRADOR PUEDA MODIFICAR CUENTAS DE PERSONAL
const modificarPersonal = require('./modificarPersonal');


const express = require('express');
const router = express.Router();



//////////////////////////////////////////////////////////////////////////////////
//COMPROBAR SI EL ADMINISTRADAOR HA INICIADO SESION AUNQUE YA HAYA INICIADO SESION, SIEMPRE COMPROBAREMOS QUE TENGA UN TOKEN PAR AUMENTAR LA SEGURIDAD
//////////////////////////////////////////////////////////////////////////////////
function comprobarAdmin(req, res, next) {
    if (!req.session.panelToken) {
        return res.redirect('/trabajador/iniciarSesion');
    }
    if (req.session.panelUser?.role !== 'admin') {
        return res.redirect('/trabajador');
    }
    next();
}

//////////////////////////////////////////////////////////////////////////////////
//ABRIR PAGINA PRINCIPAL DEL RESTAURANTE
//////////////////////////////////////////////////////////////////////////////////
router.get('/', comprobarAdmin, (req, res) => {
    res.render('admin/indexSesionIniciada');
});


//////////////////////////////////////////////////////////////////////////////////
//CONSULTAR LAS MESAS DEL RESTAURANTE
//////////////////////////////////////////////////////////////////////////////////
//PARA VER LA PAGINA Q ENGLOBA TODO EL TEMA DE CREAR, MOVER, MOVIDICAR, ELIMINAR MESAS
router.get('/mesas', comprobarAdmin, async (req, res) => {
    try {
        //CONSULTAR LAS MESAS MEDIANTE LA API
        const resultado = await consultarMesas(req.session.panelToken, req.ip);
        //MOSTRAR LAS MESAS E INDICAR SI SE HAN MODIFICADO BN LAS MESAS
        res.render('admin/configurarMesas', {
            mesas: resultado.tables,
            error: null,
            mensaje: 
            req.query.plano === '1'
                ? 'El plano se ha guardado correctamente.'
            : req.query.creada === '1'
                ? 'La mesa se ha creado correctamente.'
            : req.query.modificada === '1'
                ? 'La mesa se ha modificado correctamente.'
            : req.query.eliminada === '1'
                ? 'La mesa se ha eliminado correctamente.'
            : req.query.plano === '1'
                ? 'La distribución del plano se ha guardado correctamente.'
                : null
        });
    } catch (error) {
        //SI LA SESIÓN HA CADUCADO, CERRARLA
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        //MOSTRAR EL ERROR
        res.status(error.status || 500).render('admin/configurarMesas', {
            mesas: [],
            error: error.message,
            mensaje: null
        });
    }
});

//PARA CREAR UNA MESA, OJO AQUI NO SE INDICA LA UBICACION NI LA FORMA DE LA MESA
router.post('/mesas', comprobarAdmin, async (req, res) => {
    try {
        const datos = {
            number: Number(req.body.number),
            zone: req.body.zone,
            min_capacity: Number(req.body.min_capacity),
            max_capacity: Number(req.body.max_capacity),
            active: req.body.active === 'on',
            join_only: req.body.join_only === 'on'
        };
        await crearMesa(req.session.panelToken, datos, req.ip);
        res.redirect('/admin/mesas?creada=1');
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        try {
            const resultado = await consultarMesas(req.session.panelToken, req.ip);
            res.status(error.status || 500).render('admin/configurarMesas', {
                mesas: resultado.tables,
                error: error.message,
                mensaje: null
            });
        } catch (errorConsulta) {
            res.status(errorConsulta.status || 500).render('admin/configurarMesas', {
                mesas: [],
                error: errorConsulta.message,
                mensaje: null
            });
        }
    }
});

//La funcion viene de modificarMesa.js, PARA MODIFICAR LOS DATOS DE LA MESA EXCEPTO LA UBICACION Y LA FORMA DE LA MESA
router.post('/mesas/:id/modificar', comprobarAdmin, async (req, res) => {
    try {
        const idMesa = Number(req.params.id);
        if (!Number.isInteger(idMesa) || idMesa < 1) {
            throw new Error('Identificador de mesa no válido.');
        }
        const datos = {
            number: Number(req.body.number),
            zone: req.body.zone,
            min_capacity: Number(req.body.min_capacity),
            max_capacity: Number(req.body.max_capacity),
            active: req.body.active === 'on',
            join_only: req.body.join_only === 'on'
        };
        await modificarMesa(req.session.panelToken, idMesa, datos, req.ip);
        res.redirect('/admin/mesas?modificada=1');
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        try {
            const resultado = await consultarMesas(req.session.panelToken, req.ip);
            res.status(error.status || 500).render('admin/configurarMesas', {
                mesas: resultado.tables,
                error: error.message,
                mensaje: null
            });
        } catch (errorConsulta) {
            res.status(errorConsulta.status || 500).render('admin/configurarMesas', {
                mesas: [],
                error: errorConsulta.message,
                mensaje: null
            });
        }
    }
});

//PARA ELIMINAR MESAS
router.post('/mesas/:id/eliminar', comprobarAdmin, async (req, res) => {
    try {
        const idMesa = Number(req.params.id);

        if (!Number.isInteger(idMesa) || idMesa < 1) {
            throw new Error('Identificador de mesa no válido.');
        }
        await eliminarMesa(req.session.panelToken, idMesa, req.ip);
        res.redirect('/admin/mesas?eliminada=1');
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        try {
            const resultado = await consultarMesas(req.session.panelToken, req.ip);
            res.status(error.status || 500).render('admin/configurarMesas', {
                mesas: resultado.tables,
                error: error.message,
                mensaje: null
            });
        } catch (errorConsulta) {
            res.status(errorConsulta.status || 500).render('admin/configurarMesas', {
                mesas: [],
                error: errorConsulta.message,
                mensaje: null
            });
        }
    }
});

//PARA MODIFICAR LA UBICACION DE LAS MESAS
router.post('/mesas/plano', comprobarAdmin, async (req, res) => {
    try {
        const mesas = JSON.parse(req.body.mesas);
        if (!Array.isArray(mesas)) {
            throw new Error('Los datos del plano no son válidos.');
        }
        const resultado = await modificarPlano(req.session.panelToken, mesas, req.ip);
        res.redirect('/admin/mesas?plano=1');
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        try {
            const resultado = await consultarMesas(req.session.panelToken, req.ip);
            res.status(error.status || 500).render('admin/configurarMesas', {
                mesas: resultado.tables,
                error: error.message,
                mensaje: null
            });
        } catch (errorCarga) {
            res.status(errorCarga.status || 500).render('admin/configurarMesas', {
                mesas: [],
                error: errorCarga.message,
                mensaje: null
            });
        }
    }
});


//////////////////////////////////////////////////////////////////////////////////
//CONSULTAR, MODIFICAR, CREAR, ELIMINAR HORARIOS DEL RESTAURANTE
//////////////////////////////////////////////////////////////////////////////////
//CONSULTAR HORARIOS
router.get('/horarios', comprobarAdmin, async (req, res) => {
    try {
        const resultado = await consultarHorario(req.session.panelToken, req.ip);
        res.render('admin/configurarHorario', {
            franjas: resultado.slots,
            diasCerrados: resultado.closed_days,
            error: null,
            mensaje: req.query.modificado === '1'
                ? 'Los horarios se han modificado correctamente.'
                : req.query.cerrado === '1'
                    ? 'El día se ha cerrado correctamente.'
                    : req.query.abierto === '1'
                        ? 'El día se ha abierto correctamente.'
                        : null
        });
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        res.status(error.status || 500).render('admin/configurarHorario', {
            franjas: [],
            diasCerrados: [],
            error: error.message,
            mensaje: null
        });
    }
});

//MODIFICAR LAS FRANJAS HORARIAS
router.post('/horarios/modificar', comprobarAdmin, async (req, res) => {
    try {
        const franjas = JSON.parse(req.body.franjas);
        if (!Array.isArray(franjas)) {
            throw new Error('Las franjas horarias no tienen un formato válido.');
        }
        await modificarFranjas(req.session.panelToken, franjas, req.ip);
        res.redirect('/admin/horarios?modificado=1');
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        try {
            const resultado = await consultarHorario(req.session.panelToken, req.ip);
            return res.status(error.status || 400).render('admin/configurarHorario', {
                franjas: resultado.slots,
                diasCerrados: resultado.closed_days,
                error: error.message,
                mensaje: null
            });
        } catch (errorConsulta) {
            return res.status(errorConsulta.status || 500).render('admin/configurarHorario', {
                franjas: [],
                diasCerrados: [],
                error: errorConsulta.message,
                mensaje: null
            });
        }
    }
});

//CERRAR UN DIA CONCRETO EL RESTAURANTE
router.post('/horarios/cerrar', comprobarAdmin, async (req, res) => {
    try {
        const fecha = req.body.fecha;
        if (!fecha) {
            throw new Error('Debes seleccionar una fecha.');
        }
        await cerrarDia(req.session.panelToken, fecha, req.ip);
        res.redirect('/admin/horarios?cerrado=1');
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        try {
            const resultado = await consultarHorario(req.session.panelToken, req.ip);
            return res.status(error.status || 400).render('admin/configurarHorario', {
                franjas: resultado.slots,
                diasCerrados: resultado.closed_days,
                error: error.message,
                mensaje: null
            });
        } catch (errorConsulta) {
            return res.status(errorConsulta.status || 500).render('admin/configurarHorario', {
                franjas: [],
                diasCerrados: [],
                error: errorConsulta.message,
                mensaje: null
            });
        }
    }
});

// VOLVER A ABRIR UN DÍA CERRADO
router.post('/horarios/abrir', comprobarAdmin, async (req, res) => {
    try {
        const fecha = req.body.fecha;
        if (!fecha) {
            throw new Error('Debes seleccionar una fecha.');
        }
        await abrirDia(req.session.panelToken, fecha, req.ip);
        res.redirect('/admin/horarios?abierto=1');
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        try {
            const resultado = await consultarHorario(req.session.panelToken, req.ip);
            return res.status(error.status || 400).render('admin/configurarHorario', {
                franjas: resultado.slots,
                diasCerrados: resultado.closed_days,
                error: error.message,
                mensaje: null
            });
        } catch (errorConsulta) {
            return res.status(errorConsulta.status || 500).render('admin/configurarHorario', {
                franjas: [],
                diasCerrados: [],
                error: errorConsulta.message,
                mensaje: null
            });
        }
    }
});

//////////////////////////////////////////////////////////////////////////////////
//CONSULTAR, MODIFICAR CONFIGURACION GENERAL DEL RESTAURANTE
//////////////////////////////////////////////////////////////////////////////////
router.get('/configuracion', comprobarAdmin, async (req, res) => {
    try {
        const resultado = await consultarConfiguracion(req.session.panelToken, req.ip);
        res.render('admin/configurarServicio', {
            configuracion: resultado.settings,
            rangos: resultado.ranges,
            opcionesMenu: resultado.menu_options,
            pinConfigurado: resultado.close_pin_set,
            error: null,
            mensaje: req.query.modificada === '1'
                ? 'La configuración se ha actualizado correctamente.'
            : req.query.opcionCreada === '1'
                ? 'La opción de menú se ha añadido correctamente.'
            : req.query.opcionModificada === '1'
                ? 'La opción de menú se ha modificado correctamente.'
            : req.query.pinConfigurado === '1'
                ? 'El PIN de cierre se ha configurado correctamente.'
            : null
        });
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        res.status(error.status || 500).render('admin/configurarServicio', {
            configuracion: {},
            rangos: [],
            opcionesMenu: [],
            pinConfigurado: false,
            error: error.message,
            mensaje: null
        });
    }
});

//PARA PODER MODIFICAR LA CONFIGURACION GENERAL DEL RESTAURANTE
router.post('/configuracion/modificar', comprobarAdmin, async (req, res) => {
    try {
        const configuracion = JSON.parse(req.body.configuracion);
        if (!configuracion || typeof configuracion !== 'object' || Array.isArray(configuracion)) {
            throw new Error('La configuración enviada no es válida.');
        }
        await modificarConfiguracion(req.session.panelToken, configuracion, req.ip);
        res.redirect('/admin/configuracion?modificada=1');
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        try {
            const resultado = await consultarConfiguracion(req.session.panelToken, req.ip);
            res.status(error.status || 500).render('admin/configurarServicio', {
                configuracion: resultado.settings,
                rangos: resultado.ranges,
                opcionesMenu: resultado.menu_options,
                pinConfigurado: resultado.close_pin_set,
                error: error.message,
                mensaje: null
            });
        } catch (errorConsulta) {
            res.status(errorConsulta.status || 500).render('admin/configurarServicio', {
                configuracion: {},
                rangos: [],
                opcionesMenu: [],
                pinConfigurado: false,
                error: errorConsulta.message,
                mensaje: null
            });
        }
    }
});


//////////////////////////////////////////////////////////////////////////////////
//AÑADIR, ACTIVAR, DESACTIVAR, CAMBIAR NOMBRE DE LAS OPCIONES DEL MENU, ESTO ENTRA DENTRO DE LA CONFIGURACION GENERAL DEL RESTAURANTE
//////////////////////////////////////////////////////////////////////////////////
router.post('/configuracion/menu-opciones', comprobarAdmin, async (req, res) => {
    try {
        const nombre = req.body.nombre?.trim();
        if (!nombre) {
            throw new Error('Debes introducir el nombre de la opción de menú.');
        }
        await anadirOpcionMenu(req.session.panelToken, nombre, req.ip);
        res.redirect('/admin/configuracion?opcionCreada=1');
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        try {
            const resultado = await consultarConfiguracion(req.session.panelToken, req.ip);
            res.status(error.status || 500).render('admin/configurarServicio', {
                configuracion: resultado.settings,
                rangos: resultado.ranges,
                opcionesMenu: resultado.menu_options,
                pinConfigurado: resultado.close_pin_set,
                error: error.message,
                mensaje: null
            });
        } catch (errorConsulta) {
            res.status(errorConsulta.status || 500).render('admin/configurarServicio', {
                configuracion: {},
                rangos: [],
                opcionesMenu: [],
                pinConfigurado: false,
                error: errorConsulta.message,
                mensaje: null
            });
        }
    }
});

router.post('/configuracion/menu-opciones/:id/modificar', comprobarAdmin, async (req, res) => {
    try {
        const cambios = {};
        if (req.body.nombre !== undefined) {
            const nombre = req.body.nombre.trim();
            if (!nombre) {
                throw new Error('El nombre de la opción no puede estar vacío.');
            }

            cambios.name = nombre;
        }
        if (req.body.activa !== undefined) {
            cambios.active = req.body.activa === 'true';
        }
        if (Object.keys(cambios).length === 0) {
            throw new Error('No se han indicado cambios para modificar.');
        }
        await modificarOpcionMenu(req.session.panelToken, req.params.id, cambios, req.ip);
        res.redirect('/admin/configuracion?opcionModificada=1');
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        try {
            const resultado = await consultarConfiguracion(
                req.session.panelToken,
                req.ip
            );
            res.status(error.status || 500).render('admin/configurarServicio', {
                configuracion: resultado.settings,
                rangos: resultado.ranges,
                opcionesMenu: resultado.menu_options,
                pinConfigurado: resultado.close_pin_set,
                error: error.message,
                mensaje: null
            });
        } catch (errorConsulta) {
            res.status(errorConsulta.status || 500).render('admin/configurarServicio', {
                configuracion: {},
                rangos: [],
                opcionesMenu: [],
                pinConfigurado: false,
                error: errorConsulta.message,
                mensaje: null
            });
        }
    }
});


//////////////////////////////////////////////////////////////////////////////////
//GENERAR UN PIN PARA CERRAR EL RESTAURANTE, ESTO ENTRA DENTRO DE LA CONFIGURACION GENERAL DEL RESTAURANTE
//////////////////////////////////////////////////////////////////////////////////
router.post('/configuracion/pin-cierre', comprobarAdmin, async (req, res) => {
    try {
        const pin = req.body.pin;
        if (!/^\d{4,8}$/.test(pin || '')) {
            throw new Error('El PIN debe tener entre 4 y 8 cifras.');
        }
        await configurarPinCierre(req.session.panelToken, pin, req.ip);
        res.redirect('/admin/configuracion?pinConfigurado=1');
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        try {
            const resultado = await consultarConfiguracion(req.session.panelToken, req.ip);
            res.status(error.status || 500).render('admin/configurarServicio', {
                configuracion: resultado.settings,
                rangos: resultado.ranges,
                opcionesMenu: resultado.menu_options,
                pinConfigurado: resultado.close_pin_set,
                error: error.message,
                mensaje: null
            });
        } catch (errorConsulta) {
            res.status(errorConsulta.status || 500).render('admin/configurarServicio', {
                configuracion: {},
                rangos: [],
                opcionesMenu: [],
                pinConfigurado: false,
                error: errorConsulta.message,
                mensaje: null
            });
        }
    }
});


//////////////////////////////////////////////////////////////////////////////////
//OBTENER ESTADISTICAS DE LAS RESERVAS DEL RESTAURANTE
//////////////////////////////////////////////////////////////////////////////////
router.get('/estadisticas', comprobarAdmin, async (req, res) => {
    try {
        const desde = req.query.desde || '';
        const hasta = req.query.hasta || '';
        const resultado = await consultarEstadisticas(req.session.panelToken, desde, hasta, req.ip);
        res.render('admin/consultarEstadisticas', {
            estadisticas: resultado,
            desde: desde,
            hasta: hasta,
            error: null
        });
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        res.status(error.status || 500).render('admin/consultarEstadisticas', {
            estadisticas: null,
            desde: req.query.desde || '',
            hasta: req.query.hasta || '',
            error: error.message
        });
    }
});


//////////////////////////////////////////////////////////////////////////////////
//OBTENER INFORMACION DE LOS CLIENTES
//////////////////////////////////////////////////////////////////////////////////
router.get('/clientes', comprobarAdmin, async (req, res) => {
    try {
        const busqueda = req.query.q || '';
        const resultado = await consultarClientes(req.session.panelToken, busqueda, req.ip);
        res.render('admin/consultarClientes', {
            clientes: resultado.clients,
            busqueda: busqueda,
            error: null
        });
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        res.status(error.status || 500).render('admin/consultarClientes', {
            clientes: [],
            busqueda: req.query.q || '',
            error: error.message
        });
    }
});


//////////////////////////////////////////////////////////////////////////////////
//OBTENER, MODIFICAR INFORMACION DE LOS TRABAJADORES Y CREAR CUENTAS DE TRABAJADORES
//////////////////////////////////////////////////////////////////////////////////
router.get('/personal', comprobarAdmin, async (req, res) => {
    try {
        const resultado = await consultarPersonal(req.session.panelToken, req.ip);
        res.render('admin/gestionarPersonal', {
            personal: resultado.staff,
            error: null,
            mensaje: req.query.creado === '1'
                ? 'La cuenta del personal se ha creado correctamente.'
            : req.query.modificado === '1'
                ? 'La cuenta del personal se ha modificado correctamente.'
            : null
        });
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        res.status(error.status || 500).render('admin/gestionarPersonal', {
            personal: [],
            error: error.message,
            mensaje: null
        });
    }
});

//CREAR CUENTAS DE PERSONAL
router.post('/personal/crear', comprobarAdmin, async (req, res) => {
    try {
        const datos = {
            name: req.body.nombre,
            email: req.body.email,
            password: req.body.contrasena,
            role: req.body.rol
        };
        await crearPersonal(req.session.panelToken, datos, req.ip);
        res.redirect('/admin/personal?creado=1');
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        try {
            const resultado = await consultarPersonal(req.session.panelToken, req.ip);
            return res.status(error.status || 500).render('admin/gestionarPersonal', {
                personal: resultado.staff,
                error: error.message,
                mensaje: null
            });
        } catch (errorConsulta) {
            return res.status(errorConsulta.status || 500).render('admin/gestionarPersonal', {
                personal: [],
                error: error.message,
                mensaje: null
            });
        }
    }
});

//MODIFICAR UN CUENTA EN ESPECIFICO DEL PERSONAL
router.post('/personal/:id/modificar', comprobarAdmin, async (req, res) => {
    try {
        const cambios = {};
        if (req.body.nombre) {
            cambios.name = req.body.nombre;
        }
        if (req.body.rol) {
            cambios.role = req.body.rol;
        }
        if (req.body.activo !== undefined) {
            cambios.active = req.body.activo === 'true';
        }
        if (req.body.contrasena) {
            cambios.password = req.body.contrasena;
        }
        await modificarPersonal(req.session.panelToken, req.params.id, cambios, req.ip);
        res.redirect('/admin/personal?modificado=1');
    } catch (error) {
        if (error.status === 401) {
            return req.session.destroy(() => {
                res.clearCookie('mesalista.sid');
                res.redirect('/trabajador/iniciarSesion');
            });
        }
        try {
            const resultado = await consultarPersonal(req.session.panelToken, req.ip);
            return res.status(error.status || 500).render('admin/gestionarPersonal', {
                personal: resultado.staff,
                error: error.message,
                mensaje: null
            });
        } catch (errorConsulta) {
            return res.status(errorConsulta.status || 500).render('admin/gestionarPersonal', {
                personal: [],
                error: error.message,
                mensaje: null
            });
        }
    }
});



module.exports = router;