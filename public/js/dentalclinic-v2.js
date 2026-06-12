/* ============================================================
   DentalClinic v2 — Interacciones
   1. Cabecera con scroll          5. Selector de servicios
   2. Menú móvil inmersivo         6. Galería: arrastre + tilt
   3. Revelado con observer        7. Lightbox accesible
   4. Recorrido del paciente       8. Parallax del hero
   ============================================================ */

(function () {
  "use strict";

  var movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Cabecera con scroll ---------- */
  var cabecera = document.querySelector(".cabecera");
  function alScroll() {
    cabecera.classList.toggle("con-scroll", window.scrollY > 24);
  }
  window.addEventListener("scroll", alScroll, { passive: true });
  alScroll();

  /* ---------- 2. Menú móvil inmersivo ---------- */
  var burger = document.querySelector(".nav-burger");
  burger.addEventListener("click", function () {
    var abierto = document.body.classList.toggle("menu-abierto");
    burger.setAttribute("aria-expanded", abierto ? "true" : "false");
  });
  document.querySelectorAll(".menu-overlay a").forEach(function (a) {
    a.addEventListener("click", function () {
      document.body.classList.remove("menu-abierto");
      burger.setAttribute("aria-expanded", "false");
    });
  });

  /* ---------- 3. Revelado al hacer scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var obsReveal = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          obsReveal.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { obsReveal.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- 4. Recorrido del paciente ---------- */
  var lineaTiempo = document.querySelector(".linea-tiempo");
  var progreso = document.querySelector(".linea-progreso");
  var pasos = document.querySelectorAll(".paso");

  // La línea se dibuja según el avance del scroll dentro de la sección
  function dibujarProgreso() {
    if (!lineaTiempo) { return; }
    var r = lineaTiempo.getBoundingClientRect();
    var activador = window.innerHeight * 0.62;
    var avance = (activador - r.top) / r.height;
    avance = Math.max(0, Math.min(1, avance));
    progreso.style.transform = (window.innerWidth <= 920 ? "" : "translateX(-50%) ") + "scaleY(" + avance + ")";
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (!ticking) {
      window.requestAnimationFrame(function () { dibujarProgreso(); ticking = false; });
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener("resize", dibujarProgreso);
  dibujarProgreso();

  // Cada paso se activa al entrar en pantalla
  if ("IntersectionObserver" in window) {
    var obsPasos = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("activo"); }
      });
    }, { threshold: 0.45 });
    pasos.forEach(function (p) { obsPasos.observe(p); });
  } else {
    pasos.forEach(function (p) { p.classList.add("activo"); });
  }

  /* ---------- 5. Selector interactivo de servicios ---------- */
  var tabs = document.querySelectorAll(".servicio-tab");
  var panelMedia = document.querySelector(".panel-media");
  var panelInfo = document.querySelector(".panel-info");
  var panelImg = document.getElementById("panel-img");
  var panelTitulo = document.getElementById("panel-titulo");
  var panelTexto = document.getElementById("panel-texto");
  var cambiando = null;

  function activarServicio(tab) {
    if (tab.classList.contains("activo")) { return; }
    tabs.forEach(function (t) {
      t.classList.remove("activo");
      t.setAttribute("aria-selected", "false");
    });
    tab.classList.add("activo");
    tab.setAttribute("aria-selected", "true");

    // Transición: desvanecer, cambiar contenido, reaparecer
    panelMedia.classList.add("cambiando");
    panelInfo.classList.add("cambiando");
    window.clearTimeout(cambiando);
    cambiando = window.setTimeout(function () {
      panelImg.src = tab.dataset.img;
      panelImg.alt = tab.dataset.alt;
      panelTitulo.textContent = tab.dataset.titulo;
      panelTexto.textContent = tab.dataset.desc;
      panelMedia.classList.remove("cambiando");
      panelInfo.classList.remove("cambiando");
    }, 330);
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () { activarServicio(tab); });
    // Navegación con flechas del teclado dentro del tablist
    tab.addEventListener("keydown", function (ev) {
      var lista = Array.prototype.slice.call(tabs);
      var i = lista.indexOf(tab);
      var destino = null;
      if (ev.key === "ArrowDown" || ev.key === "ArrowRight") { destino = lista[(i + 1) % lista.length]; }
      if (ev.key === "ArrowUp" || ev.key === "ArrowLeft") { destino = lista[(i - 1 + lista.length) % lista.length]; }
      if (destino) { ev.preventDefault(); destino.focus(); activarServicio(destino); }
    });
  });

  /* ---------- 6. Galería: arrastre + inclinación 3D ---------- */
  var pista = document.querySelector(".galeria2-pista");
  var arrastrando = false;
  var seMovio = false;
  var inicioX = 0;
  var inicioScroll = 0;

  pista.addEventListener("pointerdown", function (ev) {
    if (ev.pointerType === "touch") { return; } // el táctil ya desplaza nativo
    arrastrando = true;
    seMovio = false;
    inicioX = ev.clientX;
    inicioScroll = pista.scrollLeft;
    pista.classList.add("arrastrando");
    pista.setPointerCapture(ev.pointerId);
  });
  pista.addEventListener("pointermove", function (ev) {
    if (!arrastrando) { return; }
    var delta = ev.clientX - inicioX;
    if (Math.abs(delta) > 6) { seMovio = true; }
    pista.scrollLeft = inicioScroll - delta;
  });
  function soltar() {
    arrastrando = false;
    pista.classList.remove("arrastrando");
  }
  pista.addEventListener("pointerup", soltar);
  pista.addEventListener("pointercancel", soltar);

  // Inclinación 3D al pasar el cursor (solo escritorio, sin movimiento reducido)
  if (!movimientoReducido && window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".obra").forEach(function (obra) {
      var marco = obra.querySelector(".obra-marco");
      obra.addEventListener("mousemove", function (ev) {
        var r = obra.getBoundingClientRect();
        var px = (ev.clientX - r.left) / r.width - 0.5;
        var py = (ev.clientY - r.top) / r.height - 0.5;
        marco.style.transform = "rotateY(" + (px * 9) + "deg) rotateX(" + (py * -9) + "deg)";
      });
      obra.addEventListener("mouseleave", function () {
        marco.style.transform = "rotateY(0deg) rotateX(0deg)";
      });
    });
  }

  /* ---------- 7. Lightbox ---------- */
  var lightbox = document.querySelector(".lightbox");
  var lbImg = lightbox.querySelector("img");
  var lbCaption = lightbox.querySelector("figcaption");
  var lbCerrar = lightbox.querySelector(".lightbox-cerrar");
  var obras = Array.prototype.slice.call(document.querySelectorAll(".obra-boton"));
  var indiceActual = 0;

  function abrirLightbox(i) {
    indiceActual = (i + obras.length) % obras.length;
    var img = obras[indiceActual].querySelector("img");
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = obras[indiceActual].dataset.pie;
    lightbox.classList.add("abierto");
    lightbox.setAttribute("aria-hidden", "false");
    lbCerrar.focus();
  }
  function cerrarLightbox() {
    lightbox.classList.remove("abierto");
    lightbox.setAttribute("aria-hidden", "true");
    obras[indiceActual].focus();
  }

  obras.forEach(function (boton, i) {
    boton.addEventListener("click", function () {
      if (seMovio) { seMovio = false; return; } // era un arrastre, no un clic
      abrirLightbox(i);
    });
  });
  lbCerrar.addEventListener("click", cerrarLightbox);
  lightbox.querySelector(".lightbox-prev").addEventListener("click", function () { abrirLightbox(indiceActual - 1); });
  lightbox.querySelector(".lightbox-next").addEventListener("click", function () { abrirLightbox(indiceActual + 1); });
  lightbox.addEventListener("click", function (ev) {
    if (ev.target === lightbox) { cerrarLightbox(); }
  });
  document.addEventListener("keydown", function (ev) {
    if (!lightbox.classList.contains("abierto")) { return; }
    if (ev.key === "Escape") { cerrarLightbox(); }
    if (ev.key === "ArrowLeft") { abrirLightbox(indiceActual - 1); }
    if (ev.key === "ArrowRight") { abrirLightbox(indiceActual + 1); }
  });

  /* ---------- 8. Parallax con el mouse en el hero ---------- */
  if (!movimientoReducido && window.matchMedia("(hover: hover)").matches) {
    var hero = document.querySelector(".hero2");
    var capas = document.querySelectorAll(".hero2 .capa");
    hero.addEventListener("mousemove", function (ev) {
      var r = hero.getBoundingClientRect();
      var x = (ev.clientX - r.left) / r.width - 0.5;
      var y = (ev.clientY - r.top) / r.height - 0.5;
      capas.forEach(function (capa) {
        var d = parseFloat(capa.dataset.depth || 0) * 100;
        capa.style.translate = (-x * d) + "px " + (-y * d) + "px";
      });
    });
    hero.addEventListener("mouseleave", function () {
      capas.forEach(function (capa) { capa.style.translate = "0px 0px"; });
    });
  }
})();
