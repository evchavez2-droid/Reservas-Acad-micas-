// Funciones principales del sistema de reservas académicas.
function obtenerUsuarios(){return JSON.parse(localStorage.getItem("usuarios"))||[]}
function obtenerReservas(){return JSON.parse(localStorage.getItem("reservas"))||[]}
function usuarioActual(){return JSON.parse(localStorage.getItem("sesionActual")||"null")}
function mostrarMensaje(elemento,texto,esError){elemento.textContent=texto;elemento.classList.toggle("error",esError)}

function elegirRol(rol){localStorage.setItem("rolElegido",rol);window.location.href="login.html"}

function prepararLogin(){
  const rol=localStorage.getItem("rolElegido");
  if(rol!=="Estudiante"&&rol!=="Profesor"){window.location.href="tipo_usuario.html";return}
  document.getElementById("tipo-etiqueta").textContent="ACCESO PARA "+rol.toUpperCase();
  document.getElementById("titulo-login").textContent=rol==="Profesor"?"Acceso de profesor":"Acceso de estudiante";
  const estudiante=document.getElementById("datos-estudiante"),profesor=document.getElementById("datos-profesor");
  const curso=document.getElementById("curso-registro"),especialidad=document.getElementById("especialidad-registro"),area=document.getElementById("area-registro");
  if(rol==="Profesor"){estudiante.classList.add("oculto");profesor.classList.remove("oculto");curso.required=false;especialidad.required=true;area.required=true}
  else{estudiante.classList.remove("oculto");profesor.classList.add("oculto");curso.required=true;especialidad.required=false;area.required=false}
  document.getElementById("form-registro").addEventListener("submit",registrarUsuario);
  document.getElementById("form-login").addEventListener("submit",iniciarSesion);
}

function mostrarFormulario(tipo){
  const esLogin=tipo==="login";
  document.getElementById("form-login").classList.toggle("oculto",!esLogin);
  document.getElementById("form-registro").classList.toggle("oculto",esLogin);
  document.getElementById("pestana-login").classList.toggle("activa",esLogin);
  document.getElementById("pestana-registro").classList.toggle("activa",!esLogin);
  document.getElementById("mensaje-acceso").textContent="";
}

function registrarUsuario(evento){
  evento.preventDefault();
  const rol=localStorage.getItem("rolElegido"),nombre=document.getElementById("nombre-registro").value.trim();
  const clave=document.getElementById("clave-registro").value,usuarios=obtenerUsuarios(),mensaje=document.getElementById("mensaje-acceso");
  if(usuarios.some(u=>u.nombre.toLowerCase()===nombre.toLowerCase())){mostrarMensaje(mensaje,"Ese nombre ya tiene una cuenta. Inicia sesión.",true);return}
  const nuevo={nombre:nombre,clave:clave,rol:rol,
    curso:rol==="Estudiante"?document.getElementById("curso-registro").value.trim():"",
    especialidad:rol==="Profesor"?document.getElementById("especialidad-registro").value.trim():"",
    area:rol==="Profesor"?document.getElementById("area-registro").value.trim():""};
  usuarios.push(nuevo);localStorage.setItem("usuarios",JSON.stringify(usuarios));
  localStorage.setItem("sesionActual",JSON.stringify(nuevo));
  mostrarMensaje(mensaje,"¡Registro realizado! ACCESO CONCEDIDO.",false);
  setTimeout(()=>window.location.href="reserva.html",900);
}

function iniciarSesion(evento){
  evento.preventDefault();
  const rol=localStorage.getItem("rolElegido"),nombre=document.getElementById("usuario-login").value.trim();
  const clave=document.getElementById("clave-login").value,mensaje=document.getElementById("mensaje-acceso");
  const usuario=obtenerUsuarios().find(u=>u.nombre.toLowerCase()===nombre.toLowerCase()&&u.clave===clave&&u.rol===rol);
  if(!usuario){mostrarMensaje(mensaje,"Datos incorrectos o la cuenta pertenece a otro tipo de usuario.",true);return}
  localStorage.setItem("sesionActual",JSON.stringify(usuario));
  mostrarMensaje(mensaje,"ACCESO CONCEDIDO. Bienvenido/a.",false);
  setTimeout(()=>window.location.href="reserva.html",900);
}

function cerrarSesion(){localStorage.removeItem("sesionActual");localStorage.removeItem("rolElegido");window.location.href="index.html"}

function prepararReserva(){
  const usuario=usuarioActual();if(!usuario){window.location.href="tipo_usuario.html";return}
  document.getElementById("saludo-rol").textContent="RESERVAS PARA "+usuario.rol.toUpperCase();
  document.getElementById("saludo-usuario").textContent="Hola, "+usuario.nombre+". Selecciona el espacio y el horario que necesitas.";
  const espacio=document.getElementById("espacio");
  const opciones=usuario.rol==="Profesor"
    ?[{nombre:"Sala de docentes",puestos:16},{nombre:"Laboratorio 1",puestos:47},{nombre:"Laboratorio 2",puestos:50}]
    :[{nombre:"Laboratorio 1",puestos:47},{nombre:"Laboratorio 2",puestos:50}];
  espacio.innerHTML="";
  opciones.forEach(o=>{const op=document.createElement("option");op.value=o.nombre;op.textContent=o.nombre+" ("+o.puestos+" puestos)";op.dataset.puestos=o.puestos;espacio.appendChild(op)});
  const hoy=new Date();document.getElementById("fecha").min=hoy.getFullYear()+"-"+String(hoy.getMonth()+1).padStart(2,"0")+"-"+String(hoy.getDate()).padStart(2,"0");
  ["espacio","fecha","hora-inicio","hora-fin"].forEach(id=>document.getElementById(id).addEventListener("change",dibujarAsientos));
  document.getElementById("form-reserva").addEventListener("submit",guardarReserva);dibujarAsientos();
}

function dibujarAsientos(){
  const contenedor=document.getElementById("asientos"),select=document.getElementById("espacio"),opcion=select.options[select.selectedIndex];
  const lugar=select.value,cantidad=Number(opcion.dataset.puestos),fecha=document.getElementById("fecha").value;
  const inicio=document.getElementById("hora-inicio").value,fin=document.getElementById("hora-fin").value;
  const reservas=obtenerReservas(),seleccion=document.getElementById("puesto-elegido"),estado=document.getElementById("estado-puesto");
  seleccion.value="";contenedor.innerHTML="";
  const valido=fecha&&inicio&&fin&&inicio<fin;
  estado.textContent=valido?"Los puestos rojos ya están reservados durante ese horario.":"Selecciona una fecha y un horario válido para consultar los puestos.";
  for(let n=1;n<=cantidad;n++){
    const puesto="P"+String(n).padStart(2,"0");
    const ocupado=valido&&reservas.some(r=>r.lugar===lugar&&r.fecha===fecha&&r.puesto===puesto&&inicio<r.horaFin&&fin>r.horaInicio);
    const boton=document.createElement("button");boton.type="button";boton.className="asiento";boton.textContent=puesto;
    if(ocupado){boton.disabled=true;boton.title="No disponible en este horario"}
    else if(valido){boton.addEventListener("click",()=>{document.querySelectorAll(".asiento").forEach(a=>a.classList.remove("seleccionado"));boton.classList.add("seleccionado");seleccion.value=puesto;estado.textContent="Has seleccionado el puesto "+puesto+"."})}
    else{boton.disabled=true;boton.style.opacity=".55"}
    contenedor.appendChild(boton);
  }
}

function guardarReserva(evento){
  evento.preventDefault();const usuario=usuarioActual();if(!usuario){window.location.href="tipo_usuario.html";return}
  const lugar=document.getElementById("espacio").value,fecha=document.getElementById("fecha").value;
  const horaInicio=document.getElementById("hora-inicio").value,horaFin=document.getElementById("hora-fin").value;
  const puesto=document.getElementById("puesto-elegido").value,mensaje=document.getElementById("mensaje-reserva");
  if(!fecha||!horaInicio||!horaFin||horaInicio>=horaFin||!puesto){mostrarMensaje(mensaje,"Completa los datos y selecciona un puesto disponible.",true);return}
  const reservas=obtenerReservas(),ocupado=reservas.some(r=>r.lugar===lugar&&r.fecha===fecha&&r.puesto===puesto&&horaInicio<r.horaFin&&horaFin>r.horaInicio);
  if(ocupado){mostrarMensaje(mensaje,"Ese puesto acaba de ser reservado. Elige otro.",true);dibujarAsientos();return}
  reservas.push({usuario:usuario.nombre,rol:usuario.rol,lugar:lugar,puesto:puesto,fecha:fecha,horaInicio:horaInicio,horaFin:horaFin});
  localStorage.setItem("reservas",JSON.stringify(reservas));
  mostrarMensaje(mensaje,"¡RESERVADO! Tu puesto "+puesto+" ha sido registrado.",false);
  setTimeout(()=>window.location.href="tabla_reserva.html",1100);
}

function mostrarTabla(){
  const usuario=usuarioActual();if(!usuario){window.location.href="tipo_usuario.html";return}
  const reservas=obtenerReservas().filter(r=>r.rol===usuario.rol).sort((a,b)=>(a.fecha+a.horaInicio).localeCompare(b.fecha+b.horaInicio));
  document.getElementById("titulo-tabla").textContent=usuario.rol==="Profesor"?"Reservas de profesores":"Reservas de estudiantes";
  document.getElementById("descripcion-tabla").textContent="Aquí aparecen las reservas realizadas por usuarios con rol de "+usuario.rol.toLowerCase()+".";
  const cuerpo=document.getElementById("cuerpo-tabla"),vacio=document.getElementById("tabla-vacia");
  document.getElementById("total-reservas").textContent=reservas.length+(reservas.length===1?" reserva":" reservas");
  cuerpo.innerHTML="";vacio.style.display=reservas.length?"none":"block";
  reservas.forEach(r=>{
    const fila=document.createElement("tr");
    [r.usuario,r.lugar,r.puesto,r.fecha,r.horaInicio,r.horaFin].forEach(d=>{const td=document.createElement("td");td.textContent=d;fila.appendChild(td)});
    const estado=document.createElement("td");estado.textContent="Reservado";estado.className="estado";fila.appendChild(estado);cuerpo.appendChild(fila);
  });
}
