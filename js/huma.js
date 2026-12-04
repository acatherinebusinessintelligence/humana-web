/* Huma · guía conversacional de la Fundación HUMANA IA.
   Conversación guiada con respuestas escritas por el equipo (no es un modelo de IA): no envía datos
   a terceros y solo dice lo que está verificado. Para cambiar textos, edita los bloques de RESPUESTAS. */
(function () {
  "use strict";

  var cfg = window.HUMANA || {};
  var $mensajes, $respuestas, $chat, $iniciar;
  var ancla = null;  // primer mensaje de la última respuesta: se muestra desde ahí
  var P = window.HUMANA_PAISES || { orden: [], nombres: {}, resumenes: {}, GENERAL: { ley: [], datos: [] } };
  var estado = { nombre: "", perfil: "", usaIA: "", pais: "", paisPropio: "", diagnostico: "" };

  function nombrePais() { return estado.pais && estado.pais !== "otro" ? P.nombres[estado.pais] : ""; }
  function enPais() { return nombrePais() ? "en " + nombrePais() : "en tu país"; }
  function resumenPais() { return P.resumenes[estado.pais] || P.GENERAL; }
  var reducido = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ------------------------------------------------------------------ utilidades de interfaz

  function el(tag, clase, texto) {
    var n = document.createElement(tag);
    if (clase) n.className = clase;
    if (texto) n.textContent = texto;
    return n;
  }

  // Un mensaje es texto plano o una lista de piezas: "texto", {b: "negrita"}, {a: "texto", href: "url"}.
  function pintar(contenido, nodo) {
    (Array.isArray(contenido) ? contenido : [contenido]).forEach(function (p) {
      if (typeof p === "string") nodo.appendChild(document.createTextNode(p));
      else if (p.b) nodo.appendChild(el("strong", null, p.b));
      else if (p.a) {
        var a = el("a", null, p.a);
        a.href = p.href;
        if (/^https?:/.test(p.href)) { a.target = "_blank"; a.rel = "noopener"; }
        nodo.appendChild(a);
      }
    });
  }

  // Poses de Huma (img/huma/*.webp) según el momento de la conversación.
  var POSES = ["saluda", "piensa", "lista", "lee", "explica", "mundo", "celebra"];
  POSES.forEach(function (n) { var i = new Image(); i.src = "/img/huma/" + n + ".webp"; });
  function pose(nombre) {
    var img = document.getElementById("huma-pose");
    if (!img || img.getAttribute("data-pose") === nombre) return;
    img.setAttribute("data-pose", nombre);
    img.classList.remove("h-huma__figura--cambio");
    void img.offsetWidth;
    img.src = "/img/huma/" + nombre + ".webp";
    img.classList.add("h-huma__figura--cambio");
    // La misma pose, en miniatura, en el encabezado del chat: así Huma se ve aunque la ilustración grande quede fuera de pantalla.
    var mini = document.getElementById("huma-avatar");
    if (mini) { mini.src = img.src; mini.classList.add("h-chat__avatar--pose"); }
  }

  function bajar() {
    $mensajes.scrollTop = $mensajes.scrollHeight;
    // Las respuestas reducen el área de mensajes al aparecer: volver a bajar en el siguiente cuadro.
    requestAnimationFrame(function () { $mensajes.scrollTop = $mensajes.scrollHeight; });
  }

  function decirUno(contenido) {
    return new Promise(function (listo) {
      var escribiendo = el("div", "h-chat__burbuja h-chat__burbuja--huma h-chat__escribiendo");
      escribiendo.setAttribute("aria-hidden", "true");
      escribiendo.appendChild(el("span")); escribiendo.appendChild(el("span")); escribiendo.appendChild(el("span"));
      $mensajes.appendChild(escribiendo); bajar();
      var largo = (Array.isArray(contenido) ? contenido.map(function (p) { return p.b || p.a || p; }).join("") : contenido).length;
      setTimeout(function () {
        escribiendo.remove();
        var b = el("div", "h-chat__burbuja h-chat__burbuja--huma");
        pintar(contenido, b);
        $mensajes.appendChild(b); bajar(); listo();
      }, reducido ? 0 : Math.min(1400, 350 + largo * 12));
    });
  }

  // Respuesta en una sola tarjeta: título, lista de puntos y un pie opcional. Más fácil de leer que muchas burbujas.
  function tarjeta(titulo, items, pie) {
    return new Promise(function (listo) {
      var escribiendo = el("div", "h-chat__burbuja h-chat__burbuja--huma h-chat__escribiendo");
      escribiendo.setAttribute("aria-hidden", "true");
      escribiendo.appendChild(el("span")); escribiendo.appendChild(el("span")); escribiendo.appendChild(el("span"));
      $mensajes.appendChild(escribiendo); bajar();
      setTimeout(function () {
        escribiendo.remove();
        var t = el("div", "h-chat__burbuja h-chat__burbuja--huma h-chat__tarjeta");
        if (titulo) t.appendChild(el("p", "h-chat__tarjeta-titulo", titulo));
        if (items && items.length) {
          var ul = el("ul", "h-chat__tarjeta-lista");
          items.forEach(function (it) { var li = el("li"); pintar(it, li); ul.appendChild(li); });
          t.appendChild(ul);
        }
        if (pie) { var p = el("p", "h-chat__tarjeta-pie"); pintar(pie, p); t.appendChild(p); }
        $mensajes.appendChild(t); bajar(); listo(t);
      }, reducido ? 0 : 700);
    });
  }

  function decir(lista) {
    return lista.reduce(function (p, m) { return p.then(function () { return decirUno(m); }); }, Promise.resolve());
  }

  function eco(texto) {
    var b = el("div", "h-chat__burbuja h-chat__burbuja--persona", texto);
    $mensajes.appendChild(b); bajar();
  }

  function limpiar() {
    $respuestas.textContent = "";
    Array.prototype.forEach.call($mensajes.querySelectorAll(".h-chat__opciones"), function (g) { g.remove(); });
    Array.prototype.forEach.call($mensajes.querySelectorAll(".h-chat__mapa:not(.h-chat__mapa--hecho)"), function (m) {
      m.classList.add("h-chat__mapa--hecho"); var f = m.querySelector("form"); if (f) f.remove();
    });
  }

  function opciones(lista) {
    limpiar();
    var grupo = el("div", "h-chat__opciones");
    grupo.setAttribute("role", "group");
    grupo.setAttribute("aria-label", "Elige una respuesta");
    lista.forEach(function (op) {
      var b = el("button", "h-chat__opcion" + (op.sec ? " h-chat__opcion--sec" : ""), op.t);
      b.type = "button";
      b.addEventListener("click", function () { limpiar(); eco(op.t); op.ir(); });
      grupo.appendChild(b);
    });
    $mensajes.appendChild(grupo);
    bajar();
    if (ancla) {
      var a = ancla; ancla = null;
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        if (!a.isConnected) return;
        // Posición relativa al área de mensajes (no a la página): deja la pregunta arriba y la respuesta debajo.
        $mensajes.scrollTop += a.getBoundingClientRect().top - $mensajes.getBoundingClientRect().top - 12;
      }); });
    }
    var primero = grupo.querySelector("button");
    if (primero) primero.focus({ preventScroll: true });
  }

  function pedirTexto(etiqueta, tipo, alEnviar, opcional) {
    limpiar();
    var f = el("form", "h-chat__entrada");
    var id = "huma-campo";
    var l = el("label", "h-salto-texto", etiqueta); l.htmlFor = id;
    var i = el("input"); i.id = id; i.type = tipo || "text"; i.maxLength = 120; i.placeholder = etiqueta;
    i.autocomplete = tipo === "email" ? "email" : "given-name";
    var b = el("button", "h-btn h-btn--compacto", "Enviar"); b.type = "submit";
    f.appendChild(l); f.appendChild(i); f.appendChild(b);
    if (opcional) {
      var s = el("button", "h-chat__saltar", "Prefiero no decirlo"); s.type = "button";
      s.addEventListener("click", function () { limpiar(); eco("Prefiero no decirlo"); alEnviar(""); });
      f.appendChild(s);
    }
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = i.value.trim();
      if (!v) { i.focus(); return; }
      limpiar(); eco(v); alEnviar(v);
    });
    $respuestas.appendChild(f);
    bajar();
    i.focus({ preventScroll: true });
  }

  // ------------------------------------------------------------------ mapa interactivo de América Latina

  var SVGNS = "http://www.w3.org/2000/svg";
  var M = window.HUMANA_MAPA || null;

  function svg(tag, attrs) {
    var n = document.createElementNS(SVGNS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  // Muestra el mapa dentro de la conversación. Al elegir un país (mapa o lista) llama a alElegir(clave).
  function pedirPais(alElegir) {
    limpiar();
    var card = el("div", "h-chat__burbuja h-chat__burbuja--huma h-chat__mapa");
    var leyenda = el("p", "h-chat__mapa-pista", "Toca un país en el mapa");
    leyenda.setAttribute("aria-live", "polite");
    card.appendChild(leyenda);
    var hecho = false;

    function elegir(clave) {
      if (hecho) return;
      hecho = true;
      card.classList.add("h-chat__mapa--hecho");
      var activo = card.querySelector('[data-pais="' + clave + '"]');
      if (activo) activo.classList.add("h-mapa__pais--sel");
      var f = card.querySelector("form"); if (f) f.remove();
      eco(P.nombres[clave] || "Otro país");
      alElegir(clave);
    }

    if (M) {
      var lienzo = svg("svg", { viewBox: "0 0 " + M.W + " " + M.H, "class": "h-mapa", role: "group", "aria-label": "Mapa de América Latina" });
      var capaToques = svg("g", { "aria-hidden": "true" });
      M.paises.forEach(function (pa) {
        if (!pa.clave) { lienzo.appendChild(svg("path", { d: pa.d, "class": "h-mapa__otro" })); return; }
        var nombre = P.nombres[pa.clave] || pa.nombre;
        var tiene = !!P.resumenes[pa.clave];
        var forma = svg("path", { d: pa.d, "class": "h-mapa__pais" + (tiene ? " h-mapa__pais--datos" : ""), "data-pais": pa.clave,
                                  tabindex: "0", role: "button", "aria-label": nombre + (tiene ? ", con resumen verificado" : "") });
        var t = svg("title", {}); t.textContent = nombre; forma.appendChild(t);
        function ver() { if (!hecho) leyenda.textContent = nombre + (tiene ? " · resumen verificado" : " · marcos regionales"); }
        forma.addEventListener("mouseenter", ver);
        forma.addEventListener("focus", ver);
        forma.addEventListener("click", function () { elegir(pa.clave); });
        forma.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); elegir(pa.clave); } });
        lienzo.appendChild(forma);
        if (pa.c) {  // zona de toque más grande para países pequeños
          var punto = svg("circle", { cx: pa.c[0], cy: pa.c[1], r: 11, "class": "h-mapa__toque", "data-toque": pa.clave });
          punto.addEventListener("mouseenter", ver);
          punto.addEventListener("click", function () { elegir(pa.clave); });
          capaToques.appendChild(punto);
        }
      });
      lienzo.appendChild(capaToques);
      card.appendChild(lienzo);
      var ley = el("div", "h-chat__mapa-leyenda");
      ley.appendChild(el("span", "h-chat__mapa-clave h-chat__mapa-clave--datos", "Con resumen verificado"));
      ley.appendChild(el("span", "h-chat__mapa-clave", "Marcos regionales"));
      card.appendChild(ley);
    }

    // Alternativa accesible y para países pequeños: lista desplegable.
    var f = el("form", "h-chat__entrada h-chat__mapa-lista");
    var l = el("label", "h-salto-texto", "Tu país"); l.htmlFor = "huma-pais";
    var sel = el("select"); sel.id = "huma-pais"; sel.className = "h-chat__select";
    var vacia = el("option", null, M ? "O elígelo de la lista" : "Elige tu país"); vacia.value = ""; sel.appendChild(vacia);
    P.orden.forEach(function (clave) { var o = el("option", null, P.nombres[clave]); o.value = clave; sel.appendChild(o); });
    var b = el("button", "h-btn h-btn--compacto", "Continuar"); b.type = "submit";
    f.appendChild(l); f.appendChild(sel); f.appendChild(b);
    f.addEventListener("submit", function (e) { e.preventDefault(); if (!sel.value) { sel.focus(); return; } elegir(sel.value); });
    card.appendChild(f);

    $mensajes.appendChild(card);
    ancla = null;
    requestAnimationFrame(function () { $mensajes.scrollTop += card.getBoundingClientRect().top - $mensajes.getBoundingClientRect().top - 12; });
  }

  // Ficha del país: lo que aparece al tocarlo en el mapa.
  function mostrarFicha(clave) {
    var nombre = P.nombres[clave] || "tu país";
    var r = P.resumenes[clave];
    return new Promise(function (listo) {
      var t = el("div", "h-chat__burbuja h-chat__burbuja--huma h-chat__tarjeta h-chat__ficha");
      t.appendChild(el("p", "h-chat__ficha-pais", clave === "otro" ? "Tu país" : nombre));
      t.appendChild(el("p", "h-chat__ficha-sub", "La IA en un vistazo"));
      if (r && r.ficha) {
        var g = el("dl", "h-chat__ficha-datos");
        [["Estrategia de IA", r.ficha.estrategia], ["Ley de IA", r.ficha.leyIA], ["Ley de datos", r.ficha.datos], ["Autoridad de datos", r.ficha.autoridad]]
          .forEach(function (par) {
            var d = el("div"); d.appendChild(el("dt", null, par[0])); d.appendChild(el("dd", null, par[1])); g.appendChild(d);
          });
        t.appendChild(g);
        var dest = el("div", "h-chat__ficha-destacado");
        dest.appendChild(el("span", null, "Dato destacado"));
        dest.appendChild(el("p", null, r.ficha.destacado));
        t.appendChild(dest);
      } else {
        t.appendChild(el("p", "h-chat__ficha-nota",
          "Aún no tenemos un resumen verificado de " + (clave === "otro" ? "tu país" : nombre) +
          ". Te contamos los marcos regionales que aplican a toda América Latina, y si nos escribes lo revisamos contigo."));
      }
      ancla = t;
      $mensajes.appendChild(t);
      listo(t);
    });
  }

  function explorar() {
    pose("mundo");
    decir(["Toca cualquier país para ver cómo va con la IA."]).then(function () {
      pedirPais(function (clave) {
        estado.pais = clave;
        mostrarFicha(clave).then(opcionesPais);
      });
    });
  }

  function opcionesPais() {
    opciones([
      { t: "Reglas de la IA", ir: tema("ley", opcionesPais) },
      { t: "Datos personales", ir: tema("datos", opcionesPais) },
      { t: "¿Quién vigila y quién decide?", ir: tema("organismos", opcionesPais) },
      { t: "Explorar otro país", sec: true, ir: explorar },
      volverInicio()
    ]);
  }

  // ------------------------------------------------------------------ conversación

  function saludo() {
    pose("saluda");
    var explica = "Te ayudo a entender cómo se regula la inteligencia artificial en tu país y qué puedes hacer en tu organización. Son solo cuatro preguntas cortas.";
    var hola = cfg.registrado
      ? ["¡Hola! Ya recibimos tu registro, gracias por sumarte a la comunidad.", "Soy Huma, la guía de HUMANA. " + explica, "Para empezar, ¿cómo te llamas?"]
      : ["¡Hola! Soy Huma, la guía de HUMANA.", explica, "Para empezar, ¿cómo te llamas?"];
    decir(hola).then(function () {
      pedirTexto("Tu nombre", "text", function (n) {
        estado.nombre = n.split(" ")[0].slice(0, 30);
        preguntarPais();
      }, true);
    });
  }

  function preguntarPais() {
    pose("mundo");
    var trato = estado.nombre ? "Encantada, " + estado.nombre + "." : "Perfecto, sigamos.";
    decir([trato, "Trabajamos con toda América Latina. ¿Desde qué país nos escribes? Tócalo en el mapa."]).then(function () {
      pedirPais(function (clave) {
        estado.pais = clave; estado.paisPropio = clave;
        mostrarFicha(clave).then(function () {
          setTimeout(preguntarPerfil, reducido ? 0 : 900);
        });
      });
    });
  }

  function preguntarPerfil() {
    pose("piensa");
    var saludoPais = nombrePais() ? "¡Qué bueno tenerte desde " + nombrePais() + "!" : "¡Qué bueno tenerte aquí!";
    decir([saludoPais, "¿Desde dónde te acercas a la IA?"]).then(function () {
      opciones([
        { t: "Tengo una pyme u organización", ir: function () { estado.perfil = "pyme"; preguntarUso(); } },
        { t: "Trabajo en una empresa", ir: function () { estado.perfil = "empresa"; preguntarUso(); } },
        { t: "Trabajo en el sector público", ir: function () { estado.perfil = "publico"; preguntarUso(); } },
        { t: "Soy docente o estudiante", ir: function () { estado.perfil = "academia"; preguntarUso(); } },
        { t: "Solo tengo curiosidad", ir: function () { estado.perfil = "curiosidad"; preguntarUso(); } }
      ]);
    });
  }

  function preguntarUso() {
    var p = estado.perfil === "academia" || estado.perfil === "curiosidad"
      ? "¿Usas herramientas de IA en tu día a día?"
      : "¿En tu organización ya usan herramientas de IA?";
    decir([p]).then(function () {
      opciones([
        { t: "Sí, varias", ir: function () { estado.usaIA = "si"; responderUso(); } },
        { t: "Algunas personas, por su cuenta", ir: function () { estado.usaIA = "algunas"; responderUso(); } },
        { t: "Todavía no", ir: function () { estado.usaIA = "no"; responderUso(); } },
        { t: "No estoy segura o seguro", ir: function () { estado.usaIA = "nose"; responderUso(); } }
      ]);
    });
  }

  function responderUso() {
    pose("lista");
    var r = {
      si: ["Entonces hay algo importante: aunque no exista una ley específica de IA, ya hay reglas que aplican.",
           ["Si esas herramientas usan datos de personas, rige la ", { b: "ley de protección de datos" }, " " + enPais() + ". Te cuento cuál en un momento."]],
      algunas: ["Es lo más común: la gente adopta la IA antes que la organización.",
                ["El riesgo es que se compartan datos de clientes o información interna sin control. Hacer una lista de qué se usa y para qué es el primer paso, y cuesta muy poco."]],
      no: ["Es un buen momento para empezar bien: entender la IA antes de adoptarla.",
           ["Cuando llegue el momento, ya sabrás qué reglas aplican y qué preguntas hacer antes de elegir una herramienta."]],
      nose: ["Te pasa a muchas personas: la IA ya viene dentro de herramientas de uso diario, como correo, buscadores u hojas de cálculo.",
             ["Por eso el primer paso es averiguar qué se está usando. Te puedo ayudar con un diagnóstico de seis preguntas."]]
    }[estado.usaIA];
    decir(r).then(menu);
  }

  // ------------------------------------------------------------------ menús (cortos, por niveles)

  function volverInicio() { return { t: "← Menú principal", sec: true, ir: function () { menu(true); } }; }

  function menu(segunda) {
    if (!segunda) pose("piensa");  // después de un tema o del registro, Huma conserva su última pose
    decir([segunda ? "¿Qué hacemos ahora?" : "¿Por dónde quieres seguir?"]).then(function () {
      opciones([
        { t: "Reglas de la IA " + enPais(), ir: menuReglas },
        { t: "Explorar el mapa de América Latina", ir: explorar },
        { t: "Diagnosticar mi organización", ir: diagnostico },
        { t: "Conocer HUMANA y sus servicios", ir: menuHumana },
        { t: "Hablar con alguien del equipo", ir: contacto }
      ]);
    });
  }

  function menuReglas() {
    decir(["¿Qué quieres saber sobre las reglas " + enPais() + "?"]).then(function () {
      opciones([
        { t: "¿Hay reglas para la IA?", ir: tema("ley", menuReglas) },
        { t: "¿Qué pasa con los datos personales?", ir: tema("datos", menuReglas) },
        { t: "¿Quién vigila y quién decide?", ir: tema("organismos", menuReglas) },
        { t: "Marcos internacionales", ir: tema("mundo", menuReglas) },
        { t: "Cambiar de país", sec: true, ir: function () {
          decir(["Claro. ¿Qué país quieres revisar?"]).then(function () {
            pedirPais(function (clave) { estado.pais = clave; mostrarFicha(clave).then(menuReglas); });
          });
        } },
        volverInicio()
      ]);
    });
  }

  function menuHumana() {
    decir(["¿Qué quieres conocer de HUMANA?"]).then(function () {
      opciones([
        { t: "¿Qué es HUMANA?", ir: tema("humana", menuHumana) },
        { t: "Framework HUMANO", ir: tema("marcoHumano", menuHumana) },
        { t: "Sello RESPETO", ir: tema("respeto", menuHumana) },
        { t: "Servicios y para qué sirven", ir: tema("servicios", menuHumana) },
        volverInicio()
      ]);
    });
  }

  // ------------------------------------------------------------------ base de conocimiento

  var RESPUESTAS = {
    mundo: { titulo: "Marcos internacionales", items: [
      [{ b: "OCDE y UNESCO:" }, " sus principios y su Recomendación sobre la Ética de la IA son la referencia de muchos países de la región."],
      [{ b: "Reglamento de IA de la Unión Europea (2024):" }, " clasifica los usos por riesgo y aplica a quien ofrezca IA en Europa, esté donde esté."],
      [{ b: "Declaraciones de Santiago (2023) y Montevideo (2024):" }, " compromisos de los gobiernos de América Latina y el Caribe por una IA ética."],
      [{ b: "Carta Iberoamericana de IA en la Administración Pública (2023):" }, " clasificar los usos por riesgo y prohibir los que vulneren derechos."],
      [{ b: "Convenio Marco del Consejo de Europa (2024):" }, " primer tratado vinculante sobre IA y derechos humanos. Uruguay fue el primer país latinoamericano en firmarlo."]
    ], pie: "Nuestros frameworks Humano y Respeto se construyeron a partir de estos marcos." },
    humana: { titulo: "¿Qué es HUMANA?", items: [
      "Una fundación en constitución que investiga, forma y acompaña el uso responsable de la IA en América Latina.",
      ["Objetivo: que las organizaciones usen la IA ", { b: "sin perder el control, la autoridad ni el conocimiento propio" }, "."],
      "Trabaja con investigación abierta, formación práctica y consultoría."
    ], pie: ["Conoce todo en el ", { a: "sitio de la fundación", href: "/" }, "."] },
    marcoHumano: { titulo: "Framework HUMANO", items: [
      [{ b: "Para qué sirve:" }, " diseñar y auditar sistemas de IA centrados en las personas."],
      "H · Humanizar el propósito\nU · Ubicar personas e impactos\nM · Minimizar datos y riesgos\nA · Asegurar autonomía y transparencia\nN · Nombrar responsables\nO · Observar, auditar y corregir",
      "Está publicado con DOI y es la base del diagnóstico que te puedo hacer aquí mismo."
    ], pie: ["Revisión completa con ", { a: "Love Audit AI", href: "https://acatherinebusinessintelligence.github.io/Love-Audit-AI/" }, "."] },
    respeto: { titulo: "Sello RESPETO", items: [
      [{ b: "Para qué sirve:" }, " saber si una IA que ya está en uso merece tu confianza."],
      "R · Rendición de cuentas\nE · Equidad\nS · Supervisión humana\nP · Privacidad\nE · Explicabilidad\nT · Transparencia\nO · Orientación a las personas",
      "Metodología de Carolina Medina, construida a partir de la UNESCO, la OCDE y el Reglamento de IA europeo."
    ], pie: [{ a: "Ver el sello completo", href: "/equipo/carolina-medina/#metodologia" }] },
    servicios: { titulo: "Servicios de HUMANA", items: [
      [{ b: "Academia" }, " · formar criterio: cursos de 4 a 16 horas con certificado digital."],
      [{ b: "Lab" }, " · practicar con casos reales: talleres como la Sala de Crisis IA."],
      [{ b: "Consultoría" }, " · decidir, implementar y gobernar con evidencia: diagnóstico, política de IA y comité de ética."],
      [{ b: "Radar" }, " · estar al día con la regulación de la región, en lenguaje claro."]
    ], pie: ["Detalles en ", { a: "Servicios", href: "/#servicios" }, "."] }
  };

  var POSE_TEMA = { ley: "lee", datos: "lee", organismos: "explica", mundo: "mundo", humana: "explica",
                    marcoHumano: "lista", respeto: "lee", servicios: "explica" };

  var TITULOS_PAIS = { ley: "Reglas de la IA", datos: "Datos personales", organismos: "Quién vigila y quién decide" };

  function tema(clave, despues) {
    return function () {
      ancla = $mensajes.lastElementChild;  // la pregunta de la persona: la respuesta se lee desde ahí
      pose(POSE_TEMA[clave] || "explica");
      var t;
      if (TITULOS_PAIS[clave]) {
        var propio = P.resumenes[estado.pais] && P.resumenes[estado.pais][clave];
        var pie = clave === "organismos" ? null
          : estado.pais === "colombia" ? ["Léelo con calma en el ", { a: "panorama completo de Colombia", href: "/bienvenida/panorama/" }, "."]
          : "Las normas cambian: si vas a tomar decisiones, escríbenos y lo revisamos para tu caso.";
        t = { titulo: TITULOS_PAIS[clave] + " " + enPais(), items: propio || P.GENERAL[clave], pie: pie };
      } else {
        t = RESPUESTAS[clave];
      }
      tarjeta(t.titulo, t.items, t.pie).then(despues || function () { menu(true); });
    };
  }

  // ------------------------------------------------------------------ diagnóstico (framework HUMANO)

  var DIMENSIONES = [
    { l: "H", n: "Humanizar el propósito", p: "¿Tienen claro para qué usan la IA y a quién beneficia?",
      r: "Definan por escrito el propósito de cada uso de IA y a quién sirve, antes de ampliarlo." },
    { l: "U", n: "Ubicar personas e impactos", p: "¿Saben a quién podría afectar (clientes, equipo, comunidad) si la IA se equivoca?",
      r: "Hagan un mapa sencillo de las personas que cada uso de IA puede beneficiar o afectar." },
    { l: "M", n: "Minimizar datos y riesgos", p: "¿Usan solo los datos necesarios, con autorización, y evitan poner información sensible en herramientas externas?",
      r: "Revisen qué datos entran en cada herramienta, retiren los que sobran y verifiquen la autorización de las personas." },
    { l: "A", n: "Asegurar autonomía y transparencia", p: "¿Las personas saben cuándo interactúan con una IA y pueden pedir una explicación o una revisión humana?",
      r: "Avisen cuando se usa IA y abran un canal para pedir explicación o revisión humana." },
    { l: "N", n: "Nombrar responsables", p: "¿Cada uso de IA tiene una persona responsable, con nombre y apellido?",
      r: "Asignen una persona responsable por cada uso de IA, con autoridad para pausarlo." },
    { l: "O", n: "Observar, auditar y corregir", p: "¿Revisan los resultados con regularidad y pueden detener o corregir el sistema a tiempo?",
      r: "Programen revisiones periódicas y definan cómo detener o corregir el sistema si falla." }
  ];

  function diagnostico() {
    pose("lista");
    estado.diagnostico = "";
    var puntos = [], dudas = 0, i = 0;
    decir([["Vamos a revisar tu organización con el ", { b: "framework HUMANO" }, ": seis preguntas, una por dimensión."],
           "Responde con lo primero que pienses. Al final te doy un diagnóstico orientativo y recomendaciones."]).then(siguiente);
    function siguiente() {
      if (i >= DIMENSIONES.length) return resultado();
      var d = DIMENSIONES[i];
      decir([[{ b: d.l + " · " + d.n + " (" + (i + 1) + " de 6)" }, "\n" + d.p]]).then(function () {
        opciones([
          { t: "Sí", ir: function () { puntos.push(2); i++; siguiente(); } },
          { t: "En parte", ir: function () { puntos.push(1); i++; siguiente(); } },
          { t: "No", ir: function () { puntos.push(0); i++; siguiente(); } },
          { t: "No sé", ir: function () { puntos.push(0); dudas++; i++; siguiente(); } }
        ]);
      });
    }
    function resultado() {
      pose("celebra");
      var total = puntos.reduce(function (a, b) { return a + b; }, 0);
      var nivel = total >= 10 ? "Sólido" : total >= 6 ? "En desarrollo" : "Inicial";
      var etiqueta = function (v) { return v === 2 ? "fortaleza" : v === 1 ? "a mejorar" : "prioridad"; };
      var resumenCorto = DIMENSIONES.map(function (d, k) { return d.n + ": " + etiqueta(puntos[k]); });
      var resumen = resumenCorto;
      var prioridades = DIMENSIONES.map(function (d, k) { return { d: d, v: puntos[k] }; })
        .filter(function (x) { return x.v < 2; }).sort(function (a, b) { return a.v - b.v; }).slice(0, 2);
      var servicio = {
        "Inicial": ["Te recomendamos empezar con el ", { b: "Diagnóstico HUMANA Express" }, " y el curso ", { b: "IA con criterio humano" }, " para tu equipo."],
        "En desarrollo": ["Te recomendamos una ", { b: "Política de IA para tu organización" }, " y el taller ", { b: "Audita tu IA en vivo" }, "."],
        "Sólido": ["Para mantenerlo, te recomendamos el ", { b: "Comité de Ética de IA como servicio" }, ", que revisa cada nuevo uso de IA."]
      }[nivel];
      estado.diagnostico = "HUMANO " + total + "/12 (" + nivel + ") · " + resumen.join(" · ");

      var items = DIMENSIONES.map(function (d, k) {
        return [{ b: d.l + " · " + d.n + ": " }, etiqueta(puntos[k])];
      });
      var pasos = prioridades.map(function (x) { return [{ b: x.d.n + ": " }, x.d.r]; });
      if (!pasos.length) pasos.push("Tienen bases sólidas en las seis dimensiones: documéntenlo y revísenlo con regularidad.");
      if (dudas) pasos.push("Respondiste “no sé” " + (dudas === 1 ? "una vez" : dudas + " veces") + ": la duda es el primer control de calidad.");
      pasos.push(servicio);
      ancla = null;
      tarjeta("Tu diagnóstico: " + nivel + " (" + total + " de 12)", items, null).then(function (primera) {
        ancla = primera;
        return tarjeta("Por dónde empezar", pasos, ["Diagnóstico orientativo. Para una revisión completa usa ",
          { a: "Love Audit AI", href: "https://acatherinebusinessintelligence.github.io/Love-Audit-AI/" }, "."]);
      }).then(function () {
        opciones([
          { t: "Sí, que el equipo revise mi diagnóstico", ir: contacto },
          { t: "Repetir el diagnóstico", sec: true, ir: diagnostico },
          volverInicio()
        ]);
      });
    }
  }

  // ------------------------------------------------------------------ contacto dentro del chat

  function contacto() {
    pose("explica");
    var intro = estado.diagnostico
      ? "¡Con gusto! Déjame tus datos y el equipo te escribe para revisar tu diagnóstico. También puedes hablar ya mismo por WhatsApp."
      : "¡Con gusto! Déjame tus datos y te escribimos. También puedes hablar ya mismo por WhatsApp.";
    decir([intro]).then(function () {
      limpiar();
      var f = el("form", "h-chat__formulario");
      f.noValidate = false;
      function campo(id, etiqueta, tipo, requerido, auto, valor) {
        var c = el("div", "h-campo");
        var l = el("label", null, etiqueta); l.htmlFor = id;
        var i = el("input"); i.id = id; i.name = id; i.type = tipo; i.required = !!requerido; i.autocomplete = auto; i.maxLength = 200;
        if (valor) i.value = valor;
        c.appendChild(l); c.appendChild(i); f.appendChild(c); return i;
      }
      var n = campo("nombre", "Nombre", "text", true, "name", estado.nombre);
      var c = campo("correo", "Correo", "email", true, "email");
      var t = campo("telefono", "Celular / WhatsApp (opcional)", "tel", false, "tel");
      var chk = el("div", "h-check");
      var cb = el("input"); cb.type = "checkbox"; cb.id = "autorizo-chat"; cb.required = true;
      var lb = el("label"); lb.htmlFor = "autorizo-chat";
      pintar(["Autorizo a la Fundación HUMANA IA a tratar mis datos para contactarme por correo, teléfono o WhatsApp, según la ",
              { a: "política de tratamiento de datos", href: "/privacidad/" }, "."], lb);
      chk.appendChild(cb); chk.appendChild(lb); f.appendChild(chk);
      var acciones = el("div", "h-chat__acciones");
      var enviar = el("button", "h-btn h-btn--compacto", "Enviar mis datos"); enviar.type = "submit";
      var wa = el("a", "h-btn h-btn--sec h-btn--compacto", "Ir a WhatsApp"); wa.href = cfg.whatsapp; wa.target = "_blank"; wa.rel = "noopener";
      var volver = el("button", "h-chat__saltar", "← Volver al inicio"); volver.type = "button";
      volver.addEventListener("click", function () { limpiar(); eco("Volver al inicio"); menu(true); });
      acciones.appendChild(enviar); acciones.appendChild(wa); acciones.appendChild(volver); f.appendChild(acciones);
      var aviso = el("p", "h-chat__aviso"); aviso.setAttribute("role", "alert"); f.appendChild(aviso);

      f.addEventListener("submit", function (e) {
        e.preventDefault();
        aviso.textContent = "";
        var datos = new URLSearchParams();
        datos.append("nombre", n.value.trim());
        datos.append("correo", c.value.trim());
        datos.append("telefono", t.value.trim());
        datos.append("origen", "huma");
        if (estado.perfil) datos.append("perfil", estado.perfil);
        if (estado.paisPropio || estado.pais) datos.append("pais", estado.paisPropio || estado.pais);
        if (estado.diagnostico) datos.append("diagnostico", estado.diagnostico);
        datos.append("autorizacion", cb.checked ? "si" : "");
        enviar.disabled = true;
        fetch("/registro/", { method: "POST", headers: { "Accept": "application/json" }, body: datos })
          .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
          .then(function (res) {
            if (!res.ok || !res.j.ok) { aviso.textContent = (res.j && res.j.error) || "No pudimos guardar tus datos. Intenta de nuevo."; enviar.disabled = false; return; }
            limpiar(); eco("Enviado ✓"); pose("celebra");
            decir([(estado.nombre ? "¡Gracias, " + estado.nombre + "!" : "¡Gracias!") + " Ya tenemos tus datos y te escribiremos pronto.",
                   "Mientras tanto, puedes seguir preguntándome."]).then(function () { menu(true); });
          })
          .catch(function () { aviso.textContent = "No hay conexión en este momento. Intenta de nuevo o escríbenos por WhatsApp."; enviar.disabled = false; });
      });
      $respuestas.appendChild(f);
      bajar();
      (n.value ? c : n).focus({ preventScroll: true });
    });
  }

  // ------------------------------------------------------------------ arranque

  var iniciada = false;

  function abrir() {
    if (iniciada) { $respuestas.querySelector("button, input") && $respuestas.querySelector("button, input").focus(); return; }
    iniciada = true;
    var vacio = document.getElementById("huma-vacio");
    if (vacio) vacio.remove();
    $iniciar.classList.add("h-huma--activa");
    saludo();
    if (window.matchMedia("(max-width: 860px)").matches) {
      document.body.classList.add("h-huma-enfoque");  // el chat ocupa la pantalla del celular
      window.scrollTo(0, 0);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    $mensajes = document.getElementById("huma-mensajes");
    $respuestas = document.getElementById("huma-respuestas");
    $chat = document.getElementById("huma-chat");
    $iniciar = document.getElementById("huma-iniciar");
    if (!$chat) return;
    $iniciar.addEventListener("click", abrir);
    var btnMenu = document.getElementById("huma-menu");
    if (btnMenu) btnMenu.addEventListener("click", function () {
      if (!iniciada) { abrir(); return; }
      limpiar(); eco("Menú"); menu(true);
    });
    var segundo = document.getElementById("huma-iniciar-2");
    if (segundo) segundo.addEventListener("click", abrir);
    if (/[?&]abrir=1/.test(location.search)) abrir();
    document.getElementById("huma-reiniciar").addEventListener("click", function () {
      $mensajes.textContent = ""; limpiar(); estado = { nombre: "", perfil: "", usaIA: "", pais: "", paisPropio: "", diagnostico: "" };
      iniciada = true; $iniciar.classList.add("h-huma--activa"); saludo();
    });
  });
})();
