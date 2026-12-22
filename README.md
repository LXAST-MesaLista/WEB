# MesaLista · web

Web de clientes y panel del restaurante de MesaLista, hecha con **Node.js, Express y
plantillas EJS**, detrás de **nginx**. No tiene base de datos: todo lo pide al servidor
por su API `/api/v1`.

La web se desarrolló aparte, en el repositorio de Miguel Martorell
[maikimartorell/WebMesalista](https://github.com/maikimartorell/WebMesalista), y
después se integró en este repositorio.

| Parte | Repositorio |
|---|---|
| API REST, base de datos y nginx | [Servidor](https://github.com/LXAST-MesaLista/Servidor) |
| Web de clientes y panel del restaurante | [WEB](https://github.com/LXAST-MesaLista/WEB) |
| App Android de los clientes | [App-Android-Antonio](https://github.com/LXAST-MesaLista/App-Android-Antonio) |
| Despliegue automático | [despliegue-mesalista-ansible](https://github.com/LXAST-MesaLista/despliegue-mesalista-ansible) |

```
Navegador ──HTTPS──> nginx ──┬── /api/v1 ────> API (Node.js, 127.0.0.1:8091)
                             └── el resto ───> web (Node.js, 127.0.0.1:8092) ──(Bearer)──> API
```

## Páginas

| Zona | Qué se puede hacer |
|---|---|
| Clientes (`/`) | Registrarse, buscar mesa, reservar, cambiar o cancelar, ver el QR, vincular una reserva hecha por teléfono, pedir mesa para grupos y pagar la señal con PayPal |
| Personal (`/trabajador`) | Sala, reservas del día y exportarlas, llegada con QR o a mano, reservas en el local, clientes sin reserva, cambiar y unir mesas, grupos, bloqueos y cerrar el local |
| Administración (`/admin`) | Mesas y plano, horario y días cerrados, configuración general y PIN de cierre, estadísticas, clientes y personal |

## Instalar en el servidor

Con el [Servidor](https://github.com/LXAST-MesaLista/Servidor) ya instalado en la máquina de Azure:

```bash
git clone https://github.com/LXAST-MesaLista/WEB.git ~/MesaLista-web
cd ~/MesaLista-web && sudo bash despliegue/instalar.sh
```

**Actualizar:** `git pull` y volver a ejecutarlo. Los detalles, en
[docs/instalacion.md](docs/instalacion.md). Para instalar el servidor y la web con una
sola orden, usa [despliegue-mesalista-ansible](https://github.com/LXAST-MesaLista/despliegue-mesalista-ansible).

## Probar en local

Necesita Node.js 20 o posterior y la API en `http://127.0.0.1:8091`:

```bash
npm install
npm start                                          # http://127.0.0.1:8092
```

Sin `config/config.json` usa la API de `http://127.0.0.1:8091` y guarda las sesiones en
`sesiones/`. Para otra API: `API_URL=http://<máquina>:8091 npm start`.

## Seguridad

- El token de la API se queda en la sesión de la web: el navegador solo recibe una
  cookie `HttpOnly` y `SameSite=Lax` (`Secure` en el servidor), que cambia al iniciar sesión.
- Cada llamada a la API lleva la IP del navegador (`X-Forwarded-For`) y el protocolo
  (`X-Forwarded-Proto`): la API solo acepta lo que ha llegado por HTTPS.
- El proceso solo escucha en `127.0.0.1`, con un usuario propio sin privilegios.

## Carpetas

| Carpeta | Qué hay |
|---|---|
| `servidor.js` | Arranque: configuración, sesiones y rutas |
| `src/cliente/`, `src/trabajador/`, `src/admin/` | Las rutas de cada zona (`APIcliente.js`, `APItrabajador.js`, `APIadmin.js`) y una función por llamada a la API |
| `src/conexionAPI.js` | Dirección de la API y cabeceras de cada llamada |
| `vistas/` | Plantillas EJS de cada zona |
| `css/`, `imagenes/` | Estilos, logo y fotos |
| `config/` | `config.example.json` (`config.json` no se sube a Git) |
| `despliegue/`, `bin/` | Instalador, nginx, systemd y el script que crea `config.json` |

## Documentación

| Documento | Qué explica |
|---|---|
| [instalacion.md](docs/instalacion.md) | Instalar la web en Azure, paso a paso |
| [manual-base-de-datos.md](docs/manual-base-de-datos.md) | Cómo se conecta el servidor con PostgreSQL |
| [integracion-tecnologias.md](docs/integracion-tecnologias.md) | Todas las tecnologías del proyecto, con diagramas |
