# Fundación HUMANA IA · portal web

Portal de la Fundación HUMANA IA (en constitución), publicado en **PythonAnywhere** (cuenta `HumanaLatam`)
con una app Flask. Tiene una parte pública y un **panel privado** para la administración y el contador.

## Repositorios y ramas

| Dónde | Rama | Para qué |
|---|---|---|
| `humana-interno` (privado) | `web-v2` | Desarrollo. Lo que no está aprobado no se ve en GitHub público |
| `humana-web` (público) | `main` | Producción: lo que publica PythonAnywhere |

Cuando una versión se aprueba, se lleva de `interno/web-v2` a `origin/main` y en PythonAnywhere se hace
`git pull` + **Reload**. Los documentos y datos **nunca** van a ningún repositorio: viven en `~/humana-datos/`.

## Estructura

| Archivo | Contenido |
|---|---|
| `flask_app.py` | Rutas públicas, formulario de contacto y panel privado `/admin/` |
| `js/huma.js` | Huma, la guía conversacional de `/bienvenida/`: preguntas, respuestas (bloque `RESPUESTAS`), autoevaluación de 5 preguntas y registro dentro del chat. Respuestas escritas por el equipo, sin modelo de IA |
| `js/paises.js`, `js/mapa-latam.js` | Resúmenes y fichas por país; mapa interactivo de América Latina (fronteras de Natural Earth, dominio público, simplificadas) |
| `contenido.py` | Fichas de investigación y matriz del RTE (editar aquí para añadir publicaciones) |
| `templates/` | Páginas: `base.html` (encabezado y pie comunes), `inicio`, `fundacion`, `investigacion`, `privacidad`, `gracias` |
| `templates/admin/` | Panel privado: ingreso, inicio, transparencia, RTE, documentos, mensajes, auditoría |
| `gestionar_usuarios.py` | Crea y administra usuarios del panel |
| `exportar_contactos.py` | Exporta mensajes del formulario a CSV |
| `pruebas_portal.py` | Pruebas automáticas (`HUMANA_DEV=1 python3 pruebas_portal.py`) |
| `css/tokens.css` | Tokens de marca v1.1. **No editar aquí**: la fuente de verdad está en el repositorio privado |
| `css/site.css`, `css/admin.css` | Estilos del sitio y del panel |
| `logo/`, `img/` | Logos oficiales y fotos |

## Páginas

- **Públicas:** `/` · `/fundacion/` · `/investigacion/` · `/privacidad/` · `/registro/` (registro de interesados, código QR en `img/qr-registro.svg|png`) · `/bienvenida/` (Huma) · `/bienvenida/panorama/` · perfiles `/equipo/alejandra-montana/`, `/equipo/carolina-medina/` (con su sello RESPETO), `/equipo/martha-flores/`
- **Privadas** (requieren sesión; sin ella responden 404): `/admin/` · `/admin/transparencia/` ·
  `/admin/transparencia/rte/` · `/admin/documentos/` · `/admin/interesados/` · `/admin/perfiles/` · `/admin/mensajes/` ·
  `/admin/auditoria/` · `/admin/respaldo.zip`
- **Ingreso al panel:** `/admin/ingresar` (no está enlazado desde el sitio: guárdalo en favoritos)

## Datos privados (`~/humana-datos/`, fuera de Git)

| Archivo | Contenido |
|---|---|
| `contactos.db` | Mensajes, registro de documentos y auditoría |
| `documentos/<vigencia>/<categoría>/` | Los PDF subidos desde el panel |
| `usuarios.json` | Usuarios del panel con contraseñas cifradas |
| `clave_secreta` | Clave de sesión, generada sola en el primer arranque |

**Respaldo:** desde el panel, *Descargar respaldo completo (.zip)*. Hazlo periódicamente y guárdalo en tu
computador: en PythonAnywhere solo existe una copia.

## Usuarios del panel

En una consola Bash de PythonAnywhere:

```bash
python3 ~/humana-web/gestionar_usuarios.py crear alejandra --rol admin
python3 ~/humana-web/gestionar_usuarios.py crear contador --rol lector
python3 ~/humana-web/gestionar_usuarios.py crear carolina --rol aliada --perfil carolina-medina
python3 ~/humana-web/gestionar_usuarios.py crear martha --rol aliada --perfil martha-flores
python3 ~/humana-web/gestionar_usuarios.py permiso carolina --interesados si
python3 ~/humana-web/gestionar_usuarios.py listar
```

- `admin`: ve todo, sube documentos, cambia estados, lee mensajes y descarga el respaldo.
- `lector`: solo consulta transparencia, RTE y documentos. Pensado para el contador.
- `aliada`: solo edita los textos "Lo que hago" y "En qué estoy trabajando ahora" de su propio perfil.
  Se crea con `crear carolina --rol aliada --perfil carolina-medina`. La tarjeta con credenciales
  está en `templates/personas/<perfil>.html` y la mantiene la administradora.
- Permiso `--interesados si`: ver y hacer seguimiento a las personas registradas con el QR. La
  administradora siempre lo tiene; solo ella puede borrar datos. El WhatsApp se cambia en `contenido.py`.

## Publicar en PythonAnywhere

Primera vez: clonar en `~/humana-web`, crear la web app con **Manual configuration** y Python 3.13, y dejar
el archivo WSGI así:

```python
import sys
sys.path.insert(0, "/home/HumanaLatam/humana-web")
from flask_app import app as application
```

Activar **Force HTTPS** (obligatorio: las sesiones del panel solo viajan por HTTPS) y pulsar **Reload**.

Actualizar: `cd ~/humana-web && git pull` y **Reload**.

## Recordatorio: cuenta gratuita

La cuenta gratuita de PythonAnywhere se apaga si no se extiende cada 3 meses (botón *Run until 3 months
from today* en la pestaña *Web*). Pon un recordatorio en tu calendario. Al pasar a un plan de pago y
registrar el dominio propio, el código no cambia.
