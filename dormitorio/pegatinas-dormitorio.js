
"use strict";

/*
 CASA-LUMI 4
 PEGATINAS AUTOMÁTICAS DEL DORMITORIO

 - Solo pijama de verano e invierno.
 - Sin botones para cambiar actividades.
 - No modifica los fondos originales.
 - Las imágenes están en assets/dormitorio/.
 - Recibe las actividades desde app.js.
*/

(() => {

  const escena =
    document.getElementById("escenario");

  const fondo =
    document.getElementById("imagen-dormitorio");

  if (!escena || !fondo) {
    console.warn(
      "Casa-Lumi: no se encontró el escenario del dormitorio."
    );
    return;
  }

  const BASE = "../assets/dormitorio/";

  if (getComputedStyle(escena).position === "static") {
    escena.style.position = "relative";
  }

  // Utilizar la pegatina existente o crearla.
  let pegatina =
    document.getElementById("pegatina-lumi");

  if (!pegatina) {
    pegatina = document.createElement("img");
    pegatina.id = "pegatina-lumi";
    escena.appendChild(pegatina);
  }

  pegatina.alt = "Lumi en su dormitorio";
  pegatina.hidden = true;

  Object.assign(pegatina.style, {
    position: "absolute",
    left: "34%",
    top: "43%",
    width: "32%",
    height: "auto",
    zIndex: "3",
    pointerEvents: "none",
    objectFit: "contain"
  });

  /*
   NOMBRES DE LAS PEGATINAS

   Se mantienen los nombres originales
   de las imágenes ya subidas.
  */

  const archivos = {

    dormir: {
      verano: "lumi-dormir-verano.png",
      invierno: "dormitorio-pijama-invierno-dormir.png"
    },

    leer: {
      verano: "dormitorio-pijama-verano-leer.png",
      invierno: "dormitorio-pijama-invierno-leer.png"
    },

    ordenar: {
      verano: "dormitorio-pijama-verano-ordenar.png",
      invierno: "dormitorio-pijama-invierno-ordenar.png"
    },

    despertar: {
      verano: "dormitorio-pijama-verano-despertar.png",
      invierno: "dormitorio-pijama-invierno-despertar.png"
    },

    descansar: {
      verano: "dormitorio-pijama-verano-descansar.png",
      invierno: "dormitorio-pijama-invierno-descansar.png"
    },

    cambiarse: {
      verano: "dormitorio-pijama-verano-cambiarse.png",
      invierno: "dormitorio-pijama-invierno-cambiarse.png"
    },

    hacerCama: {
      verano: "dormitorio-pijama-verano-hacer-cama.png",
      invierno: "dormitorio-pijama-invierno-hacer-cama.png"
    }

  };

  /*
   TEMPORADA

   Verano: septiembre a marzo.
   Invierno: abril a agosto.

   Conservamos el criterio de temporada
   que utiliza actualmente Casa-Lumi.
  */

  function obtenerTemporada() {
    const mes = new Date().getMonth() + 1;

    return mes >= 9 || mes <= 3
      ? "verano"
      : "invierno";
  }

  function normalizar(texto) {
    return String(texto || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  }

  /*
   RECONOCER ACTIVIDAD DE LA AUTONOMÍA
  */

  function reconocerActividad(texto) {
    const actividad = normalizar(texto);

    if (
      actividad.includes("hacer la cama") ||
      actividad.includes("hacer cama") ||
      actividad.includes("tender la cama")
    ) {
      return "hacerCama";
    }

    if (
      actividad.includes("ordenar") ||
      actividad.includes("ordenando")
    ) {
      return "ordenar";
    }

    if (
      actividad.includes("despertar") ||
      actividad.includes("despertando")
    ) {
      return "despertar";
    }

    if (
      actividad.includes("cambiarse") ||
      actividad.includes("cambiar pijama") ||
      actividad.includes("cambiarse de ropa") ||
      actividad.includes("ponerse el pijama")
    ) {
      return "cambiarse";
    }

    if (
      actividad.includes("descansar") ||
      actividad.includes("descansando")
    ) {
      return "descansar";
    }

    if (
      actividad.includes("leer") ||
      actividad.includes("leyendo")
    ) {
      return "leer";
    }

    if (
      actividad.includes("dormir") ||
      actividad.includes("durmiendo")
    ) {
      return "dormir";
    }

    return null;
  }

  /*
   POSICIONES PROVISIONALES

   Todas las pegatinas utilizan
   inicialmente la misma posición.

   Se pueden ajustar por actividad
   después de comprobarlas sobre
   el fondo original.
  */

  const posiciones = {
    dormir: {
      left: "34%",
      top: "43%",
      width: "32%"
    },

    leer: {
      left: "34%",
      top: "43%",
      width: "32%"
    },

    ordenar: {
      left: "34%",
      top: "43%",
      width: "32%"
    },

    despertar: {
      left: "34%",
      top: "43%",
      width: "32%"
    },

    descansar: {
      left: "34%",
      top: "43%",
      width: "32%"
    },

    cambiarse: {
      left: "34%",
      top: "43%",
      width: "32%"
    },

    hacerCama: {
      left: "34%",
      top: "43%",
      width: "32%"
    }
  };

  function aplicarPosicion(actividad) {
    const posicion = posiciones[actividad];

    if (!posicion) return;

    pegatina.style.left = posicion.left;
    pegatina.style.top = posicion.top;
    pegatina.style.width = posicion.width;
  }

  let version = 0;
  let rutaActual = "";

  function ocultar() {
    pegatina.hidden = true;
    pegatina.style.display = "none";
  }

  function mostrar() {
    pegatina.style.display = "block";
    pegatina.hidden = false;
  }

  /*
   ACTUALIZAR PEGATINA SEGÚN
   EL ESTADO DE CASA-LUMI
  */

  function actualizar(estado) {
    const solicitud = ++version;

    if (
      !estado ||
      normalizar(estado.habitacion) !== "dormitorio"
    ) {
      rutaActual = "";
      ocultar();
      return;
    }

    const actividad =
      reconocerActividad(estado.actividad);

    if (!actividad) {
      rutaActual = "";
      ocultar();
      return;
    }

    const temporada = obtenerTemporada();

    const archivo =
      archivos[actividad]?.[temporada];

    if (!archivo) {
      rutaActual = "";
      ocultar();
      return;
    }

    const ruta = BASE + archivo;

    aplicarPosicion(actividad);

    if (
      ruta === rutaActual &&
      pegatina.complete &&
      pegatina.naturalWidth > 0
    ) {
      mostrar();
      return;
    }

    rutaActual = ruta;
    ocultar();

    const prueba = new Image();

    prueba.onload = () => {
      if (solicitud !== version) return;

      pegatina.src = ruta;
      mostrar();
    };

    prueba.onerror = () => {
      if (solicitud !== version) return;

      console.warn(
        "Casa-Lumi: pegatina no encontrada:",
        ruta
      );

      ocultar();
    };

    prueba.src = ruta;
  }

  /*
   CONEXIÓN CON LA AUTONOMÍA
  */

  window.addEventListener(
    "casaLumi:estado",
    evento => {
      actualizar(evento.detail);
    }
  );

  // Recuperar el estado al abrir el dormitorio.
  function conectarEstadoInicial() {
    if (window.CasaLumi?.obtenerEstado) {
      actualizar(
        window.CasaLumi.obtenerEstado()
      );
    }
  }

  conectarEstadoInicial();

  window.addEventListener(
    "load",
    conectarEstadoInicial
  );

  // Revisar cambios de temporada al volver.
  document.addEventListener(
    "visibilitychange",
    () => {
      if (!document.hidden) {
        conectarEstadoInicial();
      }
    }
  );

})();
