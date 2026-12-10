import {
 app,
 auth,
 db
} from "../firebase-config.js";

import {
 obtenerPersona
} from "./cartas.js";

import {
 getMessaging,
 getToken,
 deleteToken,
 onMessage,
 isSupported
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging.js";

import {
 doc,
 setDoc,
 getDoc,
 deleteDoc,
 serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const $=id=>document.getElementById(id);

const VAPID="BH8-XuQqUbOrrnj18z-MhJEQ59Lih84cuoghiJFjPvI0TnoN-DuCQK6pjaJ0i7L0JxfYH_tOboB4j1dZBx83WZM";

const PREFERENCIAS=[
 "todas",
 "importantes",
 "urgentes",
 "ninguna"
];

let messaging=null;

let cancelarMensajes=null;

let ocupado=false;

let sesion=0;

function estado(texto){

 $("estado-notificaciones").textContent=texto;

}

function dispositivo(){

 const clave="casa-lumi.dispositivo";

 let id=localStorage.getItem(clave);

 if(!id){

  id=crypto.randomUUID();

  localStorage.setItem(clave,id);

 }

 return id;

}

function referenciaUsuario(uid){

 return doc(db,"usuarios",uid);

}

function referenciaDispositivo(uid){

 return doc(
  db,
  "usuarios",
  uid,
  "dispositivos",
  dispositivo()
 );

}

function preferencia(){

 const valor=$("preferencia-avisos").value;

 return PREFERENCIAS.includes(valor)
  ?valor
  :"urgentes";

}

async function prepararMessaging(){

 if(!("Notification" in window)){

  throw new Error(
   "Este navegador no admite notificaciones."
  );

 }

 if(!("serviceWorker" in navigator)){

  throw new Error(
   "Service Worker no disponible."
  );

 }

 if(!(await isSupported())){

  throw new Error(
   "Firebase Messaging no es compatible."
  );

 }

 if(!messaging){

  messaging=getMessaging(app);

 }

 return messaging;

}

// GUARDAR PREFERENCIAS

async function guardarPreferencias(){

 const usuario=auth.currentUser;

 if(!usuario || !obtenerPersona()){

  estado("Primero inicia sesión.");

  return;

 }

 try{

  const valor=preferencia();

  await setDoc(

   referenciaUsuario(usuario.uid),

   {

    preferenciaAvisos:valor,

    preferenciasActualizadas:serverTimestamp()

   },

   {merge:true}

  );

  if(valor==="ninguna"){

   await desactivarNotificaciones();

   estado("🔕 Notificaciones desactivadas.");

  }else{

   estado("💜 Preferencias guardadas.");

  }

 }catch(error){

  estado(
   "No se pudieron guardar las preferencias: "+
   error.message
  );

 }

}

// CARGAR PREFERENCIAS

async function cargarPreferencias(){

 const usuario=auth.currentUser;

 const actual=sesion;

 if(!usuario || !obtenerPersona())return;

 try{

  const resultado=await getDoc(

   referenciaUsuario(usuario.uid)

  );

  if(actual!==sesion)return;

  const valor=resultado.exists()

   ?resultado.data().preferenciaAvisos

   :null;

  $("preferencia-avisos").value=

   PREFERENCIAS.includes(valor)

   ?valor

   :"urgentes";

  await comprobarEstado();

 }catch(error){

  estado(
   "No se pudieron cargar las preferencias."
  );

 }

}

// COMPROBAR ESTADO

async function comprobarEstado(){

 if(!("Notification" in window)){

  estado(
   "Este dispositivo no admite notificaciones."
  );

  return;

 }

 if(Notification.permission==="denied"){

  estado(
   "🔕 Permiso bloqueado. Revisa los ajustes "+
   "de notificaciones del navegador."
  );

  return;

 }

 if(Notification.permission!=="granted"){

  estado(
   "🔔 Pulsa Activar notificaciones."
  );

  return;

 }

 const usuario=auth.currentUser;

 if(!usuario)return;

 const actual=sesion;

 const registro=await getDoc(

  referenciaDispositivo(usuario.uid)

 );

 if(actual!==sesion)return;

 if(registro.exists() && registro.data().token){

  estado(
   "🔔 Dispositivo registrado. "+
   "Envío automático pendiente de verificar."
  );

 }else{

  estado(
   "Pulsa Activar notificaciones "+
   "para registrar este dispositivo."
  );

 }

}

// ACTIVAR NOTIFICACIONES

async function activarNotificaciones(){

 if(ocupado)return;

 const usuario=auth.currentUser;

 const persona=obtenerPersona();

 const actual=sesion;

 if(!usuario || !persona){

  estado("Primero inicia sesión.");

  return;

 }

 if(preferencia()==="ninguna"){

  estado(
   "Selecciona qué notificaciones deseas recibir."
  );

  return;

 }

 ocupado=true;

 $("activar-notificaciones").disabled=true;

 try{

  if(!("Notification" in window)){

   throw new Error(
    "Notificaciones no disponibles."
   );

  }

  const permiso=await Notification.requestPermission();

  if(permiso!=="granted"){

   estado(
    "No se concedió el permiso de notificaciones."
   );

   return;

  }

  const servicio=await prepararMessaging();

  const raiz=new URL("../",import.meta.url);

  const rutaSW=new URL(

   "firebase-messaging-sw.js",

   raiz

  );

  const registro=await navigator.serviceWorker

   .getRegistration(raiz.href);

  const worker=registro?.active

   ||registro?.waiting

   ||registro?.installing;

  if(!registro || !worker ||

     worker.scriptURL!==rutaSW.href){

   throw new Error(

    "Debemos revisar el Service Worker existente "+
    "antes de activar Firebase Messaging."

   );

  }

  if(actual!==sesion)return;

  const token=await getToken(servicio,{

   vapidKey:VAPID,

   serviceWorkerRegistration:registro

  });

  if(!token){

   throw new Error(
    "No se pudo obtener el token."
   );

  }

  if(actual!==sesion ||

     auth.currentUser?.uid!==usuario.uid){

   return;

  }

  await setDoc(

   referenciaUsuario(usuario.uid),

   {

    preferenciaAvisos:preferencia(),

    preferenciasActualizadas:serverTimestamp()

   },

   {merge:true}

  );

  await setDoc(

   referenciaDispositivo(usuario.uid),

   {

    uid:usuario.uid,

    persona,

    token,

    actualizado:serverTimestamp()

   },

   {merge:true}

  );

  estado(

   "🔔 Dispositivo registrado correctamente. "+
   "Falta verificar el envío desde el servidor."

  );

  escucharMensajes();

 }catch(error){

  estado(

   "No se pudieron activar las notificaciones: "+
   error.message

  );

 }finally{

  ocupado=false;

  $("activar-notificaciones").disabled=false;

 }

}

// NOTIFICACIONES CON EL BUZÓN ABIERTO

function escucharMensajes(){

 if(cancelarMensajes){

  cancelarMensajes();

  cancelarMensajes=null;

 }

 if(!messaging)return;

 cancelarMensajes=onMessage(

  messaging,

  payload=>{

   if(!obtenerPersona())return;

   const nivel=payload.data?.importancia;

   const valor=preferencia();

   if(valor==="ninguna")return;

   if(valor==="urgentes" &&

      nivel!=="urgente")return;

   if(valor==="importantes" &&

      !["media","urgente"].includes(nivel))return;

   estado(

    "💌 Tienes una nueva carta en el Buzón Mágico."

   );

  }

 );

}

// DESACTIVAR DISPOSITIVO

async function desactivarNotificaciones(){

 const usuario=auth.currentUser;

 if(cancelarMensajes){

  cancelarMensajes();

  cancelarMensajes=null;

 }

 if(usuario){

  await deleteDoc(

   referenciaDispositivo(usuario.uid)

  );

 }

 if(await isSupported()){

  const servicio=messaging||getMessaging(app);

  await deleteToken(servicio);

 }

}

// CERRAR SESIÓN SIN DEJAR AVISOS ACTIVOS

window.buzonDesactivarAvisos=async()=>{

 if(ocupado){

  throw new Error(

   "Espera a que termine la configuración."

  );

 }

 await desactivarNotificaciones();

};

// BOTONES

$("activar-notificaciones").addEventListener(

 "click",

 activarNotificaciones

);

$("guardar-preferencias").addEventListener(

 "click",

 guardarPreferencias

);

// CAMBIO DE SESIÓN

document.addEventListener(

 "buzon:sesion",

 ()=>{

  sesion++;

  if(cancelarMensajes){

   cancelarMensajes();

   cancelarMensajes=null;

  }

  if(obtenerPersona()){

   cargarPreferencias();

  }else{

   estado("Inicia sesión.");

  }

 }

);

if(obtenerPersona()){

 cargarPreferencias();

}
