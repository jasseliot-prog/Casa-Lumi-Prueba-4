import {
 auth
} from "../firebase-config.js";

import {
 obtenerPersona,
 informar
} from "./cartas.js";

const $=id=>document.getElementById(id);

let borradorActivo=null;

const CAMPOS=[
 "destinatario",
 "titulo",
 "mensaje",
 "importancia",
 "fuente",
 "color"
];

// ALMACENAMIENTO PRIVADO POR CUENTA

function clave(){

 const uid=auth.currentUser?.uid;

 if(!uid || !obtenerPersona()){
  return null;
 }

 return "casa-lumi.buzon-v2.borradores."+uid;

}

function obtener(){

 const k=clave();

 if(!k)return [];

 const datos=JSON.parse(
  localStorage.getItem(k)||"[]"
 );

 return Array.isArray(datos)
  ? datos
  : [];

}

function guardarLista(lista){

 const k=clave();

 if(!k){
  throw new Error("Inicia sesión primero.");
 }

 localStorage.setItem(
  k,
  JSON.stringify(lista)
 );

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

// GUARDAR BORRADOR

function guardarBorrador(){

 if(!obtenerPersona()){

  informar("Primero inicia sesión.");

  return;

 }

 const datos={};

 CAMPOS.forEach(id=>{

  datos[id]=$(id).value;

 });

 if(!datos.titulo.trim() &&
    !datos.mensaje.trim()){

  informar(
   "Escribe algo antes de guardar."
  );

  return;

 }

 try{

  const lista=obtener();

  const id=borradorActivo
   ||crypto.randomUUID();

  const borrador={

   ...datos,

   id,

   actualizado:Date.now()

  };

  const posicion=lista.findIndex(
   b=>b.id===id
  );

  if(posicion>=0){

   lista[posicion]=borrador;

  }else{

   lista.push(borrador);

  }

  guardarLista(lista);

  borradorActivo=id;

  mostrarBorradores();

  informar("📝 Borrador guardado.");

 }catch(error){

  informar(
   "No se pudo guardar: "+error.message
  );

 }

}

// RECUPERAR BORRADOR

function recuperar(borrador){

 if(!obtenerPersona())return;

 if($("titulo").value.trim() ||
    $("mensaje").value.trim()){

  const continuar=confirm(
   "¿Quieres reemplazar el texto actual "+
   "por este borrador?"
  );

  if(!continuar)return;

 }

 CAMPOS.forEach(id=>{

  if(borrador[id]!==undefined){

   $(id).value=borrador[id];

  }

 });

 if($("destinatario").value===
    obtenerPersona()){

  $("destinatario").value="";

 }

 borradorActivo=borrador.id;

 $("fuente").dispatchEvent(
  new Event("change")
 );

 $("color").dispatchEvent(
  new Event("change")
 );

 $("nueva-carta").scrollIntoView({

  behavior:"auto",

  block:"start"

 });

 $("mensaje").focus();

 informar("💜 Borrador recuperado.");

}

// ELIMINAR BORRADOR

function eliminar(id){

 if(!confirm(
  "¿Quieres eliminar este borrador?"
 ))return;

 try{

  const lista=obtener().filter(
   b=>b.id!==id
  );

  guardarLista(lista);

  if(borradorActivo===id){

   borradorActivo=null;

  }

  mostrarBorradores();

  informar("Borrador eliminado.");

 }catch(error){

  informar(
   "No se pudo eliminar el borrador."
  );

 }

}

// NUEVA CARTA

function nuevaCarta(){

 if($("titulo").value.trim() ||
    $("mensaje").value.trim()){

  if(!confirm(
   "¿Quieres limpiar el formulario? "+
   "Los cambios sin guardar se perderán."
  ))return;

 }

 borradorActivo=null;

 $("nueva-carta").reset();

 $("fuente").dispatchEvent(
  new Event("change")
 );

 $("color").dispatchEvent(
  new Event("change")
 );

 informar("💌 Puedes escribir una nueva carta.");

 $("titulo").focus();

}

// MOSTRAR BORRADORES

function mostrarBorradores(){

 const contenedor=$("borradores");

 contenedor.replaceChildren();

 if(!obtenerPersona())return;

 try{

  const lista=obtener().sort(

   (a,b)=>b.actualizado-a.actualizado

  );

  contenedor.append(

   boton("✦ Nueva carta",nuevaCarta)

  );

  if(!lista.length){

   contenedor.append(

    crear(
     "p",
     "No tienes borradores guardados. ✨",
     "nota"
    )

   );

   return;

  }

  lista.forEach(borrador=>{

   const caja=crear(
    "article",
    undefined,
    "borrador"
   );

   caja.append(

    crear(
     "h3",
     "📝 "+(
      borrador.titulo||"Sin título"
     )
    )

   );

   caja.append(

    crear(
     "p",
     "Para: "+(
      borrador.destinatario
      ||"Sin destinatario"
     )
    )

   );

   caja.append(

    crear(
     "p",
     new Date(
      borrador.actualizado
     ).toLocaleString("es-CL"),
     "fecha"
    )

   );

   const texto=borrador.mensaje||"";

   const resumen=texto.length>120

    ?texto.slice(0,120)+"..."

    :texto;

   caja.append(

    crear("p",resumen,"contenido")

   );

   const acciones=crear(

    "div",
    undefined,
    "acciones"

   );

   acciones.append(

    boton(
     "💜 Continuar escribiendo",
     ()=>recuperar(borrador)
    )

   );

   acciones.append(

    boton(
     "🗑️ Eliminar",
     ()=>eliminar(borrador.id)
    )

   );

   caja.append(acciones);

   contenedor.append(caja);

  });

 }catch(error){

  contenedor.append(

   crear(
    "p",
    "No se pudieron cargar los borradores.",
    "nota"
   )

  );

 }

}

// BOTÓN GUARDAR

$("guardar-borrador").addEventListener(

 "click",

 guardarBorrador

);

// LIMPIAR BORRADOR DESPUÉS DE ENVIAR

document.addEventListener(

 "buzon:carta-enviada",

 ()=>{

  try{

   if(borradorActivo){

    const lista=obtener().filter(

     b=>b.id!==borradorActivo

    );

    guardarLista(lista);

   }

  }catch(error){

   console.warn(
    "No se pudo limpiar el borrador.",
    error
   );

  }

  borradorActivo=null;

  mostrarBorradores();

 }

);

// CAMBIO DE CUENTA

document.addEventListener(

 "buzon:sesion",

 ()=>{

  borradorActivo=null;

  mostrarBorradores();

 }

);

mostrarBorradores();
