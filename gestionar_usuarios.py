"""Gestiona los usuarios del panel privado (/admin/).

Uso en una consola Bash de PythonAnywhere:
    python3 ~/humana-web/gestionar_usuarios.py crear alejandra --rol admin
    python3 ~/humana-web/gestionar_usuarios.py crear contador --rol lector
    python3 ~/humana-web/gestionar_usuarios.py crear carolina --rol aliada --perfil carolina-medina
    python3 ~/humana-web/gestionar_usuarios.py crear martha --rol aliada --perfil martha-flores
    python3 ~/humana-web/gestionar_usuarios.py clave alejandra        # cambiar contraseña
    python3 ~/humana-web/gestionar_usuarios.py permiso carolina --interesados si   # ver personas interesadas
    python3 ~/humana-web/gestionar_usuarios.py listar
    python3 ~/humana-web/gestionar_usuarios.py borrar contador

Roles:
    admin   ve todo, sube documentos, cambia estados, lee mensajes, descarga el respaldo
    lector  solo consulta transparencia, RTE y documentos (pensado para el contador)
    aliada  solo edita los textos de su propio perfil público (/equipo/<perfil>/)

Permiso adicional:
    --interesados si   permite ver y hacer seguimiento a las personas registradas con el código QR
                       (la administradora siempre lo tiene; borrar datos es solo de la administradora)

Las contraseñas se guardan cifradas en ~/humana-datos/usuarios.json; nunca en el repositorio.
"""

import argparse
import getpass
import json
import os
import re
import sys
from pathlib import Path

from werkzeug.security import generate_password_hash

DATOS = Path(os.environ.get("HUMANA_DATOS", Path.home() / "humana-datos"))
ARCHIVO = DATOS / "usuarios.json"


def cargar():
    return json.loads(ARCHIVO.read_text()) if ARCHIVO.exists() else {}


def guardar(usuarios):
    DATOS.mkdir(parents=True, exist_ok=True)
    ARCHIVO.write_text(json.dumps(usuarios, indent=2, ensure_ascii=False))
    os.chmod(ARCHIVO, 0o600)


def pedir_clave():
    clave = getpass.getpass("Contraseña (mínimo 12 caracteres): ")
    if len(clave) < 12:
        sys.exit("La contraseña debe tener al menos 12 caracteres.")
    if clave != getpass.getpass("Repite la contraseña: "):
        sys.exit("Las contraseñas no coinciden.")
    return generate_password_hash(clave)


def main():
    p = argparse.ArgumentParser(description="Usuarios del panel privado de HUMANA")
    sub = p.add_subparsers(dest="orden", required=True)
    c = sub.add_parser("crear")
    c.add_argument("usuario")
    c.add_argument("--rol", choices=["admin", "lector", "aliada"], required=True)
    c.add_argument("--perfil", help="Solo para aliadas: carolina-medina, martha-flores o alejandra-montana")
    sub.add_parser("listar")
    pm = sub.add_parser("permiso")
    pm.add_argument("usuario")
    pm.add_argument("--interesados", choices=["si", "no"], required=True)
    b = sub.add_parser("borrar")
    b.add_argument("usuario")
    k = sub.add_parser("clave")
    k.add_argument("usuario")
    a = p.parse_args()

    usuarios = cargar()
    nombre = getattr(a, "usuario", "").strip().lower()
    if nombre and not re.fullmatch(r"[a-z0-9._-]{3,40}", nombre):
        sys.exit("Usa de 3 a 40 caracteres: letras minúsculas, números, punto, guion o guion bajo.")

    if a.orden == "crear":
        if nombre in usuarios:
            sys.exit(f"'{nombre}' ya existe. Para cambiar su contraseña usa: clave {nombre}")
        datos = {"rol": a.rol}
        if a.rol == "aliada":
            perfiles = ("alejandra-montana", "carolina-medina", "martha-flores")
            if a.perfil not in perfiles:
                sys.exit("Indica el perfil de la aliada con --perfil: " + ", ".join(perfiles))
            datos["perfil"] = a.perfil
        datos["hash"] = pedir_clave()
        usuarios[nombre] = datos
        guardar(usuarios)
        print(f"Usuario '{nombre}' creado con rol {a.rol}.")
    elif a.orden == "clave":
        if nombre not in usuarios:
            sys.exit(f"'{nombre}' no existe.")
        usuarios[nombre]["hash"] = pedir_clave()
        guardar(usuarios)
        print(f"Contraseña de '{nombre}' actualizada.")
    elif a.orden == "permiso":
        if nombre not in usuarios:
            sys.exit(f"'{nombre}' no existe.")
        usuarios[nombre]["interesados"] = a.interesados == "si"
        guardar(usuarios)
        print(f"Permiso de interesados para '{nombre}': {a.interesados}. Debe salir y volver a ingresar.")
    elif a.orden == "borrar":
        if usuarios.pop(nombre, None) is None:
            sys.exit(f"'{nombre}' no existe.")
        guardar(usuarios)
        print(f"Usuario '{nombre}' eliminado.")
    else:
        if not usuarios:
            print("No hay usuarios. Crea el primero con: crear <usuario> --rol admin")
        for u, d in sorted(usuarios.items()):
            extra = " · ve interesados" if d.get("interesados") else ""
            print(f"{u:20} {d['rol']:8} {d.get('perfil', '')}{extra}")


if __name__ == "__main__":
    main()
