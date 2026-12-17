
/*
 * CASA-LUMI 4
 * Pegatinas del baño
 *
 * app.js controla las actividades.
 * Este archivo muestra las pegatinas.
 * Las imágenes están en assets/bano/
 */

(() => {
  "use strict";

  // Ruta calculada desde pegatinas.js,
  // no desde la página del baño.
  const script = document.currentScript;
  const BASE = new URL(
    "../../assets/bano/",
    script ? script.src : location.href
  );

  const ARCHIVOS = {
    verano: {
      lavar: "bano_pijama_verano_lavar_cara.png",
      cepillar: "bano_pijama_verano_cepillar_dientes.png",
      peinar: "bano_pijama_verano_peinarse.png"
    },

    invierno: {
      lavar: "bano_pijama_invierno_lavar_cara.png",
      cepillar: "bano_pijama_invierno_cepillar_dientes.png",
      peinar: "bano_pijama_invierno_peinarse.png"
    },

    banarse: "bano-banarse.png"
  };

  let imagen = null;
  let rutaActual = "";
  let solicitud = 0;

  function normalizar(valor) {
    return String(valor || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function obtenerEstacion(estado) {
    const ropa = normalizar(
      estado.nombreVestuario || estado.vestuario
    );

    if (ropa.includes("invierno")) return "invierno";
    if (ropa.includes("verano")) return "verano";

    const mes = new Date().getMonth() + 1;

    return mes >= 9 || mes <= 3
      ? "verano"
      : "invierno";
  }

  function obtenerActividad(estado) {
    const actividad = normalizar(estado.actividad);

    if (/banar|duchar|ducha/.test(actividad)) {
      return "banarse";
    }

    if (/cara|rostro/.test(actividad)) {
      return "lavar";
    }

    if (/cepillar|dientes/.test(actividad)) {
      return "cepillar";
    }

    if (/peinar|cabello|pelo/.test(actividad)) {
      return "peinar";
    }

    return null;
  }

  function prepararImagen() {
    const escenario = document.getElementById("escenario");

    if (!escenario) return false;

    imagen = document.getElementById("pegatina-lumi");

    if (!imagen) {
      imagen = document.createElement("img");
      imagen.id = "pegatina-lumi";
      imagen.alt = "Lumi en el baño";
      escenario.appendChild(imagen);
    }

    imagen.style.position = "absolute";
    imagen.style.inset = "0";
    imagen.style.width = "100%";
    imagen.style.height = "100%";
    imagen.style.objectFit = "contain";
    imagen.style.zIndex = "1";
    imagen.style.pointerEvents = "none";

    imagen.hidden = true;

    return true;
  }

  function ocultar() {
    solicitud++;
    rutaActual = "";

    if (imagen) {
      imagen.hidden = true;
      imagen.removeAttribute("src");
    }
  }

  function actualizar(estado) {
    if (!imagen && !prepararImagen()) return;

    if (!estado || estado.habitacion !== "bano") {
      ocultar();
      return;
    }

    const actividad = obtenerActividad(estado);

    if (!actividad) {
      ocultar();
      return;
    }

    const estacion = obtenerEstacion(estado);

    const archivo = actividad === "banarse"
      ? ARCHIVOS.banarse
      : ARCHIVOS[estacion][actividad];

    const ruta = new URL(archivo, BASE).href;

    if (ruta === rutaActual) return;

    rutaActual = ruta;
    imagen.hidden = true;

    const identificador = ++solicitud;
    const prueba = new Image();

    prueba.onload = () => {
      if (identificador !== solicitud) return;

      imagen.src = ruta;
      imagen.hidden = false;
    };

    prueba.onerror = () => {
      if (identificador !== solicitud) return;

      imagen.hidden = true;

      console.warn(
        "Casa-Lumi: pegatina no encontrada:",
        ruta
      );
    };

    prueba.src = ruta;
  }

  function iniciar() {
    if (!prepararImagen()) return;

    window.addEventListener(
      "casaLumi:estado",
      evento => actualizar(evento.detail)
    );

    actualizar(
      window.CasaLumi?.obtenerEstado?.()
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      iniciar,
      { once: true }
    );
  } else {
    iniciar();
  }

  window.addEventListener("pageshow", () => {
    actualizar(
      window.CasaLumi?.obtenerEstado?.()
    );
  });
})();
