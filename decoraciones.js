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
      emoji: "💜"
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
    return 8 + (7-fecha.getDay())%7;
  }

  function celebracionActual() {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = hoy.getMonth() + 1;
    const dia = hoy.getDate();

    const pascua = calcularPascua(anio);
    const inicioPascua = new Date(pascua);
    inicioPascua.setDate(pascua.getDate()-7);

    const fecha = new Date(anio, mes-1, dia);

    if ((mes === 12 && dia >= 30) ||
        (mes === 1 && dia <= 2))
      return "ano-nuevo";

    if (mes === 12 && dia <= 25)
      return "navidad";

    if (mes === 2 && dia >= 7 && dia <= 14)
      return "san-valentin";

    if (fecha >= inicioPascua && fecha <= pascua)
      return "pascua";

    if (mes === 5 && dia >= 18 && dia <= 21)
      return "glorias-navales";

    if (mes === 6 && dia >= 20 && dia <= 24)
      return "pueblos-indigenas";

    const diaNinez = segundoDomingoAgosto(anio);

    if (mes === 8 && dia >= diaNinez-6 &&
        dia <= diaNinez)
      return "dia-ninez";

    if (mes === 9 && dia >= 1 && dia <= 19)
      return "fiestas-patrias";

    if (mes === 10 && dia >= 1)
      return "halloween";

    return null;
  }
    const archivos = {
    "ano-nuevo": [
      "bola-disco", "botella", "calendario",
      "cartel", "confeti", "copas",
      "fuegos-artificiales", "globos",
      "gorro", "guirnalda", "regalos",
      "reloj-arena", "reloj", "vela"
    ],

    "san-valentin": [
      "bebida", "calendario", "carta",
      "chocolates", "corazones", "foto",
      "globos", "guirnalda", "lampara",
      "pastel", "peluche", "regalo",
      "rosas", "vela"
    ],

    "pascua": [
      "calendario", "cartel", "cesta",
      "chocolates", "conejo", "corona",
      "flores", "gato", "globos",
      "huevo", "peluche", "pintura",
      "pollito", "regalo", "velas"
    ],

    "glorias-navales": [
      "ancla", "arturo-prat", "bandera",
      "barco", "binoculares", "calendario",
      "canon", "carta", "corona",
      "faro", "farol", "flores",
      "gorra", "marinera", "timon"
    ],

    "pueblos-indigenas": [
      "ceramica", "chakana", "copihue",
      "cosecha", "fauna", "fogon",
      "kultrun", "llama", "machi",
      "mate", "moai", "tejido",
      "territorio", "totora", "wiphala"
    ],

    "dia-ninez": [
      "bloques", "caballito", "cuentos",
      "deporte", "dibujo", "dulces",
      "globos", "guirnalda", "juegos",
      "lumi", "peluche", "popcorn",
      "regalo", "videojuego", "volantin"
    ],

    "fiestas-patrias": [
      "anticucho", "bandera", "copihue",
      "empanadas", "escarapela", "espuela",
      "fonda", "guitarra", "huaso",
      "lumi", "mote", "terremoto",
      "tonel", "volantin"
    ],

    "halloween": [
      "calabaza", "caldero",
      "casa-embrujada", "cesta-dulces",
      "cupcake", "dulces", "escoba",
      "fantasma", "farol", "gato",
      "lapida", "lumi", "murcielago",
      "telarana", "velas"
    ],

    "navidad": [
      "acebo", "arbol", "bola-nieve",
      "calcetines", "corona", "esferas",
      "estrella", "farol", "flor",
      "guirnalda", "muneco-nieve",
      "regalos", "velas"
    ]
  };

  function rutaPegatina(evento, nombre) {
    const sinPrefijo =
      evento === "navidad" ||
      evento === "ano-nuevo";

    const archivo = sinPrefijo
      ? nombre + ".png"
      : evento + "-" + nombre + ".png";

    return new URL(
      evento + "/" + archivo,
      BASE
    ).href;
  }  const distribucion = {
    portada: [
      [2, 3, 18],
      [79, 3, 18],
      [2, 72, 20],
      [78, 72, 20]
    ],

    dormitorio: [
      [3, 5, 15],
      [80, 5, 16],
      [78, 72, 18]
    ],

    bano: [
      [3, 5, 12],
      [83, 5, 12]
    ],

    cocina: [
      [2, 5, 14],
      [82, 5, 14],
      [78, 73, 18]
    ],

    patio: [
      [3, 5, 18],
      [78, 5, 18],
      [2, 72, 20],
      [78, 72, 20]
    ],

    lavanderia: [
      [3, 5, 13],
      [82, 5, 13]
    ],

    musica: [
      [3, 5, 16],
      [80, 5, 16],
      [78, 72, 18]
    ],

    escritorio: [
      [3, 5, 13],
      [82, 5, 13],
      [80, 73, 15]
    ]
  };

  function habitacionActual() {
    const partes = location.pathname
      .split("/")
      .filter(Boolean);

    return Object.keys(distribucion)
      .find(nombre => partes.includes(nombre))
      || "portada";
  }

  function buscarEscena(habitacion) {
  if (habitacion === "portada") {
    return document.querySelector(".portada-escena");
  }

  return document.querySelector(
  "[data-escena-decorable], #escenario, .escena-interior, .escena, .escena-habitacion, #escena, .room-scene"
  );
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
      overflow: "hidden",
      pointerEvents: "none",
      zIndex: "3"
    });

    escena.appendChild(capa);

    return capa;
  }

  function colocarPegatina(
    capa, evento, nombre, posicion
  ) {
    const imagen = document.createElement("img");

    imagen.src = rutaPegatina(evento, nombre);
    imagen.alt = "";
    imagen.draggable = false;

    Object.assign(imagen.style, {
      position: "absolute",
      left: posicion[0] + "%",
      top: posicion[1] + "%",
      width: posicion[2] + "%",
      height: "auto",
      objectFit: "contain",
      pointerEvents: "none",
      userSelect: "none"
    });

    imagen.addEventListener("error", () => {
      console.warn(
        "Decoración no encontrada:",
        imagen.src
      );

      imagen.remove();
    });

    capa.appendChild(imagen);
  }
    function actualizarDecoraciones() {
    const evento = celebracionActual();
    const habitacion = habitacionActual();
    const escena = buscarEscena(habitacion);

    if (!escena) return;

    const capa = crearCapa(escena);
    const estado = evento || "normal";

    if (capa.dataset.evento === estado) return;

    capa.replaceChildren();
    capa.dataset.evento = estado;

    if (!evento) return;

    const lista = archivos[evento] || [];
    const posiciones = distribucion[habitacion] || [];

    if (!lista.length) return;

    const habitaciones = Object.keys(distribucion);
    const inicio = habitaciones.indexOf(habitacion) * 3;

    posiciones.forEach((posicion, indice) => {
      const nombre = lista[
        (inicio + indice) % lista.length
      ];

      colocarPegatina(
        capa,
        evento,
        nombre,
        posicion
      );
    });
  }

  function iniciarDecoraciones() {
    actualizarDecoraciones();

    setInterval(actualizarDecoraciones, 60000);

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
