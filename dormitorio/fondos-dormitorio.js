
/*
 * CASA-LUMI 4
 * FONDOS AUTOMÁTICOS DEL DORMITORIO
 *
 * Celebraciones de fecha fija.
 * Fondos completos: día, tarde y noche.
 * Si falta una imagen, usa el fondo normal.
 */

(function () {
  "use strict";

  const CARPETA = new URL(
    "../assets/dormitorio/",
    document.currentScript.src
  );

  // CALENDARIO ANUAL DE DECORACIONES
  // Formato: [mesInicio, diaInicio, mesFin, diaFin]

  const celebraciones = [
    {
      nombre: "Año Nuevo",
      clave: "ano-nuevo",
      inicio: [12, 27],
      fin: [1, 1]
    },
    {
      nombre: "San Valentín",
      clave: "san-valentin",
      inicio: [2, 1],
      fin: [2, 14]
    },
    {
      nombre: "Día de la Mujer",
      clave: "dia-mujer",
      inicio: [3, 1],
      fin: [3, 8]
    },
    {
      nombre: "Día del Trabajador",
      clave: "dia-trabajador",
      inicio: [5, 1],
      fin: [5, 1]
    },
    {
      nombre: "Glorias Navales",
      clave: "glorias-navales",
      inicio: [5, 2],
      fin: [5, 21]
    },
    {
      nombre: "Morro de Arica",
      clave: "morro-arica",
      inicio: [6, 1],
      fin: [6, 7]
    },
    {
      nombre: "San Pedro y San Pablo",
      clave: "san-pedro",
      inicio: [6, 8],
      fin: [6, 29]
    },
    {
      nombre: "La Tirana",
      clave: "la-tirana",
      inicio: [7, 1],
      fin: [7, 16]
    },
    {
      nombre: "Asunción de la Virgen",
      clave: "asuncion",
      inicio: [8, 1],
      fin: [8, 15]
    },
    {
      nombre: "Natalicio de O'Higgins",
      clave: "ohiggins",
      inicio: [8, 16],
      fin: [8, 20]
    },
    {
      nombre: "Virgen de Ayquina",
      clave: "virgen-ayquina",
      inicio: [9, 1],
      fin: [9, 8]
    },
    {
      nombre: "Fiestas Patrias",
      clave: "fiestas-patrias",
      inicio: [9, 9],
      fin: [9, 19]
    },
    {
      nombre: "Encuentro de Dos Mundos",
      clave: "dos-mundos",
      inicio: [10, 1],
      fin: [10, 12]
    },
    {
      nombre: "Halloween",
      clave: "halloween",
      inicio: [10, 13],
      fin: [10, 31]
    },
    {
      nombre: "Todos los Santos",
      clave: "todos-santos",
      inicio: [11, 1],
      fin: [11, 1]
    },
    {
      nombre: "Inmaculada Concepción",
      clave: "inmaculada",
      inicio: [12, 1],
      fin: [12, 8]
    },
    {
      nombre: "Navidad",
      clave: "navidad",
      inicio: [12, 9],
      fin: [12, 25]
    },
    {
      nombre: "Virgen de Andacollo",
      clave: "virgen-andacollo",
      inicio: [12, 26],
      fin: [12, 26]
    }
  ];

  function numeroFecha(mes, dia) {
    return mes * 100 + dia;
  }

  function obtenerCelebracion(fecha = new Date()) {
    const actual = numeroFecha(
      fecha.getMonth() + 1,
      fecha.getDate()
    );

    for (const celebracion of celebraciones) {
      const inicio = numeroFecha(
        ...celebracion.inicio
      );

      const fin = numeroFecha(
        ...celebracion.fin
      );

      // También admite períodos que cruzan de año.
      const coincide = inicio <= fin
        ? actual >= inicio && actual <= fin
        : actual >= inicio || actual <= fin;

      if (coincide) {
        return celebracion;
      }
    }

    return null;
  }

  
function obtenerHorario(fecha = new Date()) {
  const mes = fecha.getMonth() + 1;
  const horaActual =
    fecha.getHours() * 60 + fecha.getMinutes();

  // Horarios aproximados para Antofagasta
  const verano = mes >= 9 || mes <= 3;

  const inicioDia = verano ? 405 : 420;
  const inicioTarde = 720;
  const inicioNoche = verano ? 1230 : 1095;

  if (horaActual >= inicioDia &&
      horaActual < inicioTarde) {
    return "dia";
  }

  if (horaActual >= inicioTarde &&
      horaActual < inicioNoche) {
    return "tarde";
  }

  return "noche";
}
  

  function ruta(nombre) {
    return new URL(nombre, CARPETA).href;
  }

  // Evita mostrar imágenes rotas.
  function cargarImagen(imagen, principal, respaldo) {
    if (!imagen) return;

    const rutaPrincipal = ruta(principal);
    const rutaRespaldo = ruta(respaldo);

    if (imagen.dataset.fondoSolicitado === rutaPrincipal) {
      return;
    }

    imagen.dataset.fondoSolicitado = rutaPrincipal;

    imagen.onerror = function () {
      if (imagen.src !== rutaRespaldo) {
        imagen.src = rutaRespaldo;
      } else {
        imagen.onerror = null;
      }
    };

    imagen.src = rutaPrincipal;
  }

  function actualizarFondo() {
    const imagen = document.querySelector(
      "#imagen-dormitorio, #fondo-dormitorio, [data-fondo-dormitorio]"
    );

    if (!imagen) return;

    const ahora = new Date();
    const horario = obtenerHorario(ahora);
    const celebracion = obtenerCelebracion(ahora);

    // Nombres previstos para fondos nuevos:
    // dormitorio-halloween-dia.png
    // dormitorio-navidad-tarde.png
    // dormitorio-san-valentin-noche.png

    const principal = celebracion
      ? `dormitorio-${celebracion.clave}-${horario}.png`
      : `dormitorio-vacio-${horario}.png`;

    const respaldo = `dormitorio-vacio-${horario}.png`;

    cargarImagen(imagen, principal, respaldo);
  }

  // API disponible para otras partes de Casa-Lumi.
  window.CasaLumiFondosDormitorio = {
    obtenerCelebracion,
    obtenerHorario,
    actualizarFondo
  };

  function iniciar() {
    actualizarFondo();

    setInterval(actualizarFondo, 30000);

    document.addEventListener(
      "visibilitychange",
      () => {
        if (!document.hidden) {
          actualizarFondo();
        }
      }
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      iniciar
    );
  } else {
    iniciar();
  }
})();
