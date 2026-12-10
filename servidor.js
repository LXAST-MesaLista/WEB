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

//Permitir recibir datos de formularios
app.use(express.urlencoded({ extended: true }));

//Configuración de sesiones
const SESSION_SECRET = process.env.SESSION_SECRET ||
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

//Conectar las rutas de cliente, trabajador y administrador
app.use(APIcliente);
app.use('/trabajador', APItrabajador);
app.use('/admin', APIadmin);

//Iniciar el servidor
app.listen(PUERTO, HOST, () => {
    console.log(`Servidor iniciado en http://${HOST}:${PUERTO}`);
});