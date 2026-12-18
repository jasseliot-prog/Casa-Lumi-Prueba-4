/* CASA-LUMI 4
   CONTROLADOR CENTRAL DE VESTUARIO */

(() => {
  "use strict";

  const CLAVE = "casaLumi4.vestuario";

  const nombres = {
    "ano-nuevo": "Año Nuevo",
    "cocinera": "Cocinera",
    "fiestas-patrias": "Fiestas Patrias",
    "halloween": "Halloween",
    "invierno": "Invierno",
    "navidad": "Navidad",
    "otono": "Otoño",
    "primavera": "Primavera",
    "san-valentin": "San Valentín",
    "verano": "Verano",
    "pijama-invierno": "Pijama de invierno",
    "pijama-verano": "Pijama de verano"
  };

  const celebraciones = {
    "01-01": "ano-nuevo",
    "02-14": "san-valentin",
    "09-18": "fiestas-patrias",
    "09-19": "fiestas-patrias",
    "10-31": "halloween",
    "12-24": "navidad",
    "12-25": "navidad",
    "12-31": "ano-nuevo"
  };

  let temperatura = null;

  function obtenerEstacion(fecha) {
    const dia =
      (fecha.getMonth() + 1) * 100 +
      fecha.getDate();

    if (dia >= 1221 || dia < 321)
      return "verano";

    if (dia < 621)
      return "otono";

    if (dia < 923)
      return "invierno";

    return "primavera";
  }

  function obtenerHabitacion() {
    try {
      const estado = JSON.parse(
        localStorage.getItem(
          "casaLumi4.autonomia"
        )
      );

      return estado?.habitacion || "";
    } catch {
      return "";
    }
  }

  function obtener(habitacion) {
    const ahora = new Date();

    const estacion =
      obtenerEstacion(ahora);

    const fecha =
      String(ahora.getMonth() + 1)
        .padStart(2, "0") +
      "-" +
      String(ahora.getDate())
        .padStart(2, "0");

    const sala =
      habitacion || obtenerHabitacion();

    const haceFrio =
      Number.isFinite(temperatura)
        ? temperatura < 18
        : ["otono", "invierno"]
            .includes(estacion);

    let traje;

    if (
      sala === "dormitorio" ||
      sala === "bano"
    ) {
      traje = haceFrio
        ? "pijama-invierno"
        : "pijama-verano";
    } else {
      traje =
        celebraciones[fecha] ||
        estacion;
    }

    return {
      traje,
      nombre: nombres[traje],
      temperatura,
      estacion,
      habitacion: sala
    };
  }

  function actualizar() {
    const estado = obtener();

    const nuevo = JSON.stringify(estado);

    try {
      if (
        localStorage.getItem(CLAVE) === nuevo
      ) return estado;

      localStorage.setItem(CLAVE, nuevo);
    } catch {}

    window.dispatchEvent(
      new CustomEvent(
        "casaLumi:vestuario",
        { detail: estado }
      )
    );

    return estado;
  }

  async function consultarClima() {
    try {
      const url =
        "https://api.open-meteo.com/v1/forecast" +
        "?latitude=-23.65" +
        "&longitude=-70.40" +
        "&current=temperature_2m" +
        "&timezone=America%2FSantiago";

      const respuesta = await fetch(url);

      if (!respuesta.ok) return;

      const datos = await respuesta.json();

      const valor =
        datos.current?.temperature_2m;

      if (Number.isFinite(valor)) {
        temperatura = valor;
        actualizar();
      }
    } catch {
      console.warn(
        "Vestuario según estación"
      );
    }
  }

  window.CasaLumiVestuario = {
    obtener,
    actualizar,
    obtenerEstacion
  };

  window.addEventListener(
    "casaLumi:estado",
    actualizar
  );

  actualizar();
  consultarClima();

  setInterval(actualizar, 30000);
  setInterval(consultarClima, 900000);

})();
