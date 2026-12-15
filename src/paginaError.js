//PÁGINAS DE ERROR DE LA WEB
// - paginaNoEncontrada: 404 PARA CUALQUIER DIRECCIÓN QUE NO TENGA RUTA
// - errorNoPrevisto: LO QUE UNA RUTA NO HA CONTROLADO (Y LOS FORMULARIOS MAL FORMADOS)
//EN LOS DOS CASOS SE PINTA vistas/error.ejs CON LA CABECERA DE LA ZONA EN LA QUE
//ESTABA EL USUARIO (CLIENTE, PERSONAL O ADMINISTRACIÓN) Y CON O SIN SESIÓN

//TEXTOS DE CADA CÓDIGO: TÍTULO Y EXPLICACIÓN PARA EL USUARIO
const TEXTOS = {
    400: ['Petición no válida', 'Los datos enviados no tienen el formato esperado. Vuelve atrás y revisa el formulario.'],
    403: ['Acceso no permitido', 'No tienes permiso para ver esta página con tu cuenta.'],
    404: ['Página no encontrada', 'La página que buscas no existe o ha cambiado de dirección.'],
    413: ['Formulario demasiado grande', 'Los datos enviados ocupan más de lo permitido. Acorta los textos y vuelve a intentarlo.'],
    500: ['Ha habido un problema', 'Algo ha fallado al preparar la página. Inténtalo de nuevo en un momento.'],
    503: ['Servicio no disponible', 'El servidor de reservas no responde ahora mismo. Inténtalo de nuevo en unos minutos.']
};

//ZONA DE LA WEB SEGÚN LA DIRECCIÓN Y LA SESIÓN
function zonaDe(req) {
    const ruta = req.originalUrl || '';
    const sesion = req.session || {};
    if (ruta.startsWith('/trabajador') || ruta.startsWith('/admin')) {
        const hayPanel = Boolean(sesion.panelToken);
        const esAdmin = hayPanel && sesion.panelUser && sesion.panelUser.role === 'admin';
        return { zona: esAdmin ? 'admin' : 'trabajador', sesion: hayPanel };
    }
    return { zona: 'cliente', sesion: Boolean(sesion.token) };
}

//BOTONES PARA SALIR DE LA PÁGINA DE ERROR
function enlacesDe(zona, sesion) {
    const enlaces = [];
    if (zona === 'cliente') {
        enlaces.push({ texto: 'Volver al inicio', href: '/' });
    } else if (zona === 'admin') {
        enlaces.push({ texto: 'Volver a administración', href: '/admin' });
        enlaces.push({ texto: 'Ir al panel', href: '/trabajador' });
    } else {
        enlaces.push(sesion
            ? { texto: 'Volver al panel', href: '/trabajador' }
            : { texto: 'Ir a la web de reservas', href: '/' });
    }
    return enlaces;
}

//EL FORMULARIO LLEGÓ SIN EL TOKEN CSRF DE LA SESIÓN (src/seguridad.js): SUELE SER UNA PÁGINA
//ABIERTA DESDE HACE MUCHO (LA SESIÓN CADUCÓ) O UN FORMULARIO ENVIADO DESDE OTRA WEB
const TEXTO_CSRF = ['Formulario caducado', 'El formulario ya no es válido. Vuelve a la página, recárgala y envíalo otra vez.'];

function pintarError(req, res, codigo, textos) {
    //UN CÓDIGO RARO (O NINGUNO) SE TRATA COMO 500; UNO SIN TEXTO PROPIO USA EL DE 400 O 500
    if (!(codigo >= 400 && codigo <= 599)) {
        codigo = 500;
    }
    const [titulo, mensaje] = textos || TEXTOS[codigo] || TEXTOS[codigo >= 500 ? 500 : 400];
    const { zona, sesion } = zonaDe(req);
    res.status(codigo).render('error', {
        zona, sesion, codigo, titulo, mensaje,
        enlaces: enlacesDe(zona, sesion)
    }, (fallo, html) => {
        //SI LA PROPIA PÁGINA DE ERROR FALLA, QUE AL MENOS LLEGUE EL TEXTO
        if (fallo) {
            console.error('No se ha podido pintar la página de error:', fallo);
            return res.type('text').send(`${titulo}. ${mensaje}`);
        }
        res.send(html);
    });
}

function paginaNoEncontrada(req, res) {
    pintarError(req, res, 404);
}

//EL DETALLE DEL ERROR SE APUNTA EN LA CONSOLA, NUNCA SE ENSEÑA AL NAVEGADOR
function errorNoPrevisto(error, req, res, next) {
    if (res.headersSent) {
        return next(error);
    }
    if (error.code === 'csrf') {
        console.warn(`Formulario sin token CSRF válido: ${req.method} ${req.originalUrl}`);
        return pintarError(req, res, 403, TEXTO_CSRF);
    }
    console.error(`Error en ${req.method} ${req.originalUrl}:`, error);
    const codigo = Number(error.status || error.statusCode) || 500;
    pintarError(req, res, codigo);
}

module.exports = { paginaNoEncontrada, errorNoPrevisto };
