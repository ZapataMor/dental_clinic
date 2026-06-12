/* ============================================================
   DentalClinic — Interacciones
   1. Header con sombra al hacer scroll
   2. Menú móvil
   3. Revelado de secciones con IntersectionObserver
   ============================================================ */

(function () {
  "use strict";

  /* ---------- 1. Header con sombra al hacer scroll ---------- */
  var header = document.querySelector(".header");
  function actualizarHeader() {
    if (window.scrollY > 12) {
      header.classList.add("con-scroll");
    } else {
      header.classList.remove("con-scroll");
    }
  }
  window.addEventListener("scroll", actualizarHeader, { passive: true });
  actualizarHeader();

  /* ---------- 2. Menú móvil ---------- */
  var botonMenu = document.querySelector(".hamburguesa");
  var menuMovil = document.querySelector(".menu-movil");

  function cerrarMenu() {
    botonMenu.classList.remove("abierto");
    menuMovil.classList.remove("abierto");
    botonMenu.setAttribute("aria-expanded", "false");
  }

  botonMenu.addEventListener("click", function () {
    var abierto = menuMovil.classList.toggle("abierto");
    botonMenu.classList.toggle("abierto", abierto);
    botonMenu.setAttribute("aria-expanded", abierto ? "true" : "false");
  });

  // Cerrar el menú al elegir una sección
  menuMovil.querySelectorAll("a").forEach(function (enlace) {
    enlace.addEventListener("click", cerrarMenu);
  });

  /* ---------- 3. Revelado al hacer scroll ---------- */
  var elementos = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observador = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (entrada) {
          if (entrada.isIntersecting) {
            entrada.target.classList.add("visible");
            observador.unobserve(entrada.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    elementos.forEach(function (el) { observador.observe(el); });
  } else {
    // Respaldo: mostrar todo si el navegador no soporta el observer
    elementos.forEach(function (el) { el.classList.add("visible"); });
  }
})();
