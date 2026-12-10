const express = require('express');
const session = require('express-session');
//Para guardar las sesiones iniciadas
const FileStore = require('session-file-store')(session);
const path = require('path');
const fs = require('fs');

//Importar los módulos de rutas
const APIcliente = require('./src/cliente/APIcliente');
const APItrabajador = require('./src/trabajador/APItrabajador');
const APIadmin = require('./src/admin/APIadmin');
//PARA QUE LAS LLAMADAS A LA API LLEVEN LA IP Y EL PROTOCOLO DEL NAVEGADOR
const { recordarPeticion } = require('./src/conexionAPI');

const app = express();

//Detectar si estamos en producción
const PRODUCCION = process.env.NODE_ENV === 'production';

//Leer la configuración de la web
const RUTA_CONFIGURACION = path.join(__dirname, 'config', 'config.json');

let CONFIGURACION = {};

if (fs.existsSync(RUTA_CONFIGURACION)) {
    CONFIGURACION = JSON.parse(
        fs.readFileSync(RUTA_CONFIGURACION, 'utf8')
    );
} else if (PRODUCCION) {
    throw new Error('Falta el archivo config/config.json');
}

//Configuración del servidor
const HOST = CONFIGURACION.listen?.host || '127.0.0.1';
const PUERTO = process.env.PORT || CONFIGURACION.listen?.port || 8092;

//Configuración del proxy de Azure (nginx)
app.set('trust proxy', 1);

//Configuración de EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'vistas'));
app.use(express.static(path.join(__dirname, 'css')));
app.use('/imagenes', express.static(path.join(__dirname, 'imagenes')));
//EL JAVASCRIPT DEL NAVEGADOR (MENÚ DEL MÓVIL Y GALERÍA): LAS VISTAS LO PIDEN EN /src/cliente/index.js
app.get('/src/cliente/index.js', (req, res) => {
    res.sendFile(path.join(__dirname, 'src', 'cliente', 'index.js'));
});

//Permitir recibir datos de formularios
app.use(express.urlencoded({ extended: true }));
//EN EXPRESS 5, SI UN POST LLEGA SIN FORMULARIO req.body ES undefined Y req.body.email FALLARÍA
app.use((req, res, next) => {
    req.body = req.body || {};
    next();
});

//Configuración de sesiones
//EN EL SERVIDOR, instalar.sh GUARDA UNA CLAVE ALEATORIA EN config.json (sesiones.secreto)
const SESSION_SECRET = process.env.SESSION_SECRET ||
    CONFIGURACION.sesiones?.secreto ||
    (!PRODUCCION ? 'clave-de-desarrollo' : null);

if (!SESSION_SECRET) {
    throw new Error('Falta configurar SESSION_SECRET');
}

const MINUTOS_SESION = CONFIGURACION.sesiones?.minutos || 120;
const HTTPS = CONFIGURACION.https ?? PRODUCCION;

//Configuración del almacenamiento de sesiones
const CARPETA_SESIONES = CONFIGURACION.sesiones?.carpeta ||
    path.join(__dirname, 'sesiones');

const RUTA_SESIONES = path.isAbsolute(CARPETA_SESIONES)
    ? CARPETA_SESIONES
    : path.join(__dirname, CARPETA_SESIONES);

//Crear la carpeta de sesiones si no existe
fs.mkdirSync(RUTA_SESIONES, {
    recursive: true,
    mode: 0o700
});

//Crear el almacén de sesiones
const almacénSesiones = new FileStore({
    path: RUTA_SESIONES,
    ttl: MINUTOS_SESION * 60,
    reapInterval: 3600,
    retries: 5
});

//Configuración de sesiones
app.use(session({
    name: 'mesalista.sid',
    store: almacénSesiones,
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: PRODUCCION && HTTPS,
        maxAge: MINUTOS_SESION * 60 * 1000
    }
}));

//RECORDAR LA PETICIÓN QUE SE ESTÁ ATENDIENDO (VA DESPUÉS DE LA SESIÓN)
app.use(recordarPeticion);

//DATOS QUE USA LA CABECERA COMÚN (vistas/parciales/cabecera.ejs): PÁGINA ACTUAL Y SESIONES
app.use((req, res, next) => {
    res.locals.rutaActual = req.path;
    res.locals.sesionCliente = Boolean(req.session.token);
    res.locals.usuarioCliente = req.session.usuario || null;
    res.locals.rolPanel = req.session.panelToken ? (req.session.panelUser?.role || 'staff') : null;
    next();
});

//LOS ERRORES SE ENSEÑAN CON EL ESTILO DE LA WEB: CUANDO UNA RUTA RESPONDE
//res.status(4xx o 5xx).send('mensaje'), SE PINTA vistas/aviso.ejs CON ESE MENSAJE
app.use((req, res, next) => {
    const enviar = res.send.bind(res);
    res.send = (cuerpo) => {
        const esTexto = typeof cuerpo === 'string' && !cuerpo.trimStart().startsWith('<');
        if (res.statusCode < 400 || !esTexto || res.get('Content-Type')) {
            return enviar(cuerpo);
        }
        res.send = enviar;
        const zona = req.originalUrl.startsWith('/admin') ? 'admin'
            : req.originalUrl.startsWith('/trabajador') ? 'trabajador' : 'cliente';
        const datos = {
            zona,
            estado: res.statusCode,
            mensaje: cuerpo,
            inicio: zona === 'admin' ? '/admin' : zona === 'trabajador' ? '/trabajador' : '/',
            entrar: zona === 'cliente' ? '/iniciarSesion' : '/trabajador/iniciarSesion'
        };
        return res.render('aviso', datos, (error, html) => enviar(error ? cuerpo : html));
    };
    next();
});

//Conectar las rutas de cliente, trabajador y administrador
app.use(APIcliente);
app.use('/trabajador', APItrabajador);
app.use('/admin', APIadmin);

//PÁGINA QUE NO EXISTE
app.use((req, res) => {
    res.status(404).send('La página que buscas no existe o ha cambiado de dirección.');
});

//ERROR NO PREVISTO EN UNA RUTA: SE APUNTA EN LA CONSOLA Y NO SE ENSEÑA AL NAVEGADOR
app.use((error, req, res, next) => {
    console.error(`Error en ${req.method} ${req.originalUrl}:`, error);
    if (res.headersSent) {
        return next(error);
    }
    res.status(error.status || 500).send(
        error.status && error.status < 500
            ? (error.message || 'La petición no es válida.')
            : 'Ha habido un problema. Inténtalo de nuevo en un momento.'
    );
});

//Iniciar el servidor
app.listen(PUERTO, HOST, () => {
    console.log(`Servidor iniciado en http://${HOST}:${PUERTO}`);
});