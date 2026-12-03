/* Panorama de la IA por país para Huma.
   Fuentes oficiales de cada dato: ver humana-interno/fuentes/paises-latam.md. Revisión: diciembre de 2026.
   Cada país tiene:
     organismos → quién vigila los datos y quién lidera la política de IA
     ley   → lo que responde Huma a "¿Hay reglas para la IA en <país>?"
     datos → lo que responde a "¿Qué pasa con los datos personales?"
   Los países sin resumen propio usan GENERAL (marcos regionales). Para añadir uno, copia un bloque. */
window.HUMANA_PAISES = {
  orden: ["argentina", "bolivia", "brasil", "chile", "colombia", "costa-rica", "cuba", "ecuador", "el-salvador",
          "guatemala", "honduras", "mexico", "nicaragua", "panama", "paraguay", "peru", "puerto-rico",
          "republica-dominicana", "uruguay", "venezuela", "otro"],
  nombres: {
    "argentina": "Argentina", "bolivia": "Bolivia", "brasil": "Brasil", "chile": "Chile", "colombia": "Colombia",
    "costa-rica": "Costa Rica", "cuba": "Cuba", "ecuador": "Ecuador", "el-salvador": "El Salvador",
    "guatemala": "Guatemala", "honduras": "Honduras", "mexico": "México", "nicaragua": "Nicaragua",
    "panama": "Panamá", "paraguay": "Paraguay", "peru": "Perú", "puerto-rico": "Puerto Rico",
    "republica-dominicana": "República Dominicana", "uruguay": "Uruguay", "venezuela": "Venezuela",
    "otro": "Otro país"
  },
  resumenes: {
    "argentina": {
      ley: [
        [{ b: "Estrategia Nacional de IA (2019)." }, " Argentina fue de los primeros países de la región en tener una."],
        "Hay proyectos de ley sobre IA en el Congreso, pero aún no una ley general.",
        ["En 2025, la agencia de protección de datos publicó ", { b: "guías sobre transparencia en IA" }, "."]
      ],
      organismos: [
        [{ b: "Agencia de Acceso a la Información Pública (AAIP):" }, " protege los datos personales y publicó guías de transparencia en IA."],
        "La estrategia de IA nació en el entonces Ministerio de Ciencia, Tecnología e Innovación Productiva."
      ],
      datos: [
        [{ b: "Ley 25.326 de Protección de Datos Personales (2000)." }, " La aplica la Agencia de Acceso a la Información Pública (AAIP)."],
        "Argentina también ratificó el convenio internacional actualizado de protección de datos del Consejo de Europa (Convenio 108+)."
      ]
    },
    "brasil": {
      ley: [
        [{ b: "Plan Brasileño de IA 2024–2028 (PBIA)" }, ", actualizado en 2025."],
        ["El Congreso discute un marco legal para la IA: el ", { b: "proyecto de ley 2338 de 2023" }, ", junto con otras iniciativas."]
      ],
      organismos: [
        [{ b: "Autoridad Nacional de Protección de Datos (ANPD):" }, " vigila la LGPD y trabaja en la relación entre datos e IA."],
        [{ b: "Ministerio de Ciencia, Tecnología e Innovación (MCTI):" }, " lidera el Plan Brasileño de IA."],
        "El Congreso discute el marco legal de la IA."
      ],
      datos: [
        [{ b: "Ley General de Protección de Datos (LGPD)." }, " Inspirada en el reglamento europeo, incluye reglas sobre transparencia de decisiones automatizadas."],
        "La autoridad es la ANPD, que también trabaja en la relación entre datos personales e IA."
      ]
    },
    "chile": {
      ley: [
        [{ b: "Política Nacional de IA" }, ", actualizada oficialmente en 2025 con enfoque ético y de desarrollo responsable."],
        "Hay un proyecto de ley de IA en trámite que propone una comisión nacional de IA.",
        "Chile está alineado con los Principios de la OCDE y la Recomendación de la UNESCO."
      ],
      organismos: [
        [{ b: "Ministerio de Ciencia, Tecnología, Conocimiento e Innovación:" }, " lidera la Política Nacional de IA."],
        [{ b: "Agencia de Protección de Datos Personales:" }, " la crea la Ley 21.719 para vigilar el uso de los datos."],
        "El proyecto de ley de IA propone además una Comisión Nacional de IA."
      ],
      datos: [
        [{ b: "Nueva Ley 21.719 de Protección de Datos Personales." }, " Crea la Agencia de Protección de Datos Personales y entra en vigor en diciembre de 2026."],
        "Con ella llegan reglas exigibles sobre transparencia algorítmica."
      ]
    },
    "colombia": {
      ley: [
        "Todavía no hay una ley general de IA, pero el país tiene una hoja de ruta clara:",
        [{ b: "CONPES 3975 de 2019:" }, " la primera política de transformación digital e IA."],
        [{ b: "Marco Ético para la IA (2021):" }, " diez principios, como transparencia, control humano de las decisiones y no discriminación."],
        [{ b: "CONPES 4144 de 2025:" }, " la Política Nacional de IA, con 106 acciones."],
        "En 2025 se presentaron en el Congreso proyectos para regular la IA. Y la Corte Constitucional dijo en 2024 que la IA puede apoyar a los jueces, pero no reemplazar el juicio humano."
      ],
      organismos: [
        [{ b: "Superintendencia de Industria y Comercio (SIC):" }, " autoridad de protección de datos; investiga y sanciona, y tiene un sandbox de privacidad para proyectos de IA."],
        [{ b: "MinCiencias y MinTIC:" }, " lideran la política de IA. El proyecto de ley de 2025 propone a MinCiencias como autoridad nacional de IA."],
        [{ b: "Departamento Nacional de Planeación (DNP):" }, " coordina los documentos CONPES."],
        [{ b: "Consejo Superior de la Judicatura:" }, " fijó las reglas de uso de la IA en la Rama Judicial."]
      ],
      datos: [
        ["Con la ", { b: "Ley 1581 de 2012" }, ", para usar datos de una persona necesitas su autorización, una finalidad clara y avisarle. Vale también para los datos que entran a una IA."],
        ["Rige la ", { b: "responsabilidad demostrada" }, ": tienes que poder probar que cumples, aunque el proceso sea automático."],
        "La Superintendencia de Industria y Comercio es la autoridad y determinó que la ley aplica a cualquier tecnología, incluida la IA."
      ]
    },
    "costa-rica": {
      ley: [
        [{ b: "Estrategia Nacional de IA (2024)" }, ", alineada con la Recomendación de la UNESCO, y su Plan de Acción de 2025."],
        "La Asamblea Legislativa discute proyectos de ley sobre el uso responsable de la IA."
      ],
      organismos: [
        [{ b: "Agencia de Protección de Datos de los Habitantes (Prodhab):" }, " vigila la Ley 8968."],
        [{ b: "Ministerio de Ciencia, Innovación, Tecnología y Telecomunicaciones (MICITT):" }, " lidera la Estrategia Nacional de IA."]
      ],
      datos: [
        [{ b: "Ley 8968 de Protección de la Persona frente al Tratamiento de sus Datos Personales." }, " Costa Rica tiene una agencia de protección de datos que la hace cumplir."]
      ]
    },
    "ecuador": {
      ley: [
        "Ecuador construye su estrategia nacional de IA, alineada con la política de transformación digital 2025–2030, y prepara un marco legal para la IA.",
        ["Fue el primero de la región en tener un ", { b: "código de ética de IA en el sector público" }, ", reconocido por la UNESCO."],
        "También se unió al comité de IA del Consejo de Europa."
      ],
      organismos: [
        [{ b: "Ministerio de Telecomunicaciones y de la Sociedad de la Información (MINTEL):" }, " lidera la transformación digital y la estrategia de IA."],
        [{ b: "Superintendencia de Competencia Económica:" }, " adoptó el primer código de ética de IA del sector público en la región."]
      ],
      datos: [
        [{ b: "Ley Orgánica de Protección de Datos Personales (2021)" }, " y su reglamento."],
        "Aún falta garantizar que las personas puedan entender y cuestionar las decisiones automatizadas."
      ]
    },
    "mexico": {
      ley: [
        "México fue el primer país de América Latina en anunciar una estrategia nacional de IA, en 2018.",
        [{ b: "Principios de Chapultepec (2026):" }, " un marco voluntario para el desarrollo y uso ético de la IA."],
        "Hay iniciativas de ley sobre IA en el Congreso."
      ],
      organismos: [
        [{ b: "Secretaría Anticorrupción y Buen Gobierno:" }, " asumió la supervisión de la protección de datos tras la desaparición del INAI."],
        [{ b: "Agencia de Transformación Digital y Telecomunicaciones (ATDT):" }, " lidera la agenda digital del gobierno."]
      ],
      datos: [
        "La protección de datos personales es un derecho en el artículo 16 de la Constitución.",
        ["En 2025 se actualizó la ley de protección de datos tras la desaparición del INAI; la supervisión pasó a la ", { b: "Secretaría Anticorrupción y Buen Gobierno" }, "."]
      ]
    },
    "peru": {
      ley: [
        ["Perú tiene una ", { b: "Ley de IA: la Ley 31814 (2023)" }, ", y su reglamento, aprobado en 2025 (Decreto Supremo 115-2025-PCM)."],
        "La autoridad es la Secretaría de Gobierno y Transformación Digital de la Presidencia del Consejo de Ministros."
      ],
      organismos: [
        [{ b: "Secretaría de Gobierno y Transformación Digital (Presidencia del Consejo de Ministros):" }, " autoridad nacional de IA según la Ley 31814."],
        [{ b: "Autoridad Nacional de Protección de Datos Personales:" }, " vigila la Ley 29733."]
      ],
      datos: [
        [{ b: "Ley 29733 de Protección de Datos Personales" }, ", con la Autoridad Nacional de Protección de Datos Personales."]
      ]
    },
    "republica-dominicana": {
      ley: [
        [{ b: "Estrategia Nacional de IA (2023)" }, ", con énfasis en ética y derechos humanos."],
        "En 2025 se presentaron en el Congreso los primeros proyectos de ley sobre IA."
      ],
      organismos: [
        "La Estrategia Nacional de IA impulsa un consejo de IA para coordinar su implementación.",
        "Los proyectos de ley de IA están en el Congreso."
      ],
      datos: [
        [{ b: "Ley 172-13 de Protección Integral de los Datos Personales." }, " Se discute actualizarla para responder mejor a la IA."]
      ]
    },
    "uruguay": {
      ley: [
        [{ b: "Estrategia de IA 2024–2030" }, ", construida de forma participativa con apoyo de la UNESCO y la CAF."],
        ["Fue el ", { b: "primer país latinoamericano en firmar el Convenio Marco del Consejo de Europa sobre IA" }, ", el primer tratado internacional vinculante sobre IA y derechos humanos."],
        "En 2025 aprobó una ley que exige transparencia algorítmica para proteger a quienes trabajan en plataformas digitales."
      ],
      organismos: [
        [{ b: "Unidad Reguladora y de Control de Datos Personales (URCDP):" }, " vigila la Ley 18.331."],
        [{ b: "Agencia de Gobierno Electrónico y Sociedad de la Información (AGESIC):" }, " lidera la Estrategia de IA."]
      ],
      datos: [
        [{ b: "Ley 18.331 de Protección de Datos Personales." }, " La Unión Europea reconoce que su protección es equivalente a la europea."],
        "Incluye el derecho a no ser objeto de decisiones automatizadas que te afecten de forma significativa."
      ]
    },
    "venezuela": {
      ley: [
        "En 2025 se anunció un plan de IA y se elaboró un Código de Ética para el Desarrollo y Aplicación Responsable de la IA.",
        "Un proyecto de ley de IA fue aprobado en primera discusión en la Asamblea Nacional; aún no existe el organismo de supervisión que propone."
      ],
      organismos: [
        [{ b: "Ministerio del Poder Popular para Ciencia y Tecnología (Mincyt):" }, " impulsa el plan y el código de ética de IA."],
        "El proyecto de ley de IA propone un organismo de supervisión que aún no existe."
      ],
      datos: [
        "Venezuela no tiene una ley específica de protección de datos personales. La Constitución, en su artículo 28, reconoce el habeas data: el derecho a acceder a la información que se tenga sobre ti.",
        "Tampoco hay una autoridad independiente de protección de datos. Por eso es aún más importante pedir autorización y explicar para qué se usan los datos."
      ]
    }
  },
  GENERAL: {
    organismos: [
      "En casi todos los países de la región hay dos piezas clave: una autoridad de protección de datos personales, que puede investigar y sancionar, y un ministerio o agencia a cargo de la política digital o de ciencia, que lidera la estrategia de IA.",
      "Si me escribes, te ayudamos a identificar cuáles son en tu país."
    ],
    ley: [
      "Todavía no tengo un resumen verificado de las reglas de tu país, pero hay marcos regionales que aplican a toda América Latina:",
      [{ b: "Declaración de Santiago (2023)" }, " y ", { b: "Declaración de Montevideo (2024)" }, ": compromisos de los gobiernos de la región por una IA ética."],
      [{ b: "Carta Iberoamericana de IA en la Administración Pública (2023):" }, " propone clasificar los usos por riesgo y prohibir los que vulneren derechos."],
      [{ b: "Recomendación de la UNESCO sobre la Ética de la IA (2021)" }, ", respaldada por los países de la región."]
    ],
    datos: [
      "La mayoría de los países de la región tienen leyes de protección de datos personales: casi todas exigen autorización, una finalidad clara y responder por la seguridad de los datos.",
      "Antes de poner datos de personas en una IA, revisa la ley de tu país o escríbenos y lo vemos juntos."
    ]
  }
};
