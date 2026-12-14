
"use strict";

/*
 CASA-LUMI 4
 Pegatinas automáticas de la cocina
 Las imágenes están en assets/cocina/
*/

(() => {
  const BASE = "../assets/cocina/";

  const imagenFondo = document.getElementById("imagen-cocina");

  if (!imagenFondo) {
    console.warn("No se encontró imagen-cocina");
    return;
  }

  const escenario = imagenFondo.parentElement;
  if (!escenario) return;

  // No modificar el fondo original.
  if (getComputedStyle(escenario).position === "static") {
    escenario.style.position = "relative";
  }

  let pegatina = document.getElementById("pegatina-lumi-cocina");

  if (!pegatina) {
    pegatina = document.createElement("img");
    pegatina.id = "pegatina-lumi-cocina";
    pegatina.alt = "Lumi realizando una actividad";
    pegatina.hidden = true;

    Object.assign(pegatina.style, {
      position: "absolute",
      left: "32%",
      top: "30%",
      width: "34%",
      height: "auto",
      objectFit: "contain",
      zIndex: "5",
      pointerEvents: "none"
    });

    escenario.appendChild(pegatina);
  }

  const actividades = {
    "buscar-fruta": "buscar-fruta",
    "tomar-agua": "tomar-agua",
    "comer-galletitas": "comer-galletitas",
    "tomar-cafe": "tomar-cafe",
    "tomar-jugo": "tomar-jugo",
    "abrir-refrigerador": "abrir-refrigerador",
    "buscar-dulce": "buscar-dulce",
    "preparar-sandwich": "preparar-sandwich"
  };

  const cocinera = {
    "buscar-fruta": "cocina-cocinera-buscar-fruta(1).png",
    "cocinar": "cocina-cocinera-cocinar(1).png",
    "preparar-desayuno": "cocina-cocinera-preparar-desayuno(1).png",
    "preparar-dulce": "cocina-cocinera-preparar-dulce(1).png",
    "preparar-once": "cocina-cocinera-preparar-once(1).png",
    "preparar-sandwich": "cocina-cocinera-preparar-sandwich(1).png",
    "limpiar-cocina": "cocinera-limpiar-cocina.png"
  };

  const vestuarios = {
    "primavera": "primavera",
    "verano": "verano",
    "otono": "otono",
    "invierno": "invierno",
    "navidad": "navidad",
    "halloween": "halloween",
    "ano-nuevo": "ano-nuevo",
    "año-nuevo": "ano-nuevo",
    "fiestas-patrias": "fiestas-patrias",
    "san-valentin": "san-valentin",
    "pijama-verano": "pijama-verano",
    "pijama-invierno": "pijama-invierno"
  };

  const especiales = {
    "verano": {
      "buscar-fruta": "verano-buscar-fruta(2).png",
      "comer-galletitas": "verano-comer-galletitas(2).png",
      "tomar-agua": "verano-tomar-agua(2).png",
      "tomar-cafe": "verano-tomar-cafe(2).png",
      "tomar-jugo": "verano-tomar-jugo(2).png"
    },
    "san-valentin": {
      "abrir-refrigerador": "san-valentin-abrir-refrigerador(1).png",
      "buscar-dulce": "san-valentin-buscar-dulce(2).png",
      "buscar-fruta": "san-valentin-buscar-fruta(1).png",
      "comer-galletitas": "san-valentin-comer-galletitas(1).png",
      "preparar-sandwich": "san-valentin-preparar-sandwich(2).png",
      "tomar-agua": "san-valentin-tomar-agua(1).png",
      "tomar-cafe": "san-valentin-tomar-cafe(1).png",
      "tomar-jugo": "san-valentin-tomar-jugo(1).png"
    }
  };

  function normalizar(texto) {
    return String(texto || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function reconocerActividad(texto) {
    const a = normalizar(texto);

    if (a.includes("limpiar") || a.includes("ordenar"))
      return "limpiar-cocina";

    if (a.includes("desayuno"))
      return "preparar-desayuno";

    if (a.includes("preparar-once"))
      return "preparar-once";

    if (a.includes("cocinar"))
      return "cocinar";

    if (a.includes("preparar-dulce"))
      return "preparar-dulce";

    if (a.includes("buscar-fruta"))
      return "buscar-fruta";

    if (a.includes("buscar-dulce"))
      return "buscar-dulce";

    if (a.includes("sandwich"))
      return "preparar-sandwich";

    if (a.includes("refrigerador"))
      return "abrir-refrigerador";

    if (a.includes("galletita"))
      return "comer-galletitas";

    if (a.includes("tomar-agua"))
      return "tomar-agua";

    if (a.includes("tomar-cafe"))
      return "tomar-cafe";

    if (a.includes("tomar-jugo"))
      return "tomar-jugo";

    return null;
  }

  function reconocerVestuario(estado) {
    const texto = normalizar(
      estado.nombreVestuario || estado.vestuario
    );

    if (texto.includes("cocinera")) return "cocinera";

    for (const nombre of Object.keys(vestuarios)) {
      if (texto === nombre || texto.includes(nombre)) {
        return vestuarios[nombre];
      }
    }

    return null;
  }

  function elegirArchivo(vestuario, actividad) {
    if (vestuario === "cocinera") {
      return cocinera[actividad] || null;
    }

    if (!actividades[actividad]) return null;

    if (especiales[vestuario]?.[actividad]) {
      return especiales[vestuario][actividad];
    }

    return vestuario
      ? `${vestuario}-${actividades[actividad]}.png`
      : null;
  }

  let rutaActual = "";
  let solicitud = 0;

  function ocultar() {
    pegatina.hidden = true;
    pegatina.style.display = "none";
  }

  function actualizar(estado) {
    const version = ++solicitud;

    if (
      !estado ||
      normalizar(estado.habitacion) !== "cocina"
    ) {
      rutaActual = "";
      ocultar();
      return;
    }

    const actividad = reconocerActividad(estado.actividad);
    const vestuario = reconocerVestuario(estado);

    const archivo = elegirArchivo(vestuario, actividad);

    if (!archivo) {
      rutaActual = "";
      ocultar();
      return;
    }

    const ruta = BASE + archivo;

    if (ruta === rutaActual && pegatina.complete &&
        pegatina.naturalWidth > 0) {
      pegatina.style.display = "block";
      pegatina.hidden = false;
      return;
    }

    rutaActual = ruta;
    ocultar();

    const comprobacion = new Image();

    comprobacion.onload = () => {
      if (version !== solicitud) return;
      pegatina.src = ruta;
      pegatina.style.display = "block";
      pegatina.hidden = false;
    };

    comprobacion.onerror = () => {
      if (version !== solicitud) return;
      console.warn("Pegatina no encontrada:", ruta);
      ocultar();
    };

    comprobacion.src = ruta;
  }

  window.addEventListener("casaLumi:estado", evento => {
    actualizar(evento.detail);
  });

  if (window.CasaLumi?.obtenerEstado) {
    actualizar(window.CasaLumi.obtenerEstado());
  }
})();
