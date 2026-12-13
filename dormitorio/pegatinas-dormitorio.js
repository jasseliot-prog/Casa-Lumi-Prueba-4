"use strict";

/* CASA-LUMI · PEGATINAS DEL DORMITORIO */

(() => {
  const imagen = document.getElementById("imagen-dormitorio");
  if (!imagen) return;

  const escena = document.getElementById("escenario");
  if (!escena) return;

  const pegatina = document.createElement("img");
  pegatina.id = "pegatina-lumi";
  pegatina.alt = "Lumi en su dormitorio";
  pegatina.hidden = true;

  Object.assign(pegatina.style, {
    position: "absolute",
    width: "32%",
    left: "34%",
    top: "43%",
    height: "auto",
    zIndex: "3",
    pointerEvents: "none"
  });

  escena.appendChild(pegatina);

  const base = "../assets/dormitorio/pegatinas/";

  const archivos = {
    dormir: {
      verano: "lumi-dormir-verano.png",
      invierno: "lumi-dormir-invierno.png"
    },
    descansar: {
      verano: "lumi-descansar-verano.png",
      invierno: "lumi-descansar-invierno.png"
    },
    despertar: {
      verano: "lumi-despertar-verano.png",
      invierno: "lumi-despertar-invierno.png"
    },
    cambiarse: {
      verano: "lumi-cambiarse-verano.png",
      invierno: "lumi-cambiarse-invierno.png"
    },
    hacerCama: {
      verano: "lumi-hacer-cama-verano.png",
      invierno: "lumi-hacer-cama-invierno.png"
    }
  };

  function temporada() {
    const mes = new Date().getMonth() + 1;
    return mes >= 9 || mes <= 3
      ? "verano"
      : "invierno";
  }

  function actualizar(estado) {
    if (!estado || estado.habitacion !== "dormitorio") {
      pegatina.hidden = true;
      return;
    }

    const actividad = String(estado.actividad || "")
      .toLowerCase();

    let accion = null;

    if (actividad.includes("dormir")) accion = "dormir";
    else if (actividad.includes("descans")) accion = "descansar";
    else if (actividad.includes("despert")) accion = "despertar";
    else if (actividad.includes("cambiar")) accion = "cambiarse";
    else if (actividad.includes("hacer") &&
             actividad.includes("cama")) accion = "hacerCama";

    if (!accion) {
      pegatina.hidden = true;
      return;
    }

    const archivo = archivos[accion][temporada()];
    const ruta = base + archivo;

    if (pegatina.getAttribute("src") !== ruta) {
      pegatina.hidden = true;
      pegatina.src = ruta;
    }
  }

  pegatina.addEventListener("load", () => {
    pegatina.hidden = false;
  });

  pegatina.addEventListener("error", () => {
    pegatina.hidden = true;
  });

  window.addEventListener("casaLumi:estado", evento => {
    actualizar(evento.detail);
  });

  if (window.CasaLumi?.obtenerEstado) {
    actualizar(window.CasaLumi.obtenerEstado());
  }
})();
