/*
 * CASA-LUMI 4
 * Pegatinas del baño
 *
 * Control de actividades: ../app.js
 * Imágenes originales: assets/bano/
 */

(() => {
  "use strict";

  // Ruta absoluta calculada desde este archivo.
  // Evita que las imágenes se busquen dentro de
  // bano/pegatinas/ por equivocación.
  const ASSETS = new URL(
    "../../assets/bano/",
    document.currentScript?.src || location.href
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

  let pegatina = null;
  let ultimaRuta = "";
  let solicitud = 0;

  function prepararEscenario() {
    const escenario = document.getElementById("escenario");
    if (!escenario) return false;

    pegatina = document.getElementById("pegatina-lumi");

    if (!pegatina) {
      pegatina = document.createElement("img");
      pegatina.id = "pegatina-lumi";
      pegatina.alt = "Lumi realizando su actividad";
      escenario.appendChild(pegatina);
    }

    Object.assign(pegatina.style, {
      position: "absolute",
      inset: "0",
      width: "100%",
      height: "100%",
      objectFit: "contain",
      zIndex: "1",
      pointerEvents: "none"
    });

    pegatina.hidden = true;
    return true;
  }

  function normalizar(texto) {
    return String(texto || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function temporada(estado) {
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

  function actividadCorrespondiente(estado) {
    const actividad = normalizar(estado.actividad);

    if (
      actividad.includes("banar") ||
      actividad.includes("ducha")
    ) {
      return "banarse";
    }

    if (
      actividad.includes("lavar") &&
      (actividad.includes("cara") ||
       actividad.includes("rostro"))
    ) {
      return "lavar";
    }

    if (
      actividad.includes("cepillar") ||
      actividad.includes("dientes")
    ) {
      return "cepillar";
    }

    if (
      actividad.includes("peinar") ||
      actividad.includes("cabello")
    ) {
      return "peinar";
    }

    return null;
  }

  function ocultar() {
    solicitud++;
    ultimaRuta = "";

    if (pegatina) {
      pegatina.hidden = true;
      pegatina.removeAttribute("src");
    }
  }

  function actualizar(estado) {
    if (!pegatina && !prepararEscenario()) return;

    if (!estado || estado.habitacion !== "bano") {
      ocultar();
      return;
    }

    const actividad = actividadCorrespondiente(estado);

    if (!actividad) {
      ocultar();
      return;
    }

    const estacion = temporada(estado);

    const archivo = actividad === "banarse"
      ? ARCHIVOS.banarse
      : ARCHIVOS[estacion][actividad];

    const ruta = new URL(archivo, ASSETS).href;

    if (ruta === ultimaRuta) return;

    ultimaRuta = ruta;
    pegatina.hidden = true;

    const actual = ++solicitud;
    const prueba = new Image();

    prueba.onload = () => {
      if (actual !== solicitud) return;
      pegatina.src = ruta;
      pegatina.hidden = false;
    };

    prueba.onerror = () => {
      if (actual !== solicitud) return;

      pegatina.hidden = true;
      console.warn(
        "Casa-Lumi: no se encontró la pegatina:",
        ruta
      );
    };

    prueba.src = ruta;
  }

  function sincronizar(evento) {
    actualizar(evento.detail);
  }

  function iniciar() {
    if (!prepararEscenario()) return;

    window.removeEventListener(
      "casaLumi:estado",
      sincronizar
    );

    window.addEventListener(
      "casaLumi:estado",
      sincronizar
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
