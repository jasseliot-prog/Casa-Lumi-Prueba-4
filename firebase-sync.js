import { db } from "./firebase-config.js";
import {
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

(() => {
  "use strict";

  const DOCUMENTO = doc(db, "casaLumi", "estadoActual");

  let ultimaPublicacion = "";

  async function publicarEstado(estado) {
    if (!estado || typeof estado !== "object") return;

    const datos = {
      habitacion: estado.habitacion || "",
      actividad: estado.actividad || "",
      emocion: estado.emocion || "",
      rutina: estado.rutina || "",
      ambiente: estado.ambiente || "",
      vestuario: estado.vestuario || "",
      nombreVestuario: estado.nombreVestuario || "",
      diario: estado.diario || "",
      actualizado: estado.actualizado || Date.now(),
      siguienteCambio: estado.siguienteCambio || 0
    };

    const firma = JSON.stringify(datos);

    if (firma === ultimaPublicacion) return;

    try {
      await setDoc(DOCUMENTO, {
        ...datos,
        sincronizado: serverTimestamp()
      });

      ultimaPublicacion = firma;
      console.info("Casa-Lumi: estado sincronizado.");
    } catch (error) {
      console.error("Error al sincronizar Casa-Lumi:", error);
    }
  }

  window.addEventListener("casaLumi:estado", (evento) => {
    publicarEstado(evento.detail);
  });

  window.addEventListener("load", () => {
    if (window.CasaLumi?.obtenerEstado) {
      publicarEstado(window.CasaLumi.obtenerEstado());
    }
  });

})();
