import {
  auth,
  db
} from "../firebase-config.js";

import {
  doc,
  setDoc,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

const USUARIOS = {
  "V8sDSqTd6RNzpTtysN4Qo3rvOdI3": "Cony",
  "dXP90jsZJOQswVSqhctV3fuyQm42": "Yarin"
};

let cancelarNota = null;
let cancelarEnviada = null;

const panel = document.createElement("section");

panel.className = "panel oculto";
panel.id = "notas-pantalla";

panel.innerHTML = `
  <h2>🌙 Notas de pantalla</h2>

  <p>
    Escribe una frase para el cartel
    de Lumi en el otro celular.
  </p>

  <form id="form-nota">

    <textarea
      id="texto-nota"
      maxlength="200"
      placeholder="Escribe lo que quieras..."
      required
    ></textarea>

    <p id="contador-nota" class="nota">
      0 / 200
    </p>

    <label for="color-nota">
      Color de la letra
    </label>

    <select id="color-nota">
      <option value="#ffffff">Blanco</option>
      <option value="#e4c4ff">Lavanda</option>
      <option value="#ffc4e8">Rosado suave</option>
      <option value="#ffe9ad">Amarillo suave</option>
    </select>

    <button type="submit">
      💌 Enviar a su pantalla
    </button>

  </form>

  <h3>✦ Nota recibida</h3>

  <div id="nota-recibida"
    style="
      background:#21102f;
      border-radius:15px;
      padding:20px;
      text-align:center;
      white-space:pre-wrap;
      overflow-wrap:anywhere;
    ">
    No tienes notas todavía.
  </div>

  <h3>✦ Última nota enviada</h3>

  <p id="nota-enviada"
     style="white-space:pre-wrap;overflow-wrap:anywhere">
    Sin notas enviadas.
  </p>

  <button id="quitar-nota" type="button">
    Quitar nota enviada
  </button>

  <p id="estado-nota"
     class="aviso"
     aria-live="polite">
  </p>
`;

const privado = document.getElementById("privado");

privado.appendChild(panel);

const $ = id => document.getElementById(id);

function destinatario(uid) {
  return Object.keys(USUARIOS).find(
    id => id !== uid
  );
}

function informar(texto) {
  $("estado-nota").textContent = texto;
}

$("texto-nota").addEventListener("input", () => {

  $("contador-nota").textContent =
    $("texto-nota").value.length + " / 200";

});

$("form-nota").addEventListener("submit", async e => {

  e.preventDefault();

  const usuario = auth.currentUser;

  if (!usuario || !USUARIOS[usuario.uid]) return;

  const texto = $("texto-nota").value.trim();

  if (!texto) return;

  const enviar = e.submitter;

  if (enviar) enviar.disabled = true;

  try {

    await setDoc(
      doc(db, "notas_pantalla", destinatario(usuario.uid)),
      {
        texto,
        color: $("color-nota").value,
        autor: USUARIOS[usuario.uid],
        autorUid: usuario.uid,
        destinatarioUid: destinatario(usuario.uid),
        activa: true,
        actualizado: serverTimestamp()
      }
    );

    informar("💜 Nota guardada correctamente.");

    $("form-nota").reset();

    $("contador-nota").textContent = "0 / 200";

  } catch (error) {

    informar("Error: " + error.message);

  } finally {

    if (enviar) enviar.disabled = false;

  }

});

$("quitar-nota").addEventListener("click", async () => {

  const usuario = auth.currentUser;

  if (!usuario || !USUARIOS[usuario.uid]) return;

  try {

    await setDoc(
      doc(db, "notas_pantalla", destinatario(usuario.uid)),
      {
        texto: "",
        color: "#ffffff",
        autor: USUARIOS[usuario.uid],
        autorUid: usuario.uid,
        destinatarioUid: destinatario(usuario.uid),
        activa: false,
        actualizado: serverTimestamp()
      }
    );

    informar("Nota retirada.");

  } catch (error) {

    informar("Error: " + error.message);

  }

});

onAuthStateChanged(auth, usuario => {

  if (cancelarNota) cancelarNota();

  if (cancelarEnviada) cancelarEnviada();

  cancelarNota = null;
  cancelarEnviada = null;

  $("nota-recibida").textContent =
    "No tienes notas todavía.";

  $("nota-recibida").style.color = "#ffffff";

  $("nota-enviada").textContent =
    "Sin notas enviadas.";

  $("form-nota").reset();

  $("contador-nota").textContent = "0 / 200";

  informar("");

  if (!usuario || !USUARIOS[usuario.uid]) {

    panel.classList.add("oculto");

    return;

  }

  panel.classList.remove("oculto");

  cancelarNota = onSnapshot(

    doc(db, "notas_pantalla", usuario.uid),

    resultado => {

      const nota = resultado.data();

      $("nota-recibida").textContent =
        nota?.activa
          ? nota.texto
          : "No tienes notas todavía.";

      $("nota-recibida").style.color =
        nota?.color || "#ffffff";

    },

    error => informar(error.message)

  );

  cancelarEnviada = onSnapshot(

    doc(db, "notas_pantalla", destinatario(usuario.uid)),

    resultado => {

      const nota = resultado.data();

      $("nota-enviada").textContent =
        nota?.activa
          ? nota.texto
          : "Sin notas enviadas.";

    },

    error => informar(error.message)

  );

});
