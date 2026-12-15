//JAVASCRIPT DE vistas/trabajador/registrarLlegadaQR.ejs (EN UN ARCHIVO APARTE: LA CSP NO PERMITE SCRIPTS EN LÍNEA)
// CREAR EL LECTOR QR
const lector = new Html5Qrcode("lectorQR");
//RECUPERAR LOS ELEMENTOS HTML
const botonIniciar = document.getElementById('iniciarCamara');
const botonDetener = document.getElementById('detenerCamara');
const mensaje = document.getElementById('mensaje');
//INDICAR SI EL LECTOR ESTA ACTIVO
let camaraActiva = false;
let qrProcesado = false;
//ACTIVAR LA CAMARA
botonIniciar.addEventListener('click', async () => {
    if (camaraActiva) {
        return;
    }
    try {
        mensaje.textContent = 'Iniciando cámara...';
        const camaras = await Html5Qrcode.getCameras();
        if (!camaras || camaras.length === 0) {
            mensaje.textContent = 'No se ha detectado ninguna cámara.';
            return;
        }
        mensaje.textContent = 'Cámara detectada: ' + camaras[0].label;
        await lector.start(
            camaras[0].id,
            { fps: 10, qrbox: { width: 250, height: 250 } },
            // CUANDO SE DETECTA UN QR
            async (textoQR) => {
                mensaje.textContent = 'QR detectado. Preparando envío...';
                //EVITAR PROCESAR EL MISMO QR VARIAS VECES
                if (qrProcesado) {
                    return;
                }
                qrProcesado = true;
                // GUARDAR EL CONTENIDO DEL QR
                document.getElementById('qr').value = textoQR;
                mensaje.textContent = 'QR guardado. Deteniendo cámara...';
                try {
                    await lector.stop();
                    camaraActiva = false;
                } catch (error) {
                }

                //ENVIAR EL FORMULARIO
                mensaje.textContent = 'Enviando QR al servidor...';
                document.getElementById('formularioQR').submit();
            },
            //IGNORAR LOS ERRORES DE LECTURA
            (errorLectura) => {
            }
        );
        camaraActiva = true;
        mensaje.textContent = 'Cámara activa. Enfoca el código QR del cliente.';
    } catch (error) {
        mensaje.textContent = 'Error al activar la cámara: ' + String(error);
    }
});
//DETENER LA CAMARA MANUALMENTE
botonDetener.addEventListener('click', async () => {
    if (camaraActiva) {
        await lector.stop();
        camaraActiva = false;
        mensaje.textContent = 'Cámara detenida.';
    }
});
