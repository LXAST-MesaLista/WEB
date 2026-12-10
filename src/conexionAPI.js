//////////////////////////////////////////////////////////////////////////////////
//CONEXIÓN CON LA API DE MESALISTA
//////////////////////////////////////////////////////////////////////////////////
//TODOS LOS ARCHIVOS DE src/ (registro.js, crearReserva.js, consultarMesas.js...) HACEN
//    const { API_URL, fetch } = require('../conexionAPI');
//Y SIGUEN LLAMANDO A fetch(`${API_URL}/api/v1/...`) IGUAL QUE ANTES. ESTE fetch:
// - SACA LA DIRECCIÓN DE LA API DE config/config.json (api.base_url) O DE LA VARIABLE API_URL
// - AÑADE X-Forwarded-For (IP DEL NAVEGADOR) Y X-Forwarded-Proto (http/https): LA API
//   SOLO ACEPTA PETICIONES QUE HAN LLEGADO POR HTTPS Y LIMITA LOS INTENTOS POR IP
// - SI LA API NO RESPONDE, LANZA UN ERROR CON status 503 Y UN MENSAJE EN ESPAÑOL
// - SI LA RESPUESTA NO ES JSON (204, PÁGINA DE ERROR DE NGINX...), json() NO FALLA
// - SI LA API RESPONDE 401 (TOKEN CADUCADO), BORRA ESE TOKEN DE LA SESIÓN PARA QUE LA
//   SIGUIENTE PÁGINA PIDA INICIAR SESIÓN OTRA VEZ
const fs = require('fs');
const path = require('path');
const { AsyncLocalStorage } = require('async_hooks');

//LEER LA DIRECCIÓN DE LA API
function leerDireccionAPI() {
    let direccion = process.env.API_URL;
    if (!direccion) {
        try {
            const configuracion = JSON.parse(
                fs.readFileSync(path.join(__dirname, '..', 'config', 'config.json'), 'utf8')
            );
            //"api": "http://127.0.0.1:8091/api/v1" (LA QUE ESCRIBE instalar.sh) O "api": { "base_url": ... }
            direccion = typeof configuracion.api === 'string'
                ? configuracion.api
                : configuracion.api?.base_url;
        } catch (error) {
            //SIN config.json SE USA LA DIRECCIÓN POR DEFECTO
        }
    }
    //EL CÓDIGO YA AÑADE /api/v1 A CADA RUTA, ASÍ QUE SE QUITA SI VIENE EN LA CONFIGURACIÓN
    return (direccion || 'http://127.0.0.1:8091')
        .replace(/\/+$/, '')
        .replace(/\/api\/v1$/, '');
}

const API_URL = leerDireccionAPI();

//TIEMPO MÁXIMO DE ESPERA A LA API
const TIEMPO_MAXIMO_MS = 15000;

//GUARDA LA PETICIÓN DEL NAVEGADOR QUE SE ESTÁ ATENDIENDO, PARA SABER SU IP Y SU SESIÓN
const peticionActual = new AsyncLocalStorage();

//MIDDLEWARE PARA servidor.js: SE PONE DESPUÉS DE express-session
function recordarPeticion(req, res, next) {
    peticionActual.run(req, next);
}

//RESPUESTA DE LA API CON EL MISMO USO QUE LA DE fetch (ok, status, headers, json(), text(), arrayBuffer())
class RespuestaAPI {
    constructor(status, headers, contenido) {
        this.status = status;
        this.ok = status >= 200 && status < 300;
        this.headers = headers;
        this.contenido = contenido;
    }

    async json() {
        const texto = this.contenido.toString('utf8');
        if (texto.trim() === '') {
            return {};
        }
        try {
            return JSON.parse(texto);
        } catch (error) {
            //NO ES JSON: SE DEVUELVE UN ERROR CON EL MISMO FORMATO QUE LOS DE LA API
            return {
                error: {
                    code: 'respuesta_no_valida',
                    message: 'El servidor de MesaLista no ha respondido bien. Inténtalo de nuevo en un momento.'
                }
            };
        }
    }

    async text() {
        return this.contenido.toString('utf8');
    }

    async arrayBuffer() {
        return this.contenido.buffer.slice(
            this.contenido.byteOffset,
            this.contenido.byteOffset + this.contenido.byteLength
        );
    }
}

//fetch HACIA LA API DE MESALISTA
async function fetchAPI(url, opciones = {}) {
    const req = peticionActual.getStore();
    const cabeceras = { ...(opciones.headers || {}) };

    if (req) {
        //IP Y PROTOCOLO CON LOS QUE HA LLEGADO EL NAVEGADOR (CON trust proxy, LOS QUE INDICA NGINX)
        cabeceras['X-Forwarded-For'] = req.ip;
        cabeceras['X-Forwarded-Proto'] = req.protocol;
    } else if (cabeceras['X-Forwarded-For'] == null) {
        //SIN PETICIÓN DEL NAVEGADOR NO HAY IP QUE ENVIAR (NO SE MANDA "undefined")
        delete cabeceras['X-Forwarded-For'];
    }

    let respuesta;
    try {
        respuesta = await fetch(url, {
            ...opciones,
            headers: cabeceras,
            signal: AbortSignal.timeout(TIEMPO_MAXIMO_MS)
        });
    } catch (causa) {
        const error = new Error('No se puede conectar con el servidor de MesaLista. Inténtalo de nuevo en un momento.');
        error.status = 503;
        error.code = 'api_no_disponible';
        error.cause = causa;
        console.error(`API ${opciones.method || 'GET'} ${url}:`, causa.message);
        throw error;
    }

    const contenido = Buffer.from(await respuesta.arrayBuffer());

    //TOKEN CADUCADO O CERRADO EN OTRO SITIO: SE OLVIDA EN LA SESIÓN DE LA WEB
    if (respuesta.status === 401 && req?.session) {
        const autorizacion = cabeceras['Authorization'] || cabeceras['authorization'] || '';
        if (req.session.token && autorizacion === `Bearer ${req.session.token}`) {
            delete req.session.token;
            delete req.session.usuario;
        }
        if (req.session.panelToken && autorizacion === `Bearer ${req.session.panelToken}`) {
            delete req.session.panelToken;
            delete req.session.panelUser;
        }
    }

    return new RespuestaAPI(respuesta.status, respuesta.headers, contenido);
}

module.exports = {
    API_URL,
    fetch: fetchAPI,
    recordarPeticion
};
