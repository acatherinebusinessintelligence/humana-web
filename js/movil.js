/* Ajustes solo para celular: carruseles horizontales y bloques plegables ("Ver más").
   No cambia el contenido: solo cómo se presenta en pantallas pequeñas. */
(function () {
  "use strict";
  var movil = window.matchMedia("(max-width: 760px)");

  // Grupos de tarjetas que en celular se deslizan de lado en vez de apilarse.
  var CARRUSELES = [
    ".h-seccion .h-cuatro", ".h-seccion .h-tres", ".h-recorrido", ".h-principios",
    ".h-categorias", ".h-marcos", ".h-seccion .h-dos"
  ];

  // Bloques largos que en celular muestran el inicio y un botón "Ver más".
  var PLEGABLES = [
    "#equipo .h-aliada", "#alianzas .h-aliada", "#frameworks .h-humano", "#frameworks .h-respeto",
    ".h-norma", ".h-ficha"
  ];

  function carruseles() {
    CARRUSELES.forEach(function (sel) {
      Array.prototype.forEach.call(document.querySelectorAll(sel), function (g) {
        if (g.classList.contains("h-carrusel") || g.children.length < 2) return;
        g.classList.add("h-carrusel");
        g.setAttribute("tabindex", "0");
        if (!g.getAttribute("aria-label")) g.setAttribute("aria-label", "Tarjetas: desliza para ver más");
        var pista = document.createElement("p");
        pista.className = "h-carrusel__pista";
        pista.setAttribute("aria-hidden", "true");
        pista.textContent = "Desliza para ver más · 1 de " + g.children.length;
        g.parentNode.insertBefore(pista, g.nextSibling);
        g.addEventListener("scroll", function () {
          var ancho = g.children[0].getBoundingClientRect().width || 1;
          var i = Math.min(g.children.length, Math.round(g.scrollLeft / ancho) + 1);
          pista.textContent = "Desliza para ver más · " + i + " de " + g.children.length;
        }, { passive: true });
      });
    });
  }

  function plegables() {
    PLEGABLES.forEach(function (sel) {
      Array.prototype.forEach.call(document.querySelectorAll(sel), function (card) {
        if (card.querySelector(".h-plegable__cuerpo")) return;
        var cuerpo = document.createElement("div");
        cuerpo.className = "h-plegable__cuerpo";
        while (card.firstChild) cuerpo.appendChild(card.firstChild);
        card.appendChild(cuerpo);
        if (cuerpo.scrollHeight < 520) { card.classList.add("h-plegable--corto"); return; }
        card.classList.add("h-plegable");
        var b = document.createElement("button");
        b.type = "button";
        b.className = "h-plegable__btn";
        b.setAttribute("aria-expanded", "false");
        b.textContent = "Ver más";
        b.addEventListener("click", function () {
          var abierto = card.classList.toggle("h-plegable--abierto");
          b.setAttribute("aria-expanded", abierto ? "true" : "false");
          b.textContent = abierto ? "Ver menos" : "Ver más";
          if (!abierto) card.scrollIntoView({ block: "nearest" });
        });
        card.appendChild(b);
      });
    });
  }

  function aplicar() {
    if (!movil.matches) return;
    carruseles();
    plegables();
  }

  document.addEventListener("DOMContentLoaded", aplicar);
  if (movil.addEventListener) movil.addEventListener("change", function () { if (movil.matches) aplicar(); });
})();
