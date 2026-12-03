"""Contenido estructurado del portal: fichas de investigación y matriz del RTE.

Para añadir una publicación o un proyecto, copia una ficha de FICHAS y cambia sus datos.
Usa None en cualquier campo que aún no esté confirmado: la página lo mostrará como
"Por confirmar" en lugar de inventar un valor.
"""

# Categorías de la página de investigación (clave, título, descripción).
CATEGORIAS = [
    ("publicaciones", "Publicaciones científicas", "Artículos, documentos técnicos y marcos publicados con DOI."),
    ("proyectos", "Proyectos de investigación", "Investigaciones activas y finalizadas."),
    ("datos", "Datos abiertos", "Datasets y repositorios científicos."),
    ("laboratorios", "Laboratorios", "Prototipos, experimentación y auditoría de IA."),
    ("gobernanza", "Gobernanza internacional", "Consultas públicas y documentos de política."),
    ("software", "Software abierto", "Herramientas, código y recursos tecnológicos."),
]

FICHAS = [
    {
        "categoria": "publicaciones",
        "tipo": "Framework metodológico",
        "titulo": "HUMANO: framework de IA centrado en las personas",
        "autores": "Alejandra Montaña Acevedo",
        "afiliaciones": None,
        "resumen": (
            "Marco para diseñar y auditar sistemas de IA en seis dimensiones: Humanizar el propósito, "
            "Ubicar personas e impactos, Minimizar datos y riesgos, Asegurar autonomía y transparencia, "
            "Nombrar responsables y Observar, auditar y corregir. Incluye un caso demostrativo sobre el "
            "conjunto de datos Adult Census."
        ),
        "fecha": "2026",
        "doi": "10.5281/zenodo.22285253",
        "financiacion": None,
        "licencia": None,
        "enlaces": [
            ("Publicación en Zenodo", "https://doi.org/10.5281/zenodo.22285253"),
            ("Caso demostrativo en Kaggle", "https://www.kaggle.com/code/alejandramontana/humano-adult-census-kaggle"),
        ],
    },
    {
        "categoria": "software",
        "tipo": "Herramienta abierta",
        "titulo": "Love Audit AI",
        "autores": "Alejandra Montaña Acevedo",
        "afiliaciones": None,
        "resumen": (
            "Herramienta abierta para autoevaluar un sistema de IA con el framework HUMANO. Clasifica el "
            "riesgo del caso de uso y propone un plan de acción. Es educativa y no reemplaza una auditoría externa."
        ),
        "fecha": "2026",
        "doi": None,
        "financiacion": None,
        "licencia": None,
        "enlaces": [
            ("Abrir la herramienta", "https://acatherinebusinessintelligence.github.io/Love-Audit-AI/"),
        ],
    },
    {
        "categoria": "publicaciones",
        "tipo": "Framework metodológico",
        "titulo": "Sello RESPETO: siete señales para confiar en una IA",
        "autores": "Carolina Medina",
        "afiliaciones": None,
        "resumen": (
            "Siete señales para saber si una IA que ya está en uso merece confianza: Rendición de cuentas, "
            "Equidad, Supervisión humana, Privacidad, Explicabilidad, Transparencia y Orientación a las personas. "
            "Construido a partir de las recomendaciones de la UNESCO y la OCDE y del Reglamento de IA de la "
            "Unión Europea, para revisar una IA en todo su ciclo de vida."
        ),
        "fecha": None,
        "doi": None,
        "financiacion": None,
        "licencia": None,
        "enlaces": [
            ("Ver el sello RESPETO", "/equipo/carolina-medina/#metodologia"),
        ],
    },
]

# Matriz de información del Régimen Tributario Especial (solo visible en el panel privado).
# "estado" es el estado inicial del plan; los documentos se enlazan por categoría desde el panel.
RTE_MATRIZ = [
    ("Nombre legal", "Pendiente de registro", "juridica"),
    ("NIT", "Pendiente", "juridica"),
    ("Domicilio", "Bogotá", "juridica"),
    ("Actividades meritorias", "Pendientes de aprobación estatutaria", "juridica"),
    ("Información de la fundadora", "Por documentar", "gobierno"),
    ("Información de directivos", "Por definir", "gobierno"),
    ("Patrimonio inicial", "$500.000 COP propuestos (pendiente de acta y soporte contable)", "financiera"),
    ("Remuneraciones directivas", "Según registros contables", "gobierno"),
    ("Donaciones", "Según operaciones reales", "donaciones"),
    ("Excedentes", "Según cierre contable", "excedentes"),
    ("Asignaciones permanentes", "Cuando existan", "excedentes"),
    ("Balance de apertura", "Pendiente", "financiera"),
    ("Estados financieros", "Según ejercicio contable", "financiera"),
    ("Informe de resultados", "Según actividades ejecutadas", "informes"),
    ("Certificaciones tributarias", "Pendientes", "rte"),
    ("Memoria económica", "Cuando legalmente corresponda", "rte"),
]

# Categorías documentales del módulo de transparencia (clave, título, descripción).
CATEGORIAS_DOC = [
    ("juridica", "Información jurídica", "Acto fundacional, estatutos y representación legal."),
    ("rte", "Registro web RTE", "Información exigida por el artículo 364-5 del Estatuto Tributario."),
    ("financiera", "Información financiera", "Balance de apertura y estados financieros."),
    ("gobierno", "Gobierno institucional", "Fundadora, directivos y remuneraciones."),
    ("donaciones", "Donaciones y financiación", "Recursos recibidos y su destinación."),
    ("excedentes", "Excedentes", "Reinversión y asignaciones permanentes."),
    ("informes", "Informes de gestión", "Actividades, resultados e impacto social."),
    ("otros", "Otros documentos", "Soportes internos que no encajan en otra categoría."),
]

ESTADOS_DOC = ["borrador", "validado", "publicado", "archivado"]

# Perfiles individuales (/equipo/<slug>/). La tarjeta de cada persona está en templates/personas/<slug>.html.
# "metodologia" indica un bloque adicional que se muestra en su perfil.
PERSONAS = {
    "alejandra-montana": {"nombre": "Alejandra Montaña", "papel": "Cocreadora de HUMANA · Fundadora y representante legal", "metodologia": None},
    "carolina-medina": {"nombre": "Carolina Medina", "papel": "Cocreadora de HUMANA", "metodologia": "respeto"},
    "martha-flores": {"nombre": "Martha Flores", "papel": "Aliada estratégica", "metodologia": None},
}

# Límites de los textos que cada persona escribe desde el panel.
MAX_PALABRAS = 3000
MAX_AHORA = 1500

# Registro de interesados (/registro/, pensado para el código QR).
INTERESES_REGISTRO = [
    ("cursos", "Cursos y formación"),
    ("talleres", "Talleres para equipos"),
    ("consultoria", "Consultoría para mi organización"),
    ("investigacion", "Investigación y alianzas académicas"),
    ("radar", "Boletín HUMANA Radar"),
    ("voluntariado", "Voluntariado e impacto social"),
]

# WhatsApp institucional.
WHATSAPP = {
    "numero": "573204299396",
    "visible": "+57 320 429 9396",
    "mensaje": "Hola, quiero saber más sobre HUMANA.",
}

# Fecha de la última revisión del panorama regulatorio de /bienvenida/ (actualízala al revisar).
REVISION_BIENVENIDA = "diciembre de 2026"

# Países de América Latina (mismo orden y claves que js/paises.js).
PAISES = [
    ("argentina", "Argentina"), ("bolivia", "Bolivia"), ("brasil", "Brasil"), ("chile", "Chile"),
    ("colombia", "Colombia"), ("costa-rica", "Costa Rica"), ("cuba", "Cuba"), ("ecuador", "Ecuador"),
    ("el-salvador", "El Salvador"), ("guatemala", "Guatemala"), ("honduras", "Honduras"), ("mexico", "México"),
    ("nicaragua", "Nicaragua"), ("panama", "Panamá"), ("paraguay", "Paraguay"), ("peru", "Perú"),
    ("puerto-rico", "Puerto Rico"), ("republica-dominicana", "República Dominicana"), ("uruguay", "Uruguay"),
    ("venezuela", "Venezuela"), ("otro", "Otro país"),
]
