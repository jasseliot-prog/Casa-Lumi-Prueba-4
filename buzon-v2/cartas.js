import {
 auth,
 db
} from "../firebase-config.js";

import {
 signInWithEmailAndPassword,
 signOut,
 onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
 collection,
 addDoc,
 doc,
 serverTimestamp,
 onSnapshot,
 query,
 orderBy,
 runTransaction
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const USUARIOS={
 "V8sDSqTd6RNzpTtysN4Qo3rvOdI3":"Cony",
 "dXP90jsZJOQswVSqhctV3fuyQm42":"Yarin"
};

const $=id=>document.getElementById(id);

const cartasRef=collection(db,"cartas");

const IMPORTANCIAS={
 normal:"🟢 Cuando puedas",
 media:"🟡 Ando mal",
 urgente:"🔴 Muy urgente"
};

const FUENTES=[
 "Georgia",
 "Arial",
 "cursive",
 "Verdana",
 "monospace"
];

const COLORES=[
 "#f9eaff",
 "#d9a7ff",
 "#ffb5d0",
 "#a8d8ff",
 "#b7e7b0",
 "#ffe0a3"
];

let persona=null;
let cartas=[];
let filtro="pendientes";
let cancelarEscucha=null;

const respuestasTemporales=new Map();

export function obtenerPersona(){
 return persona;
}

export function informar(texto){
 $("estado").textContent=texto;
}

function crear(tag,texto,clase){

 const elemento=document.createElement(tag);

 if(texto!==undefined){
  elemento.textContent=texto;
 }

 if(clase){
  elemento.className=clase;
 }

 return elemento;
}

function boton(texto,accion){

 const b=crear("button",texto);

 b.type="button";
 b.addEventListener("click",accion);

 return b;
}

function fecha(valor){

 if(!valor)return "Sin fecha";

 if(valor.toDate){
  return valor.toDate().toLocaleString("es-CL");
 }

 return typeof valor==="string"
  ? valor
  : "Sin fecha";
}

function respondida(c){

 return Array.isArray(c.respuestas)
  && c.respuestas.length>0;
}

function importancia(c){

 return Object.hasOwn(IMPORTANCIAS,c.importancia)
  ? c.importancia
  : "normal";
}

function actualizarContador(){

 const pendientes=cartas.filter(c=>
  c.destinatario===persona &&
  !respondida(c)
 ).length;

 $("contador").textContent=pendientes
  ? `💌 ${pendientes} carta(s) pendiente(s)`
  : "💜 No tienes cartas pendientes";

 $("aviso").textContent=pendientes
  ? `Tienes ${pendientes} carta(s) por responder`
  : "";

 document.title=pendientes
  ? `(${pendientes}) Buzón Mágico | Casa-Lumi`
  : "Buzón Mágico | Casa-Lumi";

 if(pendientes && navigator.setAppBadge){

  navigator.setAppBadge(pendientes)
   .catch(()=>{});

 }else if(navigator.clearAppBadge){

  navigator.clearAppBadge()
   .catch(()=>{});

 }
}

function actualizarFiltros(){

 const botones={
  pendientes:"ver-pendientes",
  recibidas:"ver-recibidas",
  enviadas:"ver-enviadas",
  archivo:"ver-archivo",
  todas:"ver-todas"
 };

 Object.entries(botones).forEach(([nombre,id])=>{

  const b=$(id);
  const activo=filtro===nombre;

  b.classList.toggle("activo",activo);

  b.setAttribute(
   "aria-pressed",
   String(activo)
  );

 });
}

function filtrarCartas(){

 return cartas.filter(c=>{

  if(c.autor!==persona &&
     c.destinatario!==persona){

   return false;
  }

  switch(filtro){

   case "pendientes":

    return c.destinatario===persona
     && !respondida(c);

   case "recibidas":

    return c.destinatario===persona;

   case "enviadas":

    return c.autor===persona;

   case "archivo":

    return respondida(c);

   default:

    return true;

  }

 });
}

async function marcarLeida(c){

 if(c.destinatario!==persona)return;

 try{

  const referencia=doc(db,"cartas",c.id);

  await runTransaction(db,async t=>{

   const actual=await t.get(referencia);

   if(!actual.exists())return;

   const datos=actual.data();

   if(datos.destinatario!==persona){
    throw new Error("Carta no autorizada.");
   }

   if(!datos.leidaEn){

    t.update(referencia,{
     leidaEn:serverTimestamp()
    });

   }

  });

  informar("Carta marcada como leída. 💜");

 }catch(error){

  informar(
   "No se pudo marcar como leída: "+
   error.message
  );

 }

}

async function responderCarta(c,mensaje){

 if(!persona){
  throw new Error("Inicia sesión.");
 }

 const referencia=doc(db,"cartas",c.id);

 await runTransaction(db,async t=>{

  const actual=await t.get(referencia);

  if(!actual.exists()){
   throw new Error("La carta no existe.");
  }

  const datos=actual.data();

  if(datos.destinatario!==persona){
   throw new Error("Esta carta no es para ti.");
  }

  if(respondida(datos)){
   throw new Error("La carta ya fue respondida.");
  }

  t.update(referencia,{

   respuestas:[{

    autor:persona,
    mensaje,
    fecha:new Date().toLocaleString("es-CL")

   }],

   estado:"respondida",

   leidaEn:datos.leidaEn || serverTimestamp(),

   respondidaEn:serverTimestamp()

  });

 });

}

function mostrar(){

 const contenedor=$("cartas");

 contenedor.replaceChildren();

 actualizarContador();
 actualizarFiltros();

 const visibles=filtrarCartas();

 if(!visibles.length){

  contenedor.append(
   crear("p","No hay cartas en esta sección. ✨")
  );

  return;

 }

 visibles.forEach(c=>{

  const nivel=importancia(c);

  const caja=crear(
   "article",
   undefined,
   "carta "+nivel
  );

  caja.append(
   crear("h3","💜 "+(c.titulo||"Sin título"))
  );

  caja.append(
   crear("strong",`${c.autor} → ${c.destinatario}`)
  );

  caja.append(
   crear("p",fecha(c.creado),"fecha")
  );

  caja.append(
   crear(
    "span",
    IMPORTANCIAS[nivel],
    "importancia "+nivel
   )
  );

  const contenido=crear(
   "p",
   c.mensaje||"",
   "contenido"
  );

  if(FUENTES.includes(c.fuente)){
   contenido.style.fontFamily=c.fuente;
  }

  if(COLORES.includes(c.color)){
   contenido.style.color=c.color;
  }

  caja.append(contenido);

  caja.append(
   crear("p","✓ Guardada en el buzón","recibida")
  );

  if(c.leidaEn){

   caja.append(
    crear(
     "p",
     "✓✓ Marcada como leída: "+fecha(c.leidaEn),
     "leida"
    )
   );

  }else{

   caja.append(
    crear("p","Sin confirmación de lectura","nota")
   );

  }

  if(c.destinatario===persona && !c.leidaEn){

   caja.append(
    boton("✓ Marcar como leída",async()=>{

     await marcarLeida(c);

    })
   );

  }

  if(!respondida(c)){

   caja.append(
    crear(
     "p",
     "⏳ Pendiente de respuesta",
     "pendiente"
    )
   );

   if(c.creado?.toMillis){

    const horas=(
     Date.now()-c.creado.toMillis()
    )/3600000;

    if(horas>=24){

     caja.append(
      crear(
       "p",
       "🕰️ Lleva más de 24 horas pendiente.",
       "nota"
      )
     );

    }

   }

  }

  const respuestas=Array.isArray(c.respuestas)
   ? c.respuestas
   : [];

  respuestas.forEach(r=>{

   const bloque=crear(
    "div",
    undefined,
    "respuesta"
   );

   bloque.append(
    crear("strong",r.autor||"Respuesta")
   );

   bloque.append(
    crear("p",r.mensaje||"","contenido")
   );

   bloque.append(
    crear("small",fecha(r.fecha),"fecha")
   );

   caja.append(bloque);

  });

  if(respondida(c)){

   caja.append(
    crear("p","💜 Carta respondida","respondida")
   );

  }

  if(c.destinatario===persona && !respondida(c)){

   const campo=document.createElement("textarea");

   campo.placeholder="Escribe tu respuesta...";
   campo.maxLength=5000;

   campo.value=respuestasTemporales.get(c.id)||"";

   campo.setAttribute(
    "aria-label",
    "Respuesta a "+(c.titulo||"la carta")
   );

   campo.addEventListener("input",()=>{

    respuestasTemporales.set(c.id,campo.value);

   });

   caja.append(campo);

   const b=boton("💌 Responder",async()=>{

    const mensaje=campo.value.trim();

    if(!mensaje){

     informar("Escribe una respuesta primero.");
     return;

    }

    b.disabled=true;

    try{

     await responderCarta(c,mensaje);

     respuestasTemporales.delete(c.id);

     informar("💜 Respuesta enviada.");

    }catch(error){

     informar("Error: "+error.message);

     b.disabled=false;

    }

   });

   caja.append(b);

  }

  contenedor.append(caja);

 });

}

// INICIO DE SESIÓN

$("login").addEventListener("submit",async e=>{

 e.preventDefault();

 const b=e.submitter;

 if(b)b.disabled=true;

 try{

  await signInWithEmailAndPassword(

   auth,
   $("correo").value.trim(),
   $("clave").value

  );

  $("clave").value="";

 }catch(error){

  informar(
   "No se pudo entrar. Revisa tus datos."
  );

 }finally{

  if(b)b.disabled=false;

 }

});

// CERRAR SESIÓN

$("salir").addEventListener("click",async()=>{

 try{

  if(typeof window.buzonDesactivarAvisos==="function"){

   await window.buzonDesactivarAvisos();

  }

  await signOut(auth);

 }catch(error){

  informar("No se pudo cerrar sesión: "+error.message);

 }

});

// ENVIAR CARTAS

$("nueva-carta").addEventListener("submit",async e=>{

 e.preventDefault();

 if(!persona || !auth.currentUser){

  informar("Primero inicia sesión.");
  return;

 }

 const destinatario=$("destinatario").value;

 const titulo=$("titulo").value.trim();

 const mensaje=$("mensaje").value.trim();

 const nivel=$("importancia").value;

 const fuente=$("fuente").value;

 const color=$("color").value;

 if(!titulo || !mensaje){

  informar("Completa el título y el mensaje.");
  return;

 }

 if(!Object.values(USUARIOS).includes(destinatario)
    || destinatario===persona){

  informar("Selecciona a la otra persona.");
  return;

 }

 if(!Object.hasOwn(IMPORTANCIAS,nivel)){

  informar("Selecciona una importancia válida.");
  return;

 }

 const b=e.submitter;

 if(b)b.disabled=true;

 try{

  const destinatarioUid=Object.keys(USUARIOS)
   .find(uid=>USUARIOS[uid]===destinatario);

  await addDoc(cartasRef,{

   autor:persona,

   autorUid:auth.currentUser.uid,

   destinatario,

   destinatarioUid,

   titulo,

   mensaje,

   importancia:nivel,

   fuente:FUENTES.includes(fuente)
    ? fuente
    : "Georgia",

   color:COLORES.includes(color)
    ? color
    : "#f9eaff",

   respuestas:[],

   estado:"pendiente",

   creado:serverTimestamp(),

   leidaEn:null,

   respondidaEn:null

  });

  $("nueva-carta").reset();

  $("mensaje").style.fontFamily="Georgia";

  $("mensaje").style.color="#f9eaff";

  document.dispatchEvent(
   new CustomEvent("buzon:carta-enviada")
  );

  informar("💌 Carta guardada correctamente.");

 }catch(error){

  informar("No se pudo enviar: "+error.message);

 }finally{

  if(b)b.disabled=false;

 }

});

// FILTROS

const filtros={

 "ver-pendientes":"pendientes",

 "ver-recibidas":"recibidas",

 "ver-enviadas":"enviadas",

 "ver-archivo":"archivo",

 "ver-todas":"todas"

};

Object.entries(filtros).forEach(([id,valor])=>{

 $(id).addEventListener("click",()=>{

  filtro=valor;

  mostrar();

 });

});

// PERSONALIZACIÓN

$("fuente").addEventListener("change",()=>{

 const fuente=$("fuente").value;

 if(FUENTES.includes(fuente)){

  $("mensaje").style.fontFamily=fuente;

 }

});

$("color").addEventListener("change",()=>{

 const color=$("color").value;

 if(COLORES.includes(color)){

  $("mensaje").style.color=color;

 }

});

// SESIÓN Y SINCRONIZACIÓN

onAuthStateChanged(auth,usuario=>{

 if(cancelarEscucha){

  cancelarEscucha();

  cancelarEscucha=null;

 }

 cartas=[];

 respuestasTemporales.clear();

 persona=usuario
  ? USUARIOS[usuario.uid]||null
  : null;

 $("acceso").hidden=!!persona;

 $("privado").hidden=!persona;

 $("cartas").replaceChildren();

 $("contador").textContent="";

 $("aviso").textContent="";

 $("nueva-carta").reset();

 document.dispatchEvent(
  new CustomEvent("buzon:sesion",{
   detail:{persona}
  })
 );

 if(!persona){

  $("borradores").replaceChildren();

  document.title="Buzón Mágico | Casa-Lumi";

  if(navigator.clearAppBadge){

   navigator.clearAppBadge().catch(()=>{});

  }

  informar(
   usuario
    ? "Cuenta no autorizada."
    : "Inicia sesión para entrar al buzón."
  );

  return;

 }

 $("usuario").textContent="🌙 Sesión de "+persona;

 filtro="pendientes";

 for(const opcion of $("destinatario").options){

  opcion.disabled=opcion.value===persona;

 }

 informar("Conectando con tus cartas...");

 const consulta=query(

  cartasRef,

  orderBy("creado","desc")

 );

 cancelarEscucha=onSnapshot(

  consulta,

  resultado=>{

   cartas=resultado.docs.map(d=>({

    id:d.id,

    ...d.data()

   })).filter(c=>

    c.autor===persona ||
    c.destinatario===persona

   );

   mostrar();

   informar("💜 Buzón actualizado.");

  },

  error=>{

   informar(
    "Error al cargar cartas: "+error.message
   );

  }

 );

});
   
