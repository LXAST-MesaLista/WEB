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
const { paginaNoEncontrada, errorNoPrevisto } = require('./src/paginaError');
//PARA QUE LAS LLAMADAS A LA API LLEVEN LA IP Y EL PROTOCOLO DEL NAVEGADOR
const { recordarPeticion } = require('./src/conexionAPI');
//CSP Y TOKEN CSRF (RS-15)
const { politicaContenido, tokenCSRF, comprobarCSRF } = require('./src/seguridad');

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
//VALOR POR DEFECTO DEL TOKEN CSRF: UNA PÁGINA PINTADA ANTES DE TENER SESIÓN (POR EJEMPLO, UN ERROR 413) NO FALLA
app.locals.csrfToken = '';
//LA CSP VA EN TODAS LAS RESPUESTAS, TAMBIÉN EN LOS ARCHIVOS ESTÁTICOS
app.use(politicaContenido);
app.use(express.static(path.join(__dirname, 'css')));
//JAVASCRIPT DE LAS PÁGINAS (YA NO VA DENTRO DEL HTML: LA CSP NO LO PERMITE)
app.use('/js', express.static(path.join(__dirname, 'js')));
//LECTOR DE QR Y LETRA POPPINS: SE SIRVEN DESDE LA PROPIA WEB (npm), NO DESDE unpkg NI GOOGLE FONTS
app.get('/js/vendor/html5-qrcode.min.js', (req, res) => {
    res.sendFile(require.resolve('html5-qrcode/html5-qrcode.min.js'));
});
app.use('/fuentes', express.static(path.join(path.dirname(require.resolve('@fontsource/poppins/package.json')), 'files')));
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

//TOKEN CSRF: LAS PÁGINAS LO PONEN EN CADA FORMULARIO Y TODO POST SIN ÉL SE RECHAZA (403)
app.use(tokenCSRF);
app.use(comprobarCSRF);

//Conectar las rutas de cliente, trabajador y administrador
app.use(APIcliente);
app.use('/trabajador', APItrabajador);
app.use('/admin', APIadmin);

//PÁGINA QUE NO EXISTE Y ERRORES NO PREVISTOS: LOS PINTA vistas/error.ejs
app.use(paginaNoEncontrada);
app.use(errorNoPrevisto);

//Iniciar el servidor
app.listen(PUERTO, HOST, () => {
    console.log(`Servidor iniciado en http://${HOST}:${PUERTO}`);
});