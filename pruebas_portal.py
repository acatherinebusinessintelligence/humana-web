"""Pruebas del portal. Ejecutar:  HUMANA_DEV=1 python3 pruebas_portal.py
Usa una carpeta de datos temporal: no toca ~/humana-datos."""

import io
import json
import os
import re
import sqlite3
import tempfile
import unittest
import zipfile

TMP = tempfile.mkdtemp()
os.environ["HUMANA_DATOS"] = TMP
os.environ["HUMANA_DEV"] = "1"

from werkzeug.security import generate_password_hash  # noqa: E402

with open(os.path.join(TMP, "usuarios.json"), "w") as f:
    json.dump({
        "alejandra": {"rol": "admin", "hash": generate_password_hash("clave-admin-segura")},
        "contador": {"rol": "lector", "hash": generate_password_hash("clave-lector-segura")},
        "carolina": {"rol": "aliada", "perfil": "carolina-medina", "hash": generate_password_hash("clave-aliada-segura")},
        "carolina2": {"rol": "aliada", "perfil": "carolina-medina", "interesados": True, "hash": generate_password_hash("clave-aliada-segura")},
    }, f)

import flask_app  # noqa: E402

PDF = b"%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF"


def csrf(c, url):
    html = c.get(url).get_data(as_text=True)
    return re.search(r'name="csrf" value="([^"]+)"', html).group(1)


def ingresar(c, usuario, clave):
    t = csrf(c, "/admin/ingresar")
    return c.post("/admin/ingresar", data={"csrf": t, "usuario": usuario, "clave": clave})


class Publico(unittest.TestCase):
    def setUp(self):
        self.c = flask_app.app.test_client()

    def test_paginas(self):
        for url in ["/", "/fundacion/", "/investigacion/", "/privacidad/", "/gracias/",
                    "/css/site.css", "/css/admin.css", "/logo/humana-icono.svg", "/img/martha.webp"]:
            self.assertEqual(self.c.get(url).status_code, 200, url)

    def test_contenido_clave(self):
        inicio = self.c.get("/").get_data(as_text=True)
        self.assertIn("Fundación HUMANA IA", inicio)
        self.assertIn("Fundadora y representante legal", inicio)
        self.assertEqual(inicio.count("Cocreadora de HUMANA"), 2)
        self.assertEqual(inicio.count("Aliada estratégica"), 1)
        self.assertIn("Equipo fundador del proyecto", inicio)
        self.assertNotIn("/admin", inicio)  # ningún enlace público al panel
        self.assertIn("En constitución", self.c.get("/fundacion/").get_data(as_text=True))
        self.assertIn("10.5281/zenodo.22285253", self.c.get("/investigacion/").get_data(as_text=True))

    def test_redirecciones_antiguas(self):
        self.assertEqual(self.c.get("/privacidad.html").headers["Location"], "/privacidad/")
        self.assertEqual(self.c.get("/index.html").headers["Location"], "/")

    def test_bloquea_archivos_internos(self):
        for url in ["/flask_app.py", "/contenido.py", "/README.md", "/.git/config",
                    "/templates/base.html", "/css/../flask_app.py", "/usuarios.json"]:
            self.assertEqual(self.c.get(url).status_code, 404, url)

    def test_formulario(self):
        ok = dict(nombre="Ana", correo="ana@ejemplo.co", interes="Consultoría", mensaje="Hola", autorizacion="si")
        r = self.c.post("/contacto", data=ok, environ_base={"REMOTE_ADDR": "10.0.0.1"})
        self.assertEqual((r.status_code, r.headers["Location"]), (303, "/gracias/"))
        self.assertEqual(self.c.post("/contacto", data={**ok, "autorizacion": ""}, environ_base={"REMOTE_ADDR": "10.0.0.2"}).status_code, 400)
        self.assertEqual(self.c.post("/contacto", data={**ok, "mensaje": "x" * 40000}, environ_base={"REMOTE_ADDR": "10.0.0.3"}).status_code, 413)


class Privado(unittest.TestCase):
    def setUp(self):
        flask_app._marcas.clear()
        self.c = flask_app.app.test_client()

    def test_sin_sesion_todo_es_404(self):
        for url in ["/admin/", "/admin/transparencia/", "/admin/transparencia/rte/", "/admin/documentos/",
                    "/admin/mensajes/", "/admin/auditoria/", "/admin/respaldo.zip", "/admin/documentos/1/descargar"]:
            self.assertEqual(self.c.get(url).status_code, 404, url)
        self.assertEqual(self.c.get("/admin/ingresar").status_code, 200)

    def test_clave_incorrecta_y_limite(self):
        r = ingresar(self.c, "alejandra", "mala")
        self.assertIn("incorrectos", r.get_data(as_text=True))
        for _ in range(5):
            r = ingresar(self.c, "alejandra", "mala")
        self.assertEqual(r.status_code, 429)

    def test_csrf_obligatorio(self):
        r = self.c.post("/admin/ingresar", data={"usuario": "alejandra", "clave": "clave-admin-segura"})
        self.assertEqual(r.status_code, 400)

    def test_flujo_admin(self):
        self.assertEqual(ingresar(self.c, "alejandra", "clave-admin-segura").status_code, 302)
        for url in ["/admin/", "/admin/transparencia/", "/admin/transparencia/rte/", "/admin/documentos/",
                    "/admin/mensajes/", "/admin/auditoria/"]:
            self.assertEqual(self.c.get(url).status_code, 200, url)
        t = csrf(self.c, "/admin/documentos/")
        base = {"csrf": t, "titulo": "Estatutos", "categoria": "juridica", "vigencia": "2026"}
        # no-PDF rechazado
        r = self.c.post("/admin/documentos/", data={**base, "archivo": (io.BytesIO(b"hola"), "x.pdf")},
                        content_type="multipart/form-data")
        self.assertIn("error=", r.headers["Location"])
        # dos versiones
        for _ in range(2):
            r = self.c.post("/admin/documentos/", data={**base, "archivo": (io.BytesIO(PDF), "estatutos.pdf")},
                            content_type="multipart/form-data")
            self.assertEqual(r.status_code, 303)
        con = sqlite3.connect(os.path.join(TMP, "contactos.db"))
        versiones = [v for (v,) in con.execute("SELECT version FROM documentos WHERE titulo='Estatutos' ORDER BY version")]
        self.assertEqual(versiones[-2:], [versiones[-2], versiones[-2] + 1])
        doc_id = con.execute("SELECT MAX(id) FROM documentos").fetchone()[0]
        # cambio de estado, con redirección segura
        r = self.c.post(f"/admin/documentos/{doc_id}/estado",
                        data={"csrf": t, "estado": "publicado", "volver": "https://malicioso.example/"})
        self.assertEqual(r.headers["Location"], "/admin/documentos/")
        estado, pub = con.execute("SELECT estado, publicado_utc FROM documentos WHERE id=?", (doc_id,)).fetchone()
        self.assertEqual(estado, "publicado")
        self.assertTrue(pub)
        # descarga y respaldo
        self.assertEqual(self.c.get(f"/admin/documentos/{doc_id}/descargar").data, PDF)
        z = zipfile.ZipFile(io.BytesIO(self.c.get("/admin/respaldo.zip").data))
        self.assertTrue(any(n.startswith("documentos/2026/juridica/") for n in z.namelist()))
        self.assertIn("contactos.db", z.namelist())
        # el RTE refleja el soporte cargado
        self.assertIn("1 validado", self.c.get("/admin/transparencia/rte/").get_data(as_text=True))
        # auditoría
        acciones = {a for (a,) in con.execute("SELECT accion FROM auditoria")}
        self.assertTrue({"ingreso", "subida", "estado", "descarga", "respaldo"} <= acciones)
        # cabeceras privadas
        r = self.c.get("/admin/")
        self.assertEqual(r.headers["Cache-Control"], "no-store")
        con.close()
        # salir
        self.c.post("/admin/salir", data={"csrf": t})
        self.assertEqual(self.c.get("/admin/").status_code, 404)

    def test_lector_no_modifica(self):
        ingresar(self.c, "contador", "clave-lector-segura")
        self.assertEqual(self.c.get("/admin/transparencia/rte/").status_code, 200)
        self.assertEqual(self.c.get("/admin/mensajes/").status_code, 403)
        self.assertEqual(self.c.get("/admin/respaldo.zip").status_code, 403)
        t = csrf(self.c, "/admin/documentos/")
        self.assertNotIn('enctype="multipart/form-data"', self.c.get("/admin/documentos/").get_data(as_text=True))
        r = self.c.post("/admin/documentos/", data={"csrf": t, "titulo": "x", "categoria": "otros", "vigencia": "2026",
                                                    "archivo": (io.BytesIO(PDF), "x.pdf")}, content_type="multipart/form-data")
        self.assertEqual(r.status_code, 403)


class Perfiles(unittest.TestCase):
    def setUp(self):
        flask_app._marcas.clear()
        self.c = flask_app.app.test_client()

    def test_paginas_de_perfil(self):
        for slug in ["alejandra-montana", "carolina-medina", "martha-flores"]:
            self.assertEqual(self.c.get(f"/equipo/{slug}/").status_code, 200, slug)
        self.assertEqual(self.c.get("/equipo/otra-persona/").status_code, 404)
        inicio = self.c.get("/").get_data(as_text=True)
        self.assertEqual(inicio.count("Ver perfil completo"), 3)
        self.assertIn("Metodología de <strong>Carolina Medina</strong>", inicio)
        carolina = self.c.get("/equipo/carolina-medina/").get_data(as_text=True)
        self.assertIn('id="metodologia"', carolina)
        self.assertIn("Rendición de cuentas", carolina)
        self.assertNotIn("Ver perfil completo", carolina)
        self.assertNotIn('id="metodologia"', self.c.get("/equipo/martha-flores/").get_data(as_text=True))
        self.assertIn("/equipo/carolina-medina/", self.c.get("/fundacion/").get_data(as_text=True))

    def test_aliada_edita_solo_su_perfil(self):
        r = ingresar(self.c, "carolina", "clave-aliada-segura")
        self.assertEqual(r.headers["Location"], "/admin/perfil/carolina-medina/")
        self.assertEqual(self.c.get("/admin/").headers["Location"], "/admin/perfil/carolina-medina/")
        for url in ["/admin/transparencia/", "/admin/transparencia/rte/", "/admin/documentos/",
                    "/admin/mensajes/", "/admin/perfiles/", "/admin/respaldo.zip"]:
            self.assertEqual(self.c.get(url).status_code, 403, url)
        self.assertEqual(self.c.get("/admin/perfil/martha-flores/").status_code, 404)
        t = csrf(self.c, "/admin/perfil/carolina-medina/")
        self.assertEqual(self.c.post("/admin/perfil/martha-flores/", data={"csrf": t, "en_sus_palabras": "x"}).status_code, 404)
        texto = "Trabajo en gobernanza global.\n\n<script>alert(1)</script>"
        r = self.c.post("/admin/perfil/carolina-medina/", data={"csrf": t, "en_sus_palabras": texto, "ahora": "Curso nuevo", "visible": "si"})
        self.assertIn("Cambios guardados", r.get_data(as_text=True))
        publica = self.c.get("/equipo/carolina-medina/").get_data(as_text=True)
        self.assertIn("Trabajo en gobernanza global.", publica)
        self.assertIn("Curso nuevo", publica)
        self.assertNotIn("<script>alert(1)</script>", publica)
        self.assertIn("&lt;script&gt;", publica)
        # ocultar
        self.c.post("/admin/perfil/carolina-medina/", data={"csrf": t, "en_sus_palabras": texto, "ahora": ""})
        self.assertNotIn("Trabajo en gobernanza global.", self.c.get("/equipo/carolina-medina/").get_data(as_text=True))

    def test_admin_edita_cualquier_perfil(self):
        ingresar(self.c, "alejandra", "clave-admin-segura")
        self.assertEqual(self.c.get("/admin/perfiles/").status_code, 200)
        t = csrf(self.c, "/admin/perfil/martha-flores/")
        self.c.post("/admin/perfil/martha-flores/", data={"csrf": t, "en_sus_palabras": "Formo equipos en valores.", "visible": "si"})
        self.assertIn("Formo equipos en valores.", self.c.get("/equipo/martha-flores/").get_data(as_text=True))

    def test_lector_no_edita_perfiles(self):
        ingresar(self.c, "contador", "clave-lector-segura")
        self.assertEqual(self.c.get("/admin/perfil/carolina-medina/").status_code, 403)


class Interesados(unittest.TestCase):
    def setUp(self):
        flask_app._marcas.clear()
        self.c = flask_app.app.test_client()

    def registrar(self, **extra):
        datos = dict(nombre="Luis", correo="luis@ejemplo.co", intereses=["cursos", "inventado"],
                     origen="qr", autorizacion="si")
        datos.update(extra)
        return self.c.post("/registro/", data=datos, environ_base={"REMOTE_ADDR": "10.1.1.1"})

    def test_registro_publico(self):
        r = self.c.get("/registro/?origen=qr")
        self.assertEqual(r.status_code, 200)
        self.assertIn('value="qr"', r.get_data(as_text=True))
        self.assertIn('value=""', self.c.get("/registro/?origen=<script>").get_data(as_text=True))
        r = self.registrar()
        self.assertEqual(r.headers["Location"], "/bienvenida/?nuevo=1")
        self.assertIn("Registro recibido", self.c.get("/bienvenida/?nuevo=1").get_data(as_text=True))
        self.assertNotIn("Registro recibido", self.c.get("/bienvenida/").get_data(as_text=True))
        self.assertIn("Ley 1581 de 2012", self.c.get("/bienvenida/panorama/").get_data(as_text=True))
        self.assertIn("huma.js", self.c.get("/bienvenida/").get_data(as_text=True))
        self.assertEqual(self.c.get("/js/huma.js").status_code, 200)
        self.assertEqual(self.c.get("/js/paises.js").status_code, 200)
        self.assertEqual(self.c.get("/js/mapa-latam.js").status_code, 200)
        self.assertEqual(self.c.get("/js/movil.js").status_code, 200)
        self.assertIn("/js/movil.js", self.c.get("/").get_data(as_text=True))
        self.assertIn("mapa-latam.js", self.c.get("/bienvenida/").get_data(as_text=True))
        self.registrar(nombre="Luis Pérez", correo="LUIS@ejemplo.co")  # mismo correo: no duplica
        con = sqlite3.connect(os.path.join(TMP, "contactos.db"))
        filas = con.execute("SELECT nombre, intereses, origen FROM interesados WHERE correo='luis@ejemplo.co'").fetchall()
        con.close()
        self.assertEqual(filas, [("Luis Pérez", "cursos", "qr")])
        self.assertEqual(self.registrar(autorizacion="", correo="otra@ejemplo.co").status_code, 400)
        self.assertEqual(self.registrar(correo="no-es-correo").status_code, 400)

    def test_permisos(self):
        self.registrar(correo="ana.p@ejemplo.co")
        self.assertEqual(self.c.get("/admin/interesados/").status_code, 404)
        ingresar(self.c, "carolina", "clave-aliada-segura")
        self.assertEqual(self.c.get("/admin/interesados/").status_code, 403)
        self.c.post("/admin/salir", data={"csrf": csrf(self.c, "/admin/perfil/carolina-medina/")})
        ingresar(self.c, "carolina2", "clave-aliada-segura")
        html = self.c.get("/admin/interesados/").get_data(as_text=True)
        self.assertIn("ana.p@ejemplo.co", html)
        self.assertNotIn("/borrar", html)  # solo la administradora borra
        self.assertIn("ana.p@ejemplo.co", self.c.get("/admin/interesados/interesados.csv").get_data(as_text=True))
        self.assertEqual(self.c.get("/admin/interesados/qr/").status_code, 200)

    def test_admin_seguimiento_y_borrado(self):
        self.registrar(correo="borrar@ejemplo.co")
        ingresar(self.c, "alejandra", "clave-admin-segura")
        con = sqlite3.connect(os.path.join(TMP, "contactos.db"))
        iid = con.execute("SELECT id FROM interesados WHERE correo='borrar@ejemplo.co'").fetchone()[0]
        t = csrf(self.c, "/admin/interesados/")
        self.c.post(f"/admin/interesados/{iid}", data={"csrf": t, "estado": "contactado", "nota": "Llamada 3/12"})
        self.assertEqual(con.execute("SELECT estado, nota FROM interesados WHERE id=?", (iid,)).fetchone(), ("contactado", "Llamada 3/12"))
        self.assertEqual(self.c.post(f"/admin/interesados/{iid}", data={"csrf": t, "estado": "otro"}).status_code, 400)
        self.c.post(f"/admin/interesados/{iid}/borrar", data={"csrf": t})
        self.assertIsNone(con.execute("SELECT 1 FROM interesados WHERE id=?", (iid,)).fetchone())
        con.close()

    def test_telefono(self):
        r = self.registrar(correo="tel@ejemplo.co", telefono="320 429 9396")
        self.assertEqual(r.status_code, 303)
        self.assertEqual(self.registrar(correo="tel2@ejemplo.co", telefono="llámame").status_code, 400)
        self.registrar(correo="tel@ejemplo.co", telefono="")  # volver sin teléfono no lo borra
        con = sqlite3.connect(os.path.join(TMP, "contactos.db"))
        self.assertEqual(con.execute("SELECT telefono FROM interesados WHERE correo='tel@ejemplo.co'").fetchone()[0], "320 429 9396")
        con.close()
        self.assertEqual(flask_app.enlace_whatsapp("320 429 9396"), "https://wa.me/573204299396")
        self.assertEqual(flask_app.enlace_whatsapp("+49 151 2345 6789"), "https://wa.me/4915123456789")
        ingresar(self.c, "alejandra", "clave-admin-segura")
        self.assertIn("https://wa.me/573204299396", self.c.get("/admin/interesados/").get_data(as_text=True))
        self.assertIn("320 429 9396", self.c.get("/admin/interesados/interesados.csv").get_data(as_text=True))

    def test_migracion_base_antigua(self):
        """Una base creada antes del campo teléfono recibe la columna sin perder datos."""
        import importlib
        vieja = tempfile.mkdtemp()
        con = sqlite3.connect(os.path.join(vieja, "contactos.db"))
        con.execute("CREATE TABLE contactos (id INTEGER PRIMARY KEY AUTOINCREMENT, fecha_utc TEXT NOT NULL, nombre TEXT NOT NULL,"
                    " organizacion TEXT, correo TEXT NOT NULL, interes TEXT, mensaje TEXT, autorizacion INTEGER NOT NULL, ip TEXT)")
        con.execute("INSERT INTO contactos (fecha_utc, nombre, correo, autorizacion) VALUES ('2026-11-01', 'Antigua', 'a@b.co', 1)")
        con.commit(); con.close()
        original = flask_app.BASE
        try:
            flask_app.BASE = flask_app.Path(vieja) / "contactos.db"
            with flask_app.conexion() as c2:
                columnas = {r[1] for r in c2.execute("PRAGMA table_info(contactos)")}
                antigua = c2.execute("SELECT nombre FROM contactos").fetchone()[0]
        finally:
            flask_app.BASE = original
        self.assertIn("telefono", columnas)
        self.assertEqual(antigua, "Antigua")

    def test_registro_desde_el_chat(self):
        h = {"Accept": "application/json"}
        r = self.c.post("/registro/", data=dict(nombre="Ana", correo="chat@ejemplo.co", origen="huma", perfil="pyme", pais="paraguay",
                        diagnostico="HUMANO 7/12 (En desarrollo)",
                        autorizacion="si"), headers=h, environ_base={"REMOTE_ADDR": "10.2.2.2"})
        self.assertEqual(r.get_json(), {"ok": True})
        r = self.c.post("/registro/", data=dict(nombre="Ana", correo="chat2@ejemplo.co", autorizacion=""), headers=h,
                        environ_base={"REMOTE_ADDR": "10.2.2.3"})
        self.assertEqual(r.status_code, 400)
        self.assertFalse(r.get_json()["ok"])
        con = sqlite3.connect(os.path.join(TMP, "contactos.db"))
        self.assertEqual(con.execute("SELECT origen, perfil, pais, diagnostico FROM interesados WHERE correo='chat@ejemplo.co'").fetchone(), ("huma", "pyme", "paraguay", "HUMANO 7/12 (En desarrollo)"))
        con.close()

    def test_paises_coinciden(self):
        """Las claves de países del servidor y de Huma (js/paises.js) deben ser las mismas."""
        import contenido
        js = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "js", "paises.js"), encoding="utf-8").read()
        orden = re.search(r"orden: \[(.*?)\]", js, re.S).group(1)
        claves_js = re.findall(r'"([a-z-]+)"', orden)
        self.assertEqual(claves_js, [c for c, _ in contenido.PAISES])

    def test_paises_tienen_las_tres_respuestas(self):
        """Cada país con resumen propio debe responder reglas, datos y organismos."""
        js = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "js", "paises.js"), encoding="utf-8").read()
        bloque = js[js.index("resumenes: {"):js.index("GENERAL: {")]
        for pais in re.findall(r'^    "([a-z-]+)": \{', bloque, re.M):
            seccion = bloque[bloque.index('"' + pais + '": {'):]
            seccion = re.split(r"\n    \},?\n", seccion)[0]
            for clave in ("ley:", "datos:", "organismos:"):
                self.assertIn(clave, seccion, pais + " sin " + clave)
        self.assertIn("Neuroderechos", bloque)  # Chile

    def test_huma_flotante(self):
        self.assertIn('href="/bienvenida/?abrir=1"', self.c.get("/").get_data(as_text=True))
        self.assertIn('href="/bienvenida/?abrir=1"', self.c.get("/fundacion/").get_data(as_text=True))
        self.assertNotIn('class="h-flotante"', self.c.get("/bienvenida/").get_data(as_text=True))
        self.assertNotIn('class="h-flotante"', self.c.get("/registro/").get_data(as_text=True))

    def test_whatsapp_visible(self):
        for url in ["/", "/registro/"]:
            self.assertIn("https://wa.me/573204299396", self.c.get(url).get_data(as_text=True), url)


if __name__ == "__main__":
    unittest.main(verbosity=2)
