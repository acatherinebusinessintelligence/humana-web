"""Fundación HUMANA IA · portal web para PythonAnywhere.

Público:  /, /fundacion/, /investigacion/, /privacidad/, formulario POST /contacto
Privado:  /admin/...  (transparencia, RTE, documentos, mensajes, auditoría, respaldo)

Todo lo privado vive FUERA del repositorio, en ~/humana-datos/ (o HUMANA_DATOS):
    contactos.db      mensajes, documentos (metadatos) y auditoría
    documentos/       los PDF, organizados por vigencia y categoría
    usuarios.json     usuarios del panel con contraseñas cifradas (gestionar_usuarios.py)
    clave_secreta     clave de sesión generada en el primer arranque

Sin sesión iniciada, todas las rutas /admin/ responden 404 (salvo la de ingreso).
"""

import hmac
import io
import json
import os
import re
import secrets
import sqlite3
import time
import zipfile
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from functools import wraps
from pathlib import Path

from flask import (Flask, abort, jsonify, redirect, render_template, request,
                   send_file, send_from_directory, session, url_for)
from werkzeug.security import check_password_hash
from werkzeug.utils import secure_filename

import contenido

RAIZ = Path(__file__).resolve().parent
DATOS = Path(os.environ.get("HUMANA_DATOS", Path.home() / "humana-datos"))
BASE = DATOS / "contactos.db"
DOCS = DATOS / "documentos"
USUARIOS = DATOS / "usuarios.json"
DESARROLLO = os.environ.get("HUMANA_DEV") == "1"

CARPETAS = {"css", "logo", "img", "js"}
INTERESES = {
    "Cursos cortos certificados",
    "Talleres para mi equipo",
    "Consultoría",
    "HUMANA Radar",
    "Alianzas e impacto social",
}
CORREO_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
LIMITE_CONTACTO_HORA = 5
LIMITE_REGISTRO_HORA = 10
ORIGEN_RE = re.compile(r"^[a-z0-9-]{1,40}$")
ESTADOS_INTERESADO = ["nuevo", "contactado", "en conversación", "descartado"]
LIMITE_INGRESO_15MIN = 5
MAX_CONTACTO = 32 * 1024
MAX_PDF = 20 * 1024 * 1024
CATEGORIAS_DOC = {c[0]: c for c in contenido.CATEGORIAS_DOC}


def _clave_secreta():
    DATOS.mkdir(parents=True, exist_ok=True)
    f = DATOS / "clave_secreta"
    if not f.exists():
        f.write_text(secrets.token_hex(32))
        os.chmod(f, 0o600)
    return f.read_text().strip()


app = Flask(__name__, static_folder=None, template_folder=str(RAIZ / "templates"))
app.config.update(
    SECRET_KEY=_clave_secreta(),
    MAX_CONTENT_LENGTH=MAX_PDF + 64 * 1024,
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=not DESARROLLO,
    PERMANENT_SESSION_LIFETIME=timedelta(hours=8),
)


# ---------------------------------------------------------------- base de datos

@contextmanager
def conexion():
    """Abre la base, confirma los cambios al salir y SIEMPRE cierra la conexión."""
    con = _abrir()
    try:
        with con:
            yield con
    finally:
        con.close()


def _abrir():
    DATOS.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(BASE)
    con.row_factory = sqlite3.Row
    con.executescript(
        """CREATE TABLE IF NOT EXISTS contactos (
            id INTEGER PRIMARY KEY AUTOINCREMENT, fecha_utc TEXT NOT NULL, nombre TEXT NOT NULL,
            organizacion TEXT, correo TEXT NOT NULL, interes TEXT, mensaje TEXT,
            autorizacion INTEGER NOT NULL, ip TEXT);
        CREATE TABLE IF NOT EXISTS documentos (
            id INTEGER PRIMARY KEY AUTOINCREMENT, fecha_utc TEXT NOT NULL, vigencia INTEGER NOT NULL,
            categoria TEXT NOT NULL, titulo TEXT NOT NULL, version INTEGER NOT NULL,
            estado TEXT NOT NULL, archivo TEXT NOT NULL, tamano INTEGER NOT NULL,
            subido_por TEXT NOT NULL, nota TEXT, publicado_utc TEXT);
        CREATE TABLE IF NOT EXISTS interesados (
            id INTEGER PRIMARY KEY AUTOINCREMENT, fecha_utc TEXT NOT NULL, actualizado_utc TEXT NOT NULL,
            nombre TEXT NOT NULL, correo TEXT NOT NULL UNIQUE, organizacion TEXT, intereses TEXT,
            origen TEXT, autorizacion INTEGER NOT NULL, ip TEXT,
            estado TEXT NOT NULL DEFAULT 'nuevo', nota TEXT);
        CREATE TABLE IF NOT EXISTS perfiles (
            slug TEXT PRIMARY KEY, en_sus_palabras TEXT, ahora TEXT, visible INTEGER NOT NULL DEFAULT 1,
            actualizado_utc TEXT, actualizado_por TEXT);
        CREATE TABLE IF NOT EXISTS auditoria (
            id INTEGER PRIMARY KEY AUTOINCREMENT, fecha_utc TEXT NOT NULL, usuario TEXT,
            accion TEXT NOT NULL, detalle TEXT, ip TEXT);"""
    )
    _migrar(con)
    return con


# Columnas añadidas después de la primera versión. Se agregan solas a bases ya existentes.
COLUMNAS_NUEVAS = {"contactos": [("telefono", "TEXT")], "interesados": [("telefono", "TEXT"), ("perfil", "TEXT"), ("pais", "TEXT"), ("diagnostico", "TEXT")]}
PERFILES_HUMA = {"pyme": "Pyme u organización", "empresa": "Empresa", "publico": "Sector público",
                 "academia": "Docente o estudiante", "curiosidad": "Curiosidad"}


def _migrar(con):
    for tabla, columnas in COLUMNAS_NUEVAS.items():
        existentes = {r[1] for r in con.execute(f"PRAGMA table_info({tabla})")}
        for nombre, tipo in columnas:
            if nombre not in existentes:
                con.execute(f"ALTER TABLE {tabla} ADD COLUMN {nombre} {tipo}")
    con.commit()


TELEFONO_RE = re.compile(r"^\+?[0-9 ()-]{7,20}$")


def leer_telefono(valor):
    """Devuelve (telefono, valido). Vacío es válido: el campo es opcional."""
    valor = " ".join(valor.split())[:25]
    if not valor:
        return "", True
    return valor, bool(TELEFONO_RE.match(valor)) and sum(c.isdigit() for c in valor) >= 7


def enlace_whatsapp(telefono):
    """wa.me necesita solo dígitos con indicativo. Un celular colombiano de 10 dígitos recibe el 57."""
    digitos = "".join(c for c in (telefono or "") if c.isdigit())
    if len(digitos) == 10 and digitos.startswith("3"):
        digitos = "57" + digitos
    return "https://wa.me/" + digitos if len(digitos) >= 8 else ""


app.jinja_env.globals["enlace_whatsapp"] = enlace_whatsapp


def ahora():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def ip_cliente():
    return request.headers.get("X-Real-IP", request.remote_addr or "")


def auditar(accion, detalle="", usuario=None):
    with conexion() as con:
        con.execute(
            "INSERT INTO auditoria (fecha_utc, usuario, accion, detalle, ip) VALUES (?, ?, ?, ?, ?)",
            (ahora(), usuario or session.get("usuario"), accion, detalle[:500], ip_cliente()),
        )


# ---------------------------------------------------------------- límites simples por IP

_marcas = {}


def excede_limite(clave, maximo, ventana):
    t = time.time()
    recientes = [m for m in _marcas.get(clave, []) if t - m < ventana]
    _marcas[clave] = recientes
    if len(recientes) >= maximo:
        return True
    recientes.append(t)
    return False


# ---------------------------------------------------------------- sesión y permisos

def cargar_usuarios():
    if not USUARIOS.exists():
        return {}
    return json.loads(USUARIOS.read_text())


def token_csrf():
    if "csrf" not in session:
        session["csrf"] = secrets.token_urlsafe(32)
    return session["csrf"]


app.jinja_env.globals["token_csrf"] = token_csrf


def validar_csrf():
    enviado = request.form.get("csrf", "")
    if not enviado or not hmac.compare_digest(enviado, session.get("csrf", "")):
        abort(400)


GESTION = ("admin", "lector")  # quienes ven transparencia, RTE y documentos


def requiere_sesion(*roles):
    """Sin sesión: 404 (la ruta 'no existe'). Con sesión pero sin un rol permitido: 403.
    Sin roles indicados, basta con haber ingresado."""
    def decorador(f):
        @wraps(f)
        def envoltura(*args, **kwargs):
            if "usuario" not in session:
                abort(404)
            if roles and session.get("rol") not in roles:
                abort(403)
            return f(*args, **kwargs)
        return envoltura
    return decorador


def requiere_interesados(f):
    """Ver interesados: administradora o usuarios con el permiso 'interesados'. Sin sesión: 404."""
    @wraps(f)
    def envoltura(*args, **kwargs):
        if "usuario" not in session:
            abort(404)
        if not session.get("interesados"):
            abort(403)
        return f(*args, **kwargs)
    return envoltura


@app.context_processor
def contexto_admin():
    return {"usuario_actual": session.get("usuario"), "rol_actual": session.get("rol"),
            "ve_interesados": session.get("interesados", False), "whatsapp": contenido.WHATSAPP}


# ---------------------------------------------------------------- páginas públicas

@app.get("/")
def inicio():
    return render_template("inicio.html")


@app.get("/fundacion/")
def fundacion():
    return render_template("fundacion.html")


@app.get("/investigacion/")
def investigacion():
    conteo = {}
    for f in contenido.FICHAS:
        conteo[f["categoria"]] = conteo.get(f["categoria"], 0) + 1
    return render_template(
        "investigacion.html", categorias=contenido.CATEGORIAS, fichas=contenido.FICHAS, conteo=conteo
    )


def leer_perfil(slug):
    with conexion() as con:
        fila = con.execute("SELECT * FROM perfiles WHERE slug=?", (slug,)).fetchone()
    return dict(fila) if fila else {"en_sus_palabras": "", "ahora": "", "visible": 1, "actualizado_utc": None}


@app.get("/equipo/<slug>/")
def perfil(slug):
    persona = contenido.PERSONAS.get(slug)
    if not persona:
        abort(404)
    propio = leer_perfil(slug)
    if not propio["visible"]:
        propio = {"en_sus_palabras": "", "ahora": "", "actualizado_utc": None}
    return render_template("perfil.html", slug=slug, persona=persona, propio=propio, en_perfil=True)


@app.get("/privacidad/")
def privacidad():
    return render_template("privacidad.html")


@app.get("/gracias/")
def gracias():
    return render_template("gracias.html")


# Direcciones de la versión anterior del sitio.
@app.get("/index.html")
def _viejo_inicio():
    return redirect("/", code=301)


@app.get("/privacidad.html")
def _vieja_privacidad():
    return redirect("/privacidad/", code=301)


@app.get("/gracias.html")
def _viejas_gracias():
    return redirect("/gracias/", code=301)


@app.get("/<carpeta>/<path:archivo>")
def estatico(carpeta, archivo):
    if carpeta not in CARPETAS:
        abort(404)
    return send_from_directory(RAIZ / carpeta, archivo)


def pagina_aviso(titulo, texto, codigo=400):
    return render_template("aviso.html", titulo=titulo, texto=texto), codigo


@app.post("/contacto")
def contacto():
    if (request.content_length or 0) > MAX_CONTACTO:
        abort(413)
    f = request.form
    if f.get("sitio_web"):  # campo trampa
        return redirect("/gracias/", code=303)

    nombre = f.get("nombre", "").strip()[:120]
    organizacion = f.get("organizacion", "").strip()[:160]
    correo = f.get("correo", "").strip()[:200]
    interes = f.get("interes", "").strip()
    mensaje = f.get("mensaje", "").strip()[:4000]
    telefono, tel_ok = leer_telefono(f.get("telefono", ""))

    if not nombre or not CORREO_RE.match(correo):
        return pagina_aviso("Revisa tus datos", "Necesitamos tu nombre y un correo válido para responderte.")
    if not tel_ok:
        return pagina_aviso("Revisa tu celular", "Escribe solo números, con el indicativo si estás fuera de Colombia (por ejemplo, +57 320 000 0000).")
    if f.get("autorizacion") != "si":
        return pagina_aviso(
            "Falta tu autorización",
            "Para responderte necesitamos que autorices el tratamiento de tus datos (Ley 1581 de 2012).",
        )
    if interes not in INTERESES:
        interes = ""
    if excede_limite("contacto:" + ip_cliente(), LIMITE_CONTACTO_HORA, 3600):
        return pagina_aviso("Vamos más despacio", "Recibimos varios mensajes seguidos. Intenta de nuevo en una hora.", 429)

    with conexion() as con:
        con.execute(
            "INSERT INTO contactos (fecha_utc, nombre, organizacion, correo, telefono, interes, mensaje, autorizacion, ip)"
            " VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)",
            (ahora(), nombre, organizacion, correo, telefono, interes, mensaje, ip_cliente()),
        )
    return redirect("/gracias/", code=303)


@app.get("/registro/")
def registro():
    origen = request.args.get("origen", "").strip().lower()
    return render_template("registro.html", origen=origen if ORIGEN_RE.match(origen) else "",
                           opciones=contenido.INTERESES_REGISTRO, paises=contenido.PAISES)


@app.post("/registro/")
def registro_enviar():
    if (request.content_length or 0) > MAX_CONTACTO:
        abort(413)
    f = request.form
    if f.get("sitio_web"):  # campo trampa
        if request.accept_mimetypes.best == "application/json":
            return jsonify(ok=True)
        return redirect("/bienvenida/?nuevo=1", code=303)
    nombre = f.get("nombre", "").strip()[:120]
    correo = f.get("correo", "").strip().lower()[:200]
    organizacion = f.get("organizacion", "").strip()[:160]
    validos = {clave for clave, _ in contenido.INTERESES_REGISTRO}
    intereses = ",".join(i for i in f.getlist("intereses") if i in validos)
    origen = f.get("origen", "").strip().lower()
    origen = origen if ORIGEN_RE.match(origen) else ""
    telefono, tel_ok = leer_telefono(f.get("telefono", ""))

    quiere_json = request.accept_mimetypes.best == "application/json"
    perfil = f.get("perfil", "")
    perfil = perfil if perfil in PERFILES_HUMA else ""
    pais = f.get("pais", "")
    pais = pais if pais in dict(contenido.PAISES) else ""
    diagnostico = " ".join(f.get("diagnostico", "").split())[:700]

    def aviso(titulo, texto, codigo=400):
        if quiere_json:
            return jsonify(ok=False, error=texto), codigo
        return render_template("aviso.html", titulo=titulo, texto=texto, volver="/registro/"), codigo

    if not nombre or not CORREO_RE.match(correo):
        return aviso("Revisa tus datos", "Necesitamos tu nombre y un correo válido.")
    if not tel_ok:
        return aviso("Revisa tu celular", "Escribe solo números, con el indicativo si estás fuera de Colombia (por ejemplo, +57 320 000 0000).")
    if f.get("autorizacion") != "si":
        return aviso("Falta tu autorización",
                     "Para contactarte necesitamos que autorices el tratamiento de tus datos (Ley 1581 de 2012).")
    if excede_limite("registro:" + ip_cliente(), LIMITE_REGISTRO_HORA, 3600):
        return aviso("Vamos más despacio", "Recibimos varios registros seguidos. Intenta de nuevo en una hora.", 429)

    t = ahora()
    with conexion() as con:
        con.execute(
            "INSERT INTO interesados (fecha_utc, actualizado_utc, nombre, correo, telefono, organizacion, intereses,"
            " origen, perfil, pais, diagnostico, autorizacion, ip) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)"
            " ON CONFLICT(correo) DO UPDATE SET actualizado_utc=excluded.actualizado_utc, nombre=excluded.nombre,"
            " telefono=COALESCE(NULLIF(excluded.telefono, ''), interesados.telefono),"
            " perfil=COALESCE(NULLIF(excluded.perfil, ''), interesados.perfil),"
            " pais=COALESCE(NULLIF(excluded.pais, ''), interesados.pais),"
            " diagnostico=COALESCE(NULLIF(excluded.diagnostico, ''), interesados.diagnostico),"
            " organizacion=COALESCE(NULLIF(excluded.organizacion, ''), interesados.organizacion),"
            " intereses=COALESCE(NULLIF(excluded.intereses, ''), interesados.intereses), autorizacion=1",
            (t, t, nombre, correo, telefono, organizacion, intereses, origen, perfil, pais, diagnostico, ip_cliente()),
        )
    if quiere_json:
        return jsonify(ok=True)
    return redirect("/bienvenida/?nuevo=1", code=303)


@app.get("/registro/gracias/")
def registro_gracias():
    return redirect("/bienvenida/?nuevo=1", code=301)


@app.get("/bienvenida/")
def bienvenida():
    return render_template("bienvenida.html", nuevo=request.args.get("nuevo") == "1")


@app.get("/bienvenida/panorama/")
def panorama():
    return render_template("panorama.html", revision=contenido.REVISION_BIENVENIDA)


# ---------------------------------------------------------------- panel privado

@app.route("/admin/ingresar", methods=["GET", "POST"])
def ingresar():
    error = None
    if request.method == "POST":
        validar_csrf()
        if excede_limite("ingreso:" + ip_cliente(), LIMITE_INGRESO_15MIN, 900):
            return render_template("admin/ingresar.html", error="Demasiados intentos. Espera 15 minutos."), 429
        usuario = request.form.get("usuario", "").strip().lower()
        clave = request.form.get("clave", "")
        datos = cargar_usuarios().get(usuario)
        if datos and check_password_hash(datos["hash"], clave):
            session.clear()
            session.permanent = True
            session["usuario"] = usuario
            session["rol"] = datos.get("rol", "lector")
            session["perfil"] = datos.get("perfil")
            session["interesados"] = datos.get("rol") == "admin" or bool(datos.get("interesados"))
            auditar("ingreso", usuario=usuario)
            if session["rol"] == "aliada":
                return redirect(url_for("editar_perfil", slug=session["perfil"]))
            return redirect(url_for("panel"))
        auditar("ingreso_fallido", detalle=usuario, usuario="-")
        error = "Usuario o contraseña incorrectos."
    return render_template("admin/ingresar.html", error=error)


@app.post("/admin/salir")
@requiere_sesion()
def salir():
    validar_csrf()
    auditar("salida")
    session.clear()
    return redirect("/")


@app.get("/admin/")
@requiere_sesion()
def panel():
    if session.get("rol") == "aliada":
        return redirect(url_for("editar_perfil", slug=session.get("perfil")))
    with conexion() as con:
        por_estado = {r["estado"]: r["n"] for r in con.execute("SELECT estado, COUNT(*) n FROM documentos GROUP BY estado")}
        mensajes = con.execute("SELECT COUNT(*) FROM contactos").fetchone()[0]
        recientes = con.execute("SELECT * FROM documentos ORDER BY id DESC LIMIT 5").fetchall()
        por_categoria = {r["categoria"]: r["n"] for r in con.execute(
            "SELECT categoria, COUNT(*) n FROM documentos WHERE estado IN ('validado', 'publicado') GROUP BY categoria")}
    pendientes_rte = [m for m in contenido.RTE_MATRIZ if not por_categoria.get(m[2])]
    return render_template(
        "admin/panel.html", por_estado=por_estado, mensajes=mensajes, recientes=recientes,
        pendientes_rte=len(pendientes_rte), total_rte=len(contenido.RTE_MATRIZ), estados=contenido.ESTADOS_DOC,
        categorias=CATEGORIAS_DOC,
    )


def documentos_por(con, vigencia=None):
    sql, args = "SELECT * FROM documentos", []
    if vigencia:
        sql += " WHERE vigencia = ?"
        args.append(vigencia)
    sql += " ORDER BY vigencia DESC, categoria, titulo, version DESC"
    return con.execute(sql, args).fetchall()


def vigencias(con):
    return [r[0] for r in con.execute("SELECT DISTINCT vigencia FROM documentos ORDER BY vigencia DESC")]


@app.get("/admin/transparencia/")
@requiere_sesion(*GESTION)
def transparencia():
    vig = request.args.get("vigencia", type=int)
    with conexion() as con:
        docs = documentos_por(con, vig)
        lista_vig = vigencias(con)
    agrupados = {c[0]: [] for c in contenido.CATEGORIAS_DOC}
    for d in docs:
        agrupados.setdefault(d["categoria"], []).append(d)
    return render_template(
        "admin/transparencia.html", categorias=contenido.CATEGORIAS_DOC, agrupados=agrupados,
        vigencia=vig, vigencias=lista_vig,
    )


@app.get("/admin/transparencia/rte/")
@requiere_sesion(*GESTION)
def rte():
    with conexion() as con:
        por_categoria = {}
        for d in con.execute("SELECT * FROM documentos WHERE estado != 'archivado' ORDER BY vigencia DESC, id DESC"):
            por_categoria.setdefault(d["categoria"], []).append(d)
    return render_template("admin/rte.html", matriz=contenido.RTE_MATRIZ, por_categoria=por_categoria, categorias=CATEGORIAS_DOC)


@app.get("/admin/documentos/")
@requiere_sesion(*GESTION)
def documentos():
    with conexion() as con:
        docs = documentos_por(con)
    return render_template(
        "admin/documentos.html", docs=docs, categorias=contenido.CATEGORIAS_DOC, estados=contenido.ESTADOS_DOC,
        anio=datetime.now().year, error=request.args.get("error"), ok=request.args.get("ok"),
    )


@app.post("/admin/documentos/")
@requiere_sesion("admin")
def subir_documento():
    validar_csrf()
    archivo = request.files.get("archivo")
    titulo = request.form.get("titulo", "").strip()[:200]
    categoria = request.form.get("categoria", "")
    nota = request.form.get("nota", "").strip()[:500]
    try:
        vigencia = int(request.form.get("vigencia", ""))
    except ValueError:
        vigencia = 0

    def error(msg):
        return redirect(url_for("documentos", error=msg), code=303)

    if not titulo or categoria not in CATEGORIAS_DOC or not 2000 <= vigencia <= 2100:
        return error("Revisa título, categoría y vigencia.")
    if not archivo or not archivo.filename.lower().endswith(".pdf"):
        return error("Solo se aceptan archivos PDF.")
    datos = archivo.read()
    if not datos.startswith(b"%PDF"):
        return error("El archivo no parece un PDF válido.")

    carpeta = DOCS / str(vigencia) / categoria
    carpeta.mkdir(parents=True, exist_ok=True)
    nombre = datetime.now().strftime("%Y%m%d-%H%M%S-") + (secure_filename(archivo.filename) or "documento.pdf")
    (carpeta / nombre).write_bytes(datos)
    ruta_rel = f"{vigencia}/{categoria}/{nombre}"

    with conexion() as con:
        previa = con.execute(
            "SELECT MAX(version) FROM documentos WHERE vigencia=? AND categoria=? AND titulo=?",
            (vigencia, categoria, titulo),
        ).fetchone()[0]
        version = (previa or 0) + 1
        con.execute(
            "INSERT INTO documentos (fecha_utc, vigencia, categoria, titulo, version, estado, archivo, tamano, subido_por, nota)"
            " VALUES (?, ?, ?, ?, ?, 'borrador', ?, ?, ?, ?)",
            (ahora(), vigencia, categoria, titulo, version, ruta_rel, len(datos), session["usuario"], nota),
        )
    auditar("subida", f"{ruta_rel} (v{version})")
    return redirect(url_for("documentos", ok=f"Documento guardado como borrador (versión {version})."), code=303)


@app.post("/admin/documentos/<int:doc_id>/estado")
@requiere_sesion("admin")
def cambiar_estado(doc_id):
    validar_csrf()
    estado = request.form.get("estado")
    if estado not in contenido.ESTADOS_DOC:
        abort(400)
    with conexion() as con:
        doc = con.execute("SELECT * FROM documentos WHERE id=?", (doc_id,)).fetchone()
        if not doc:
            abort(404)
        publicado = ahora() if estado == "publicado" else doc["publicado_utc"]
        con.execute("UPDATE documentos SET estado=?, publicado_utc=? WHERE id=?", (estado, publicado, doc_id))
    auditar("estado", f"documento {doc_id}: {doc['estado']} → {estado}")
    volver = request.form.get("volver", "")
    if not volver.startswith("/admin/") or "//" in volver:
        volver = url_for("documentos")
    return redirect(volver, code=303)


@app.get("/admin/documentos/<int:doc_id>/descargar")
@requiere_sesion(*GESTION)
def descargar(doc_id):
    with conexion() as con:
        doc = con.execute("SELECT * FROM documentos WHERE id=?", (doc_id,)).fetchone()
    if not doc:
        abort(404)
    ruta = (DOCS / doc["archivo"]).resolve()
    if DOCS.resolve() not in ruta.parents or not ruta.exists():
        abort(404)
    auditar("descarga", doc["archivo"])
    return send_file(ruta, mimetype="application/pdf", as_attachment=False, download_name=ruta.name)


def puede_editar(slug):
    return session.get("rol") == "admin" or (session.get("rol") == "aliada" and session.get("perfil") == slug)


@app.route("/admin/perfil/<slug>/", methods=["GET", "POST"])
@requiere_sesion("admin", "aliada")
def editar_perfil(slug):
    persona = contenido.PERSONAS.get(slug)
    if not persona or not puede_editar(slug):
        abort(404)
    guardado = False
    if request.method == "POST":
        validar_csrf()
        palabras = request.form.get("en_sus_palabras", "").replace("\r\n", "\n").strip()[: contenido.MAX_PALABRAS]
        ahora_txt = request.form.get("ahora", "").replace("\r\n", "\n").strip()[: contenido.MAX_AHORA]
        visible = 1 if request.form.get("visible") == "si" else 0
        with conexion() as con:
            con.execute(
                "INSERT INTO perfiles (slug, en_sus_palabras, ahora, visible, actualizado_utc, actualizado_por)"
                " VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(slug) DO UPDATE SET en_sus_palabras=excluded.en_sus_palabras,"
                " ahora=excluded.ahora, visible=excluded.visible, actualizado_utc=excluded.actualizado_utc,"
                " actualizado_por=excluded.actualizado_por",
                (slug, palabras, ahora_txt, visible, ahora(), session["usuario"]),
            )
        auditar("perfil", f"{slug}: {len(palabras)} + {len(ahora_txt)} caracteres, visible={visible}")
        guardado = True
    return render_template(
        "admin/perfil.html", slug=slug, persona=persona, propio=leer_perfil(slug), guardado=guardado,
        max_palabras=contenido.MAX_PALABRAS, max_ahora=contenido.MAX_AHORA,
    )


@app.get("/admin/perfiles/")
@requiere_sesion("admin")
def perfiles():
    return render_template("admin/perfiles.html", personas=contenido.PERSONAS,
                           propios={s: leer_perfil(s) for s in contenido.PERSONAS})


def _filtro_interesados():
    estado = request.args.get("estado", "")
    return estado if estado in ESTADOS_INTERESADO else ""


@app.get("/admin/interesados/")
@requiere_interesados
def interesados():
    estado = _filtro_interesados()
    with conexion() as con:
        sql, args = "SELECT * FROM interesados", []
        if estado:
            sql += " WHERE estado = ?"
            args.append(estado)
        filas = con.execute(sql + " ORDER BY id DESC", args).fetchall()
        conteo = {r["estado"]: r["n"] for r in con.execute("SELECT estado, COUNT(*) n FROM interesados GROUP BY estado")}
    etiquetas = dict(contenido.INTERESES_REGISTRO)
    return render_template("admin/interesados.html", filas=filas, estado=estado, estados=ESTADOS_INTERESADO,
                           conteo=conteo, etiquetas=etiquetas, perfiles=PERFILES_HUMA, paises=dict(contenido.PAISES))


@app.post("/admin/interesados/<int:iid>")
@requiere_interesados
def actualizar_interesado(iid):
    validar_csrf()
    estado = request.form.get("estado")
    nota = request.form.get("nota", "").strip()[:500]
    if estado not in ESTADOS_INTERESADO:
        abort(400)
    with conexion() as con:
        if not con.execute("SELECT 1 FROM interesados WHERE id=?", (iid,)).fetchone():
            abort(404)
        con.execute("UPDATE interesados SET estado=?, nota=? WHERE id=?", (estado, nota, iid))
    auditar("interesado", f"{iid}: {estado}")
    return redirect(url_for("interesados", estado=request.form.get("filtro") or None) + f"#i{iid}", code=303)


@app.post("/admin/interesados/<int:iid>/borrar")
@requiere_sesion("admin")
def borrar_interesado(iid):
    """Supresión de datos a solicitud del titular (Ley 1581)."""
    validar_csrf()
    with conexion() as con:
        con.execute("DELETE FROM interesados WHERE id=?", (iid,))
    auditar("interesado_borrado", str(iid))
    return redirect(url_for("interesados"), code=303)


@app.get("/admin/interesados/interesados.csv")
@requiere_interesados
def interesados_csv():
    import csv
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["id", "fecha_registro_utc", "nombre", "correo", "telefono", "pais", "organizacion", "perfil", "intereses", "diagnostico", "origen", "estado", "nota"])
    etiquetas = dict(contenido.INTERESES_REGISTRO)
    with conexion() as con:
        for r in con.execute("SELECT * FROM interesados ORDER BY id"):
            intereses = "; ".join(etiquetas.get(i, i) for i in (r["intereses"] or "").split(",") if i)
            w.writerow([r["id"], r["fecha_utc"], r["nombre"], r["correo"], r["telefono"],
                        dict(contenido.PAISES).get(r["pais"] or "", ""), r["organizacion"],
                        PERFILES_HUMA.get(r["perfil"] or "", ""), intereses, r["diagnostico"],
                        r["origen"], r["estado"], r["nota"]])
    auditar("interesados_csv")
    datos = ("\ufeff" + buf.getvalue()).encode("utf-8")
    return send_file(io.BytesIO(datos), mimetype="text/csv", as_attachment=True,
                     download_name="interesados-" + datetime.now().strftime("%Y%m%d") + ".csv")


@app.get("/admin/interesados/qr/")
@requiere_interesados
def interesados_qr():
    return render_template("admin/qr.html")


@app.get("/admin/mensajes/")
@requiere_sesion("admin")
def mensajes():
    with conexion() as con:
        filas = con.execute("SELECT * FROM contactos ORDER BY id DESC LIMIT 500").fetchall()
    return render_template("admin/mensajes.html", filas=filas)


@app.get("/admin/auditoria/")
@requiere_sesion("admin")
def auditoria():
    with conexion() as con:
        filas = con.execute("SELECT * FROM auditoria ORDER BY id DESC LIMIT 300").fetchall()
    return render_template("admin/auditoria.html", filas=filas)


@app.get("/admin/respaldo.zip")
@requiere_sesion("admin")
def respaldo():
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        if BASE.exists():
            z.write(BASE, "contactos.db")
        if DOCS.exists():
            for p in DOCS.rglob("*"):
                if p.is_file():
                    z.write(p, "documentos/" + str(p.relative_to(DOCS)))
    buf.seek(0)
    auditar("respaldo")
    nombre = "humana-respaldo-" + datetime.now().strftime("%Y%m%d") + ".zip"
    return send_file(buf, mimetype="application/zip", as_attachment=True, download_name=nombre)


# ---------------------------------------------------------------- cabeceras

@app.after_request
def cabeceras(resp):
    resp.headers.setdefault("X-Content-Type-Options", "nosniff")
    resp.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    resp.headers.setdefault("X-Frame-Options", "DENY")
    if request.path.startswith("/admin"):
        resp.headers["Cache-Control"] = "no-store"
        resp.headers["X-Robots-Tag"] = "noindex, nofollow"
    return resp


if __name__ == "__main__":
    app.run(debug=True)
