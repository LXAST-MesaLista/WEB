# MesaLista · web

Web de clientes y panel del restaurante de MesaLista, hecha con **Node.js,
plantillas EJS y Bootstrap 5.3**, detrás de **nginx**. No tiene base de datos: todo
lo pide al servidor por su API `/api/v1`.

| Parte | Repositorio |
|---|---|
| API REST, base de datos y nginx | [Servidor](https://github.com/LXAST-MesaLista/Servidor) |
| Web de clientes y panel del restaurante | [WEB](https://github.com/LXAST-MesaLista/WEB) |
| App Android de los clientes | [App-Android-Antonio](https://github.com/LXAST-MesaLista/App-Android-Antonio) |
| Despliegue automático | [despliegue-mesalista-ansible](https://github.com/LXAST-MesaLista/despliegue-mesalista-ansible) |

```
Navegador ──HTTPS──> nginx ──┬── /assets ────> archivos de publico/
                             ├── /api/v1 ────> API (Node.js, 127.0.0.1:8091)
                             └── el resto ───> web (Node.js, 127.0.0.1:8092) ──(Bearer)──> API
```

## Páginas

| Zona | Qué se puede hacer |
|---|---|
| Clientes (`/`) | Registrarse, buscar mesa, reservar, cambiar o cancelar, ver el QR, pagar la señal con PayPal y pedir mesa para grupos |
| Panel (`/panel`) | Sala y plano en directo, agenda, llegada con QR, reservas en el local, clientes sin reserva, unir mesas, grupos y bloqueos |
| Administración (`/panel/admin/…`) | Mesas y plano, clientes, estadísticas, horario, parámetros y personal |

La lista completa, con los archivos de cada página, en [docs/paginas.md](docs/paginas.md).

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

Necesita Node.js 20.11 o posterior y la API en `http://127.0.0.1:8091`:

```bash
npm install
cp config/config.example.json config/config.json   # y poner "https": false y "sesiones": { "carpeta": "sesiones" }
npm start                                          # http://127.0.0.1:8092
```

## Seguridad

- El token de la API se queda en la sesión de la web: el navegador solo recibe una
  cookie `HttpOnly`, `Secure` y `SameSite=Lax`.
- Solo HTTPS, token CSRF en cada formulario, CSP sin código en línea y páginas sin caché.
- El proceso solo escucha en `127.0.0.1`, con un usuario propio sin privilegios.

## Carpetas

| Carpeta | Qué hay |
|---|---|
| `src/` | `servidor.js` (arranque), `app.js`, `rutas.js`, `paginas/` (lo que hace cada página) y `lib/` |
| `vistas/` | Plantillas EJS; `base.ejs` es el diseño común |
| `publico/assets/` | CSS, JavaScript, Bootstrap, librerías e icono |
| `config/` | `config.example.json` (`config.json` no se sube a Git) |
| `despliegue/` | Instalador, nginx y systemd |

## Documentación

| Documento | Qué explica |
|---|---|
| [instalacion.md](docs/instalacion.md) | Instalar la web en Azure, paso a paso |
| [paginas.md](docs/paginas.md) | Qué archivo cambiar para cada página |
| [manual-estilo.md](docs/manual-estilo.md) | Cambiar colores, letra, textos e imágenes |
| [manual-desarrollo.md](docs/manual-desarrollo.md) | Programar páginas y formularios, con un ejemplo completo |
| [manual-rutas.md](docs/manual-rutas.md) | Cómo funcionan las rutas de la web y de la API |
| [manual-base-de-datos.md](docs/manual-base-de-datos.md) | Cómo se conecta el servidor con PostgreSQL |
| [integracion-tecnologias.md](docs/integracion-tecnologias.md) | Todas las tecnologías del proyecto, con diagramas |
