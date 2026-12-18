
"use strict";

/*
 CASA-LUMI 4
 CONECTOR COMPLETO DE PEGATINAS DE COCINA
 Lee los nombres originales de assets/cocina/
 Respeta archivos con (1), (2), etc.
*/

(() => {
  const BASE = "../assets/cocina/";

  const imagenFondo = document.getElementById("imagen-cocina");

  if (!imagenFondo) {
    console.warn("Casa-Lumi: no se encontró imagen-cocina");
    return;
  }

  const escenario = imagenFondo.parentElement;
  if (!escenario) return;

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
      pointerEvents: "none",
      display: "none"
    });

    escenario.appendChild(pegatina);
  }

  // Prefijos exactos de las imágenes existentes.
  const vestuarios = [
    "primavera",
    "verano",
    "otono",
    "invierno",
    "navidad",
    "halloween",
    "ano-nuevo",
    "fiestas-patrias",
    "san-valentin",
    "pijama-verano",
    "pijama-invierno"
  ];

  // Nombres de actividades de las pegatinas.
  const actividades = [
    "abrir-refrigerador",
    "buscar-dulce",
    "buscar-fruta",
    "comer-galletitas",
    "preparar-sandwich",
    "tomar-agua",
    "tomar-cafe",
    "tomar-jugo"
  ];

  // Archivos que llevan números en el nombre.
  const archivosEspeciales = {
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

  // Pegatinas especiales de cocina.
  const especialesCocina = {
    "buscar-fruta": "cocina-cocinera-buscar-fruta(1).png",
    "cocinar": "cocina-cocinera-cocinar(1).png",
    "preparar-desayuno": "cocina-cocinera-preparar-desayuno(1).png",
    "preparar-dulce": "cocina-cocinera-preparar-dulce(1).png",
    "preparar-once": "cocina-cocinera-preparar-once(1).png",
    "preparar-sandwich": "cocina-cocinera-preparar-sandwich(1).png",
    "limpiar-cocina": "cocinera-limpiar-cocina.png"
  };

  function normalizar(texto) {
    return String(texto || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  // Reconoce tanto las actividades actuales como sus variantes.
  function reconocerActividad(texto) {
    const a = normalizar(texto);

    if (a.includes("limpiar") || a.includes("ordenar")) {
      return "limpiar-cocina";
    }

    if (a.includes("desayuno")) {
      return "preparar-desayuno";
    }

    if (a.includes("almuerzo") || a.includes("comida") ||
        a === "cocinar") {
      return "cocinar";
    }

    if (a.includes("preparar-once") || a.includes("tomar-once")) {
      return "preparar-once";
    }

    if (a.includes("preparar-dulce")) {
      return "preparar-dulce";
    }

    if (a.includes("buscar-fruta")) return "buscar-fruta";
    if (a.includes("buscar-dulce")) return "buscar-dulce";
    if (a.includes("sandwich")) return "preparar-sandwich";
    if (a.includes("refrigerador")) return "abrir-refrigerador";
    if (a.includes("galletita")) return "comer-galletitas";
    if (a.includes("tomar-agua")) return "tomar-agua";
    if (a.includes("tomar-cafe")) return "tomar-cafe";
    if (a.includes("tomar-jugo")) return "tomar-jugo";

    return null;
  }

  // Busca primero una celebración y después el vestuario.
  function reconocerVestuario(estado) {
    const textos = [
      estado.celebracion,
      estado.nombreVestuario,
      estado.vestuario,
      estado.temporada
    ].map(normalizar);

    if (textos.some(t => t.includes("cocinera"))) {
      return "cocinera";
    }

    for (const nombre of vestuarios) {
      if (textos.some(t => t === nombre || t.includes(nombre))) {
        return nombre;
      }
    }

    return null;
  }

  // Construye los nombres candidatos respetando las variantes.
  function obtenerArchivos(vestuario, actividad) {
    const archivos = [];

    if (!actividad) return archivos;

    if (vestuario === "cocinera") {
      if (especialesCocina[actividad]) {
        archivos.push(especialesCocina[actividad]);
      }
      return archivos;
    }

    // Actividades con imágenes especiales de cocinera.
    if (actividad === "cocinar") {
      archivos.push(especialesCocina.cocinar);
      return archivos;
    }

    if (actividad === "preparar-desayuno") {
      archivos.push("cocina-preparar-desayuno.png");
      archivos.push(especialesCocina["preparar-desayuno"]);
      return archivos;
    }

    if (actividad === "preparar-once") {
      archivos.push("cocina-preparar-once.png");
      archivos.push(especialesCocina["preparar-once"]);
      return archivos;
    }

    if (actividad === "preparar-dulce") {
      archivos.push(especialesCocina["preparar-dulce"]);
      return archivos;
    }

    if (actividad === "limpiar-cocina") {
      archivos.push(especialesCocina["limpiar-cocina"]);
      return archivos;
    }

    if (!actividades.includes(actividad) || !vestuario) {
      return archivos;
    }

    // Primero prueba el nombre numerado exacto.
    const especial = archivosEspeciales[vestuario]?.[actividad];

    if (especial) {
      archivos.push(especial);
    }

    // Después prueba el nombre normal.
    archivos.push(`${vestuario}-${actividad}.png`);

    return [...new Set(archivos)];
  }

  let solicitud = 0;
  let rutaActual = "";

  function ocultar() {
    pegatina.hidden = true;
    pegatina.style.display = "none";
  }

  // Comprueba cada archivo hasta encontrar uno existente.
  function probarArchivos(archivos, version, indice = 0) {
    if (version !== solicitud) return;

    if (indice >= archivos.length) {
      rutaActual = "";
      ocultar();

      console.warn(
        "Casa-Lumi: no se encontró una pegatina para esta actividad:",
        archivos
      );

      return;
    }

    const ruta = BASE + archivos[indice];
    const comprobacion = new Image();

    comprobacion.onload = () => {
      if (version !== solicitud) return;

      rutaActual = ruta;
      pegatina.src = ruta;
      pegatina.hidden = false;
      pegatina.style.display = "block";

      console.info("Casa-Lumi: pegatina cargada:", archivos[indice]);
    };

    comprobacion.onerror = () => {
      probarArchivos(archivos, version, indice + 1);
    };

    comprobacion.src = ruta;
  }

  function actualizar(estado) {
    const version = ++solicitud;

    if (!estado || normalizar(estado.habitacion) !== "cocina") {
      rutaActual = "";
      ocultar();
      return;
    }

    const actividad = reconocerActividad(estado.actividad);
    const vestuario = reconocerVestuario(estado);

    const archivos = obtenerArchivos(vestuario, actividad);

    if (!archivos.length) {
      rutaActual = "";
      ocultar();

      console.warn(
        "Casa-Lumi: actividad o vestuario sin correspondencia:",
        estado.actividad,
        vestuario
      );

      return;
    }

    if (
      rutaActual &&
      archivos.some(archivo => BASE + archivo === rutaActual) &&
      pegatina.complete &&
      pegatina.naturalWidth > 0
    ) {
      pegatina.hidden = false;
      pegatina.style.display = "block";
      return;
    }

    ocultar();
    probarArchivos(archivos, version);
  }

  window.addEventListener("casaLumi:estado", evento => {
    actualizar(evento.detail);
  });

  if (window.CasaLumi?.obtenerEstado) {
    actualizar(window.CasaLumi.obtenerEstado());
  }

  console.info("Casa-Lumi: conector de pegatinas de cocina iniciado.");
})();
