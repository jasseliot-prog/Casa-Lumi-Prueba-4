(function () {
  "use strict";

  const BASE = new URL(
    "assets/decoraciones/",
    document.currentScript.src
  );

  const celebraciones = {
    "ano-nuevo": {
      nombre: "Año Nuevo",
      emoji: "🎆"
    },
    "san-valentin": {
      nombre: "San Valentín",
      emoji: "💗"
    },
    "pascua": {
      nombre: "Pascua",
      emoji: "🐰"
    },
    "glorias-navales": {
      nombre: "Glorias Navales",
      emoji: "⚓"
    },
    "pueblos-indigenas": {
      nombre: "Pueblos Indígenas",
      emoji: "🌿"
    },
    "dia-ninez": {
      nombre: "Día de la Niñez",
      emoji: "🧸"
    },
    "fiestas-patrias": {
      nombre: "Fiestas Patrias",
      emoji: "🇨🇱"
    },
    "halloween": {
      nombre: "Halloween",
      emoji: "🎃"
    },
    "navidad": {
      nombre: "Navidad",
      emoji: "🎄"
    }
  };
    function calcularPascua(anio) {
    const a = anio % 19;
    const b = Math.floor(anio / 100);
    const c = anio % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19*a+b-d-g+15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32+2*e+2*i-h-k) % 7;
    const m = Math.floor((a+11*h+22*l)/451);
    const mes = Math.floor((h+l-7*m+114)/31);
    const dia = ((h+l-7*m+114)%31)+1;

    return new Date(anio, mes-1, dia);
  }

  function segundoDomingoAgosto(anio) {
    const fecha = new Date(anio, 7, 1);
    const domingo = 1 + (7-fecha.getDay())%7;
    return domingo + 7;
  }
    function celebracionActual() {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = hoy.getMonth() + 1;
    const dia = hoy.getDate();

    const pascua = calcularPascua(anio);
    const inicioPascua = new Date(pascua);
    inicioPascua.setDate(pascua.getDate() - 7);

    const fecha = new Date(anio, mes - 1, dia);

    if ((mes === 12 && dia >= 30) ||
        (mes === 1 && dia <= 3))
      return "ano-nuevo";

    if (mes === 2 && dia >= 7 && dia <= 14)
      return "san-valentin";

    if (fecha >= inicioPascua && fecha <= pascua)
      return "pascua";

    if (mes === 5 && dia >= 18 && dia <= 21)
      return "glorias-navales";

    if (mes === 6 && dia >= 20 && dia <= 21)
      return "pueblos-indigenas";

    if (mes === 8 &&
        dia >= segundoDomingoAgosto(anio) - 6 &&
        dia <= segundoDomingoAgosto(anio))
      return "dia-ninez";

    if (mes === 9 && dia >= 1 && dia <= 19)
      return "fiestas-patrias";

    if (mes === 10 && dia >= 1)
      return "halloween";

    if (mes === 12 && dia <= 25)
      return "navidad";

    return null;
    }
    function crearCapa(escena) {
    let capa = escena.querySelector(
      ".decoracion-magica"
    );

    if (capa) return capa;

    if (getComputedStyle(escena).position === "static") {
      escena.style.position = "relative";
    }

    capa = document.createElement("div");
    capa.className = "decoracion-magica";
    capa.setAttribute("aria-hidden", "true");

    Object.assign(capa.style, {
      position: "absolute",
      inset: "0",
      pointerEvents: "none",
      overflow: "hidden",
      zIndex: "3"
    });

    escena.appendChild(capa);

    return capa;
    }
    function colocarPegatina(
    capa, fiesta, archivo, x, y, ancho
  ) {
    const imagen = document.createElement("img");

    imagen.src = new URL(
      fiesta + "/" + archivo + ".png",
      BASE
    ).href;

    imagen.alt = "";
    imagen.draggable = false;

    Object.assign(imagen.style, {
      position: "absolute",
      left: x + "%",
      top: y + "%",
      width: ancho + "%",
      height: "auto",
      objectFit: "contain",
      pointerEvents: "none",
      userSelect: "none"
    });

    imagen.addEventListener("error", () => {
      imagen.remove();
    });

    capa.appendChild(imagen);
    }
    const distribucion = {
    portada: [
      [2, 3, 18],
      [79, 3, 18],
      [2, 72, 20],
      [78, 72, 20]
    ],

    dormitorio: [
      [3, 5, 16],
      [80, 5, 16],
      [78, 72, 18]
    ],

    bano: [
      [3, 5, 13],
      [82, 5, 13]
    ],

    cocina: [
      [2, 5, 15],
      [82, 5, 15],
      [78, 73, 18]
    ],

    patio: [
      [3, 5, 18],
      [78, 5, 18],
      [2, 72, 20],
      [78, 72, 20]
    ],

    lavanderia: [
      [3, 5, 14],
      [82, 5, 14]
    ],

    musica: [
      [3, 5, 18],
      [78, 5, 18],
      [78, 72, 20]
    ],

    escritorio: [
      [3, 5, 14],
      [82, 5, 14]
    ]
  };
    const pegatinas = {
    "dia-ninez": [
      "dia-ninez-globos",
      "dia-ninez-guirnalda",
      "dia-ninez-peluche",
      "dia-ninez-regalo",
      "dia-ninez-bloques",
      "dia-ninez-dulces",
      "dia-ninez-caballito",
      "dia-ninez-videojuego"
    ],

    "fiestas-patrias": [
      "fiestas-patrias-bandera",
      "fiestas-patrias-volantin",
      "fiestas-patrias-copihue",
      "fiestas-patrias-empanadas",
      "fiestas-patrias-guitarra",
      "fiestas-patrias-panuelo",
      "fiestas-patrias-fonda",
      "fiestas-patrias-escarapela"
    ],

    "halloween": [
      "halloween-murcielago",
      "halloween-telarana",
      "halloween-calabaza",
      "halloween-fantasma",
      "halloween-gato",
      "halloween-caldero",
      "halloween-velas",
      "halloween-dulces",
      "halloween-farol",
      "halloween-escoba"
    ]
  };
    const pegatinas = {
    "ano-nuevo": [],
    "san-valentin": [],
    "pascua": [],
    "glorias-navales": [],
    "pueblos-indigenas": [],

    "dia-ninez": [
      "dia-ninez-globos",
      "dia-ninez-regalo",
      "dia-ninez-peluche",
      "dia-ninez-guirnalda"
    ],

    "fiestas-patrias": [
      "fiestas-patrias-bandera",
      "fiestas-patrias-volantin",
      "fiestas-patrias-copihue",
      "fiestas-patrias-guitarra"
    ],

    "halloween": [
      "halloween-murcielago",
      "halloween-telarana",
      "halloween-calabaza",
      "halloween-fantasma",
      "halloween-gato",
      "halloween-velas",
      "halloween-farol",
      "halloween-caldero",
      "halloween-dulces",
      "halloween-escoba",
      "halloween-cupcake",
      "halloween-casa-embrujada",
      "halloween-lapida",
      "halloween-cesta-dulces",
      "halloween-lumi"
    ],

    "navidad": []
  };
    function habitacionActual() {
    const ruta = window.location.pathname;
    const partes = ruta.split("/").filter(Boolean);

    const habitaciones = [
      "dormitorio",
      "bano",
      "cocina",
      "patio",
      "lavanderia",
      "musica",
      "escritorio"
    ];

    return habitaciones.find(
      nombre => partes.includes(nombre)
    ) || "portada";
  }

  function buscarEscena(habitacion) {
    if (habitacion === "portada") {
      return document.querySelector(
        ".portada-escena"
      );
    }

    return document.querySelector(
      "[data-escena-decorable]"
    );
  }
    function iniciarDecoraciones() {
    actualizarDecoraciones();

    setInterval(
      actualizarDecoraciones,
      60000
    );

    document.addEventListener(
      "visibilitychange",
      () => {
        if (!document.hidden) {
          actualizarDecoraciones();
        }
      }
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      iniciarDecoraciones
    );
  } else {
    iniciarDecoraciones();
  }

})();
