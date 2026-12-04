/* Panorama de la IA por país para Huma.
   Fuentes oficiales de cada dato: ver humana-interno/fuentes/paises-latam.md. Revisión: diciembre de 2026.
   Cada país tiene:
     ficha      → datos clave que se muestran al tocar el país en el mapa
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
      ficha: {"estrategia": "Sí · 2019", "leyIA": "En el Congreso", "datos": "Ley 25.326", "autoridad": "AAIP", "destacado": "Ratificó el Convenio 108+: derecho a conocer la lógica de los algoritmos que deciden sobre ti."},
      ley: [
        [{ b: "Estrategia Nacional de IA (2019)" }, ", con metas a diez años para el desarrollo con IA."],
        [{ b: "Principios éticos para la IA en el sector público:" }, " la Subsecretaría de Tecnologías de la Información fijó recomendaciones para diseñar, implementar y usar IA en el Estado."],
        [{ b: "Programa Nacional Integral de IA en la Justicia" }, ", del Ministerio de Justicia."],
        [{ b: "Guía de transparencia y protección de datos para una IA responsable" }, ", de la AAIP (2024)."],
        [{ b: "PAIDEIA:" }, " programa de alfabetización en IA para la educación primaria y secundaria (2025)."],
        "Hay proyectos de ley sobre IA en el Congreso; aún no una ley general."
      ],
      datos: [
        [{ b: "Constitución, artículo 43" }, " (habeas data) y ", { b: "Ley 25.326 de Protección de Datos Personales" }, ", reconocida como adecuada por la Unión Europea."],
        [{ b: "Convenio 108+:" }, " Argentina lo ratificó, lo que da derecho a conocer la lógica de los algoritmos que deciden sobre ti."],
        "Una reforma de la ley de datos está detenida en el Congreso."
      ],
      organismos: [
        [{ b: "Agencia de Acceso a la Información Pública (AAIP):" }, " autoridad de datos personales; publicó la guía de IA responsable."],
        [{ b: "Subsecretaría de Tecnologías de la Información:" }, " principios éticos de IA para el sector público."],
        [{ b: "Ministerio de Justicia:" }, " programa de IA en la justicia."]
      ]
    },
    "brasil": {
      ficha: {"estrategia": "Sí · Plan 2024–2028", "leyIA": "Aprobada en el Senado (PL 2338)", "datos": "LGPD", "autoridad": "ANPD", "destacado": "Su plan busca que el 85 % de los adultos entienda lo básico de la IA en cinco años."},
      ley: [
        [{ b: "Estrategia Brasileña de IA (EBIA, 2021)" }, " y el ", { b: "Plan Brasileño de IA 2024–2028 (PBIA)" }, ", actualizado en 2025."],
        [{ b: "Marco legal de la IA:" }, " el Senado aprobó en diciembre de 2024 el proyecto de ley 2338 de 2023, que pasó a la Cámara de Diputados."],
        [{ b: "Justicia:" }, " el Consejo Nacional de Justicia reguló el uso ético de la IA en los tribunales."],
        "El PBIA busca que el 85 % de los adultos entienda lo básico de la IA, sus beneficios y riesgos, en cinco años."
      ],
      datos: [
        [{ b: "Ley General de Protección de Datos (LGPD)" }, ", inspirada en el reglamento europeo."],
        [{ b: "Artículo 20:" }, " derecho a pedir la revisión de decisiones tomadas solo por procesamiento automatizado, y a recibir información clara sobre sus criterios."],
        "La ANPD emitió orientaciones para reforzar la protección de datos frente a la IA."
      ],
      organismos: [
        [{ b: "Autoridad Nacional de Protección de Datos (ANPD):" }, " vigila la LGPD y su aplicación a la IA."],
        [{ b: "Ministerio de Ciencia, Tecnología e Innovación (MCTI):" }, " lidera el Plan Brasileño de IA."],
        [{ b: "Consejo Nacional de Justicia (CNJ):" }, " reglas para la IA en el Poder Judicial."],
        [{ b: "Congreso Nacional:" }, " discute el marco legal de la IA."]
      ]
    },
    "chile": {
      ficha: {"estrategia": "Sí · 2021, actualizada 2025", "leyIA": "Proyecto de ley (2024)", "datos": "Ley 21.719 (vigente dic. 2026)", "autoridad": "Agencia de Protección de Datos Personales", "destacado": "Primer país del mundo en proteger los neuroderechos en su Constitución (2021)."},
      ley: [
        [{ b: "Política Nacional de IA (2021)" }, ", actualizada oficialmente en enero de 2025 en su eje de ética y gobernanza."],
        [{ b: "Primer país del mundo" }, " en completar la evaluación de preparación para la IA de la UNESCO."],
        [{ b: "Proyecto de ley que regula los sistemas de IA (2024)" }, ", con enfoque de riesgos y una Comisión Nacional de IA."],
        [{ b: "Lineamientos para el uso de IA en el sector público" }, ", vigentes desde enero de 2024: IA centrada en las personas, transparencia, explicabilidad y privacidad."],
        [{ b: "Neuroderechos:" }, " en 2021 Chile fue el primer país del mundo en proteger en su Constitución la integridad mental frente a las neurotecnologías."]
      ],
      datos: [
        [{ b: "Constitución, artículo 19:" }, " protege la vida privada y, desde 2018, los datos personales."],
        [{ b: "Nueva Ley 21.719" }, ", que reemplaza la ley de 1999 y entra en vigor en diciembre de 2026."],
        [{ b: "Artículo 8:" }, " derecho a oponerse a decisiones basadas solo en tratamiento automatizado, incluido el perfilamiento, y a pedir explicación e intervención humana."]
      ],
      organismos: [
        [{ b: "Ministerio de Ciencia, Tecnología, Conocimiento e Innovación:" }, " lidera la Política Nacional de IA."],
        [{ b: "Agencia de Protección de Datos Personales:" }, " entidad autónoma creada por la Ley 21.719."],
        [{ b: "Secretaría de Gobierno Digital:" }, " guías para el uso ético de datos e IA en el Estado."],
        [{ b: "Contraloría General de la República:" }, " creó un centro de datos e IA para su labor de control."]
      ]
    },
    "colombia": {
      ficha: {"estrategia": "Sí · CONPES 4144 (2025)", "leyIA": "Proyecto de ley (2025)", "datos": "Ley 1581 de 2012", "autoridad": "SIC", "destacado": "Primer país en adoptar las guías de la UNESCO para la IA en la justicia."},
      ley: [
        [{ b: "CONPES 3975 de 2019:" }, " la primera política de transformación digital e IA."],
        [{ b: "Marco Ético para la IA (2021):" }, " diez principios, como transparencia, control humano de las decisiones y no discriminación."],
        [{ b: "Hoja de Ruta de IA (2024)" }, ", de MinCiencias, con un capítulo sobre transparencia algorítmica."],
        [{ b: "CONPES 4144 de 2025:" }, " la Política Nacional de IA, con 106 acciones."],
        [{ b: "Justicia:" }, " la Sentencia T-323 de 2024 dice que la IA puede apoyar a los jueces, pero no reemplazar su juicio; y la Rama Judicial adoptó reglas de uso responsable."],
        [{ b: "Proyectos de ley (2025):" }, " uno para regular la IA y otro para actualizar la protección de datos frente a ella."]
      ],
      datos: [
        [{ b: "Constitución, artículo 15" }, " (habeas data) y ", { b: "Ley 1581 de 2012" }, ": autorización, finalidad clara y aviso a la persona, también para los datos que entran a una IA."],
        [{ b: "Responsabilidad demostrada:" }, " hay que poder probar que se cumple, aunque el proceso sea automático."],
        [{ b: "Ley 1266 de 2008" }, " para datos financieros y crediticios."],
        "La SIC determinó en 2020 que la Ley 1581 aplica a cualquier tecnología, incluida la IA."
      ],
      organismos: [
        [{ b: "Superintendencia de Industria y Comercio (SIC):" }, " autoridad de datos; investiga y sanciona, y tiene un sandbox de privacidad para proyectos de IA."],
        [{ b: "MinCiencias y MinTIC:" }, " lideran la política de IA. El proyecto de ley de 2025 propone a MinCiencias como autoridad nacional de IA."],
        [{ b: "Departamento Nacional de Planeación (DNP):" }, " coordina los documentos CONPES."],
        [{ b: "Consejo Superior de la Judicatura:" }, " reglas de uso de la IA en la Rama Judicial."]
      ]
    },
    "costa-rica": {
      ficha: {"estrategia": "Sí · 2024", "leyIA": "Proyectos en la Asamblea", "datos": "Ley 8968", "autoridad": "Prodhab", "destacado": "Su estrategia nacional se elaboró con apoyo de la UNESCO."},
      ley: [
        [{ b: "Estrategia Nacional de IA (octubre de 2024)" }, ", elaborada con apoyo de la UNESCO, y su ", { b: "Plan de Acción (2025)" }, "."],
        [{ b: "Proyectos de ley:" }, " la Asamblea Legislativa estudia al menos cuatro. El más avanzado, para la promoción responsable de la IA (2023), fue aprobado por la Comisión de Derechos Humanos en 2025."],
        "La estrategia exige que cualquier uso de IA en la justicia sea transparente y con supervisión humana."
      ],
      datos: [
        [{ b: "Ley 8968" }, " de protección de la persona frente al tratamiento de sus datos, y ", { b: "Ley 7975" }, ", que castiga la divulgación no autorizada de información personal."],
        "Exigen consentimiento antes de usar los datos de una persona."
      ],
      organismos: [
        [{ b: "Agencia de Protección de Datos de los Habitantes (Prodhab):" }, " vigila la Ley 8968."],
        [{ b: "Ministerio de Ciencia, Innovación, Tecnología y Telecomunicaciones (MICITT):" }, " lidera la estrategia y la alfabetización en IA."]
      ]
    },
    "ecuador": {
      ficha: {"estrategia": "En construcción", "leyIA": "Proyecto de ley orgánica (2024)", "datos": "Ley Orgánica de 2021", "autoridad": "Por confirmar", "destacado": "Primer código de ética de IA en el sector público de la región."},
      ley: [
        [{ b: "Agenda de Transformación Digital 2022–2025:" }, " creó el Comité de IA para coordinar y evaluar la adopción ética de la IA."],
        [{ b: "Proyecto de Ley Orgánica de Regulación y Promoción de la IA (2024):" }, " con enfoque de riesgos y prohibiciones para los usos que violen derechos."],
        [{ b: "Código de ética de IA en el sector público:" }, " el primero de la región, reconocido por la UNESCO."],
        "Se unió al comité de IA del Consejo de Europa."
      ],
      datos: [
        [{ b: "Constitución, artículo 66 (numeral 19)" }, " y ", { b: "Ley Orgánica de Protección de Datos Personales (2021)" }, ", con su reglamento."],
        "Aún no hay un derecho expreso a recibir explicaciones sobre decisiones automatizadas."
      ],
      organismos: [
        [{ b: "Ministerio de Telecomunicaciones y de la Sociedad de la Información (MINTEL):" }, " preside el Comité de IA."],
        [{ b: "Superintendencia de Competencia Económica:" }, " adoptó el código de ética de IA para el sector público."]
      ]
    },
    "mexico": {
      ficha: {"estrategia": "Primera de la región (2018)", "leyIA": "Iniciativas en el Congreso", "datos": "Leyes federales (act. 2025)", "autoridad": "Secretaría Anticorrupción y Buen Gobierno", "destacado": "La Suprema Corte decidió en 2025 que las obras creadas solo por IA no tienen derechos de autor."},
      ley: [
        "México fue el primer país de América Latina en anunciar una estrategia nacional de IA, en 2018.",
        [{ b: "Declaración de Ética y Buenas Prácticas para la IA" }, ", basada en los ", { b: "Principios de Chapultepec" }, " (2026)."],
        [{ b: "Alianza Nacional de IA:" }, " marco para integrar la IA al desarrollo social y económico."],
        [{ b: "Iniciativas de ley:" }, " una ley federal para regular la IA (2024) no prosperó; hay una propuesta de reforma constitucional para que el Congreso legisle sobre IA."],
        [{ b: "Suprema Corte (2025):" }, " las obras generadas solo por IA no tienen derechos de autor."]
      ],
      datos: [
        [{ b: "Constitución, artículo 16" }, " y dos leyes federales: una para particulares y otra para el sector público."],
        "En 2025 se actualizó la ley tras la desaparición del INAI.",
        "México ratificó el Convenio 108 del Consejo de Europa."
      ],
      organismos: [
        [{ b: "Secretaría Anticorrupción y Buen Gobierno:" }, " supervisa la protección de datos tras la desaparición del INAI."],
        [{ b: "Secretaría de Ciencia, Humanidades, Tecnología e Innovación (Secihti) y Agencia de Transformación Digital y Telecomunicaciones (ATDT):" }, " impulsan la Declaración de Ética para la IA."]
      ]
    },
    "peru": {
      ficha: {"estrategia": "Sí · 2021–2026", "leyIA": "Sí · Ley 31814 (2023)", "datos": "Ley 29733", "autoridad": "Autoridad Nacional de Protección de Datos", "destacado": "Tiene ley de IA y reglamento (2025): uno de los marcos más completos de la región."},
      ley: [
        [{ b: "Estrategia Nacional de IA 2021–2026" }, ", centrada en la inclusión digital."],
        [{ b: "Ley 31814 de IA (2023)" }, " y su ", { b: "reglamento (Decreto Supremo 115-2025-PCM)" }, ": transparencia, responsabilidad, supervisión humana y sostenibilidad."],
        [{ b: "Centro Nacional de Innovación e IA" }, " y la ", { b: "Plataforma Nacional de Talento Digital" }, ", con cursos gratuitos de IA."]
      ],
      datos: [
        [{ b: "Constitución, artículo 2 (numeral 6)" }, " y ", { b: "Ley 29733 de Protección de Datos Personales" }, "."],
        [{ b: "Artículo 23:" }, " derecho a no ser objeto de una decisión totalmente automatizada que te afecte de forma significativa, en ciertos casos."]
      ],
      organismos: [
        [{ b: "Secretaría de Gobierno y Transformación Digital (Presidencia del Consejo de Ministros):" }, " autoridad nacional de IA."],
        [{ b: "Autoridad Nacional de Protección de Datos Personales:" }, " vigila la Ley 29733."]
      ]
    },
    "republica-dominicana": {
      ficha: {"estrategia": "Sí · 2023", "leyIA": "Proyectos (2025)", "datos": "Ley 172-13", "autoridad": "Por confirmar", "destacado": "Completó la evaluación de preparación para la IA de la UNESCO en 2024."},
      ley: [
        [{ b: "Estrategia Nacional de IA (octubre de 2023)" }, " y ", { b: "Agenda Digital 2030" }, "."],
        [{ b: "Evaluación de preparación de la UNESCO (2024)" }, ", con recomendaciones para actualizar las leyes de datos y ciberseguridad."],
        [{ b: "Proyectos de ley (2025):" }, " uno propone un Consejo Nacional de IA (CONIA) que vigile todo el ciclo de vida de la IA."]
      ],
      datos: [
        [{ b: "Constitución, artículo 44" }, " y ", { b: "Ley 172-13 de Protección Integral de los Datos Personales" }, "."],
        "No hay reglas específicas de transparencia algorítmica; la estrategia propone un código de ética."
      ],
      organismos: [
        "La Estrategia Nacional de IA y el programa Gobierno Inteligente guían la transformación digital del Estado.",
        "Un proyecto de ley propone crear el Consejo Nacional de IA (CONIA)."
      ]
    },
    "uruguay": {
      ficha: {"estrategia": "Sí · 2024–2030", "leyIA": "Sin ley general; ley de plataformas (2025)", "datos": "Ley 18.331", "autoridad": "URCDP", "destacado": "Primer país latinoamericano en firmar el tratado de IA del Consejo de Europa."},
      ley: [
        [{ b: "Estrategia de IA 2024–2030" }, ", con diez principios, entre ellos fortalecer la democracia, la equidad y la transparencia. Su primera estrategia (2020) se centró en el gobierno digital."],
        [{ b: "Observatorio de IA en el Estado:" }, " muestra a la ciudadanía qué modelos de IA usa el sector público."],
        [{ b: "Primer país latinoamericano en firmar el Convenio Marco del Consejo de Europa sobre IA" }, "."],
        [{ b: "Ley de plataformas digitales (2025):" }, " exige transparencia algorítmica para proteger a quienes trabajan en ellas."]
      ],
      datos: [
        [{ b: "Constitución, artículo 72" }, " y ", { b: "Ley 18.331 de Protección de Datos y Habeas Data" }, ", reconocida como adecuada por la Unión Europea."],
        "Derecho a no ser objeto de decisiones automatizadas con efectos significativos y a conocer los datos y factores usados para impugnarlas."
      ],
      organismos: [
        [{ b: "Unidad Reguladora y de Control de Datos Personales (URCDP):" }, " vigila la Ley 18.331."],
        [{ b: "Agencia de Gobierno Electrónico y Sociedad de la Información (AGESIC):" }, " lidera las estrategias de IA y de datos."]
      ]
    },
    "venezuela": {
      ficha: {"estrategia": "Plan de IA (2025)", "leyIA": "Proyecto en primera discusión", "datos": "Sin ley específica", "autoridad": "Sin autoridad independiente", "destacado": "Adoptó un Código de Ética para la IA en 2025."},
      ley: [
        [{ b: "Plan de IA (2025)" }, " y ", { b: "Código de Ética para el Desarrollo y Aplicación Responsable de la IA" }, "."],
        "Un proyecto de ley de IA fue aprobado en primera discusión en la Asamblea Nacional; el organismo de supervisión que propone aún no existe.",
        "Venezuela respaldó la Carta Iberoamericana de IA en la Administración Pública."
      ],
      datos: [
        "No hay una ley específica de protección de datos personales.",
        [{ b: "Constitución, artículo 28:" }, " reconoce el habeas data, el derecho a acceder a la información que se tenga sobre ti."],
        "No existe una autoridad independiente de protección de datos."
      ],
      organismos: [
        [{ b: "Ministerio del Poder Popular para Ciencia y Tecnología (Mincyt):" }, " impulsa el plan y el código de ética de IA."]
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
