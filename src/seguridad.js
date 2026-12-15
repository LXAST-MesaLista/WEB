//CABECERAS DE SEGURIDAD Y TOKEN CSRF (RS-15)
// - politicaContenido: CABECERA Content-Security-Policy. SOLO SE CARGAN SCRIPTS, ESTILOS,
//   LETRAS E IMÁGENES DE LA PROPIA WEB (LOS QR SON IMÁGENES data:). LOS FORMULARIOS SOLO
//   PUEDEN IR A LA PROPIA WEB Y A PAYPAL SANDBOX (EL PAGO DE LA SEÑAL REDIRIGE ALLÍ)
// - tokenCSRF: CADA SESIÓN TIENE UN TOKEN ALEATORIO QUE LAS PÁGINAS PONEN EN UN CAMPO
//   OCULTO _csrf DE CADA FORMULARIO POST (res.locals.csrfToken)
// - comprobarCSRF: UN POST SIN EL TOKEN DE SU SESIÓN SE RECHAZA CON 403 Y NO LLEGA A LA API
const crypto = require('crypto');

const POLITICA = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "media-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self' https://www.sandbox.paypal.com"
].join('; ');

function politicaContenido(req, res, next) {
    res.setHeader('Content-Security-Policy', POLITICA);
    next();
}

function tokenCSRF(req, res, next) {
    if (req.session) {
        if (!req.session.csrf) {
            req.session.csrf = crypto.randomBytes(32).toString('hex');
        }
        res.locals.csrfToken = req.session.csrf;
    }
    next();
}

function iguales(a, b) {
    const x = Buffer.from(String(a));
    const y = Buffer.from(String(b));
    return x.length === y.length && x.length > 0 && crypto.timingSafeEqual(x, y);
}

function comprobarCSRF(req, res, next) {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
        return next();
    }
    const enviado = (req.body && req.body._csrf) || req.get('X-CSRF-Token') || '';
    const esperado = req.session ? req.session.csrf : '';
    if (!iguales(enviado, esperado)) {
        const error = new Error('Token CSRF ausente o incorrecto');
        error.status = 403;
        error.code = 'csrf';
        return next(error);
    }
    //EL TOKEN NO ES UN DATO DEL FORMULARIO: NO SE ENVÍA A LA API
    delete req.body._csrf;
    next();
}

module.exports = { politicaContenido, tokenCSRF, comprobarCSRF };
