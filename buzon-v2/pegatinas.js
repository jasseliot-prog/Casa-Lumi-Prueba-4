
const $=id=>document.getElementById(id);

const PEGATINAS=[

 {emoji:"💜",nombre:"Cariño"},

 {emoji:"❤️",nombre:"Amor"},

 {emoji:"🫂",nombre:"Abrazo"},

 {emoji:"🥺",nombre:"Necesito compañía"},

 {emoji:"😢",nombre:"Tristeza"},

 {emoji:"😔",nombre:"Desánimo"},

 {emoji:"😤",nombre:"Frustración"},

 {emoji:"😴",nombre:"Cansancio"},

 {emoji:"😊",nombre:"Felicidad"},

 {emoji:"😂",nombre:"Risa"},

 {emoji:"🥰",nombre:"Afecto"},

 {emoji:"🌙",nombre:"Luna"},

 {emoji:"⭐",nombre:"Estrella"},

 {emoji:"✨",nombre:"Magia"},

 {emoji:"🌷",nombre:"Flor"},

 {emoji:"🦋",nombre:"Mariposa"},

 {emoji:"💌",nombre:"Carta"},

 {emoji:"🌈",nombre:"Esperanza"},

 {emoji:"☁️",nombre:"Día difícil"},

 {emoji:"🕊️",nombre:"Tranquilidad"},

 {emoji:"🩹",nombre:"Necesito apoyo"},

 {emoji:"💭",nombre:"Pensamientos"},

 {emoji:"☕",nombre:"Conversemos"},

 {emoji:"🤝",nombre:"Apoyo"}

];

function insertarPegatina(emoji){

 const campo=$("mensaje");

 if(!campo || campo.disabled)return;

 const inicio=campo.selectionStart;

 const final=campo.selectionEnd;

 const texto=campo.value;

 const nuevoTexto=

  texto.slice(0,inicio)+

  emoji+

  texto.slice(final);

 if(campo.maxLength>=0 &&

    nuevoTexto.length>campo.maxLength){

  return;

 }

 campo.value=nuevoTexto;

 campo.focus();

 const posicion=inicio+emoji.length;

 campo.setSelectionRange(

  posicion,

  posicion

 );

 campo.dispatchEvent(

  new Event("input",{

   bubbles:true

  })

 );

}

function cargarPegatinas(){

 const contenedor=$("pegatinas");

 if(!contenedor)return;

 contenedor.replaceChildren();

 PEGATINAS.forEach(pegatina=>{

  const boton=document.createElement("button");

  boton.type="button";

  boton.className="pegatina";

  boton.textContent=pegatina.emoji;

  boton.title=pegatina.nombre;

  boton.setAttribute(

   "aria-label",

   pegatina.nombre

  );

  boton.addEventListener(

   "click",

   ()=>insertarPegatina(pegatina.emoji)

  );

  contenedor.append(boton);

 });

}

cargarPegatinas();
