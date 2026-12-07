'use strict';

const vista = document.body.dataset.vista;
let sesion;

function elemento(id) {
  return document.getElementById(id);
}

function mostrarMensaje(texto, tipo = 'success') {
  const aviso = elemento('mensaje');
  if (!aviso) return;
  aviso.className = `alert alert-${tipo}`;
  aviso.textContent = texto;
}

function irConMensaje(url, texto, tipo = 'success') {
  sessionStorage.setItem(claves.mensaje, JSON.stringify({ texto, tipo }));
  location.assign(url);
}

// Se conserva el patrón del ejercicio de sesión. La clave no viaja a sessionStorage.
function iniciarSesion(usuario) {
  const { nombre, correo, rol, url } = usuario;
  sessionStorage.setItem(claves.sesion, JSON.stringify({ nombre, correo, rol, url }));
  window.alert('Sesión iniciada correctamente.');
  location.replace(url);
}

function verificarAcceso() {
  const acceso = document.body.dataset.acceso;
  sesion = JSON.parse(sessionStorage.getItem(claves.sesion));
  if (sesion && cuentaDadaDeBaja(sesion.correo)) {
    sessionStorage.removeItem(claves.sesion);
    sesion = null;
    if (acceso !== 'publico') {
      sessionStorage.setItem(claves.mensaje, JSON.stringify({
        texto: 'Esta cuenta está dada de baja. Contacta a administración.',
        tipo: 'warning'
      }));
      location.replace('login.html');
      return false;
    }
  }
  if (acceso === 'publico') {
    if (!sesion) return true;
    window.alert('Ya tienes una sesión iniciada. Volverás a tu panel.');
    location.replace(sesion.url);
    return false;
  }
  if (!sesion) {
    location.replace('login.html');
    return false;
  }
  if (acceso === 'admin' && sesion.rol !== 'admin') {
    location.replace('dashboard.html');
    return false;
  }
  return true;
}

function salir() {
  sessionStorage.removeItem(claves.sesion);
  window.alert('Sesión cerrada correctamente.');
  location.replace('index.html');
}

const accesoPermitido = verificarAcceso();
if (accesoPermitido) {
  const mensaje = JSON.parse(sessionStorage.getItem(claves.mensaje));
  if (mensaje && elemento('mensaje')) {
    mostrarMensaje(mensaje.texto, mensaje.tipo);
    sessionStorage.removeItem(claves.mensaje);
  }
  elemento('salir')?.addEventListener('click', salir);
  if (document.body.dataset.acceso !== 'publico') {
    window.addEventListener('storage', evento => {
      if (evento.key === claves.bajas) verificarAcceso();
    });
  }
  window.addEventListener('pageshow', evento => {
    if (evento.persisted) verificarAcceso();
  });
  if (sesion?.rol === 'admin') {
    document.querySelector('.solo-admin')?.classList.remove('d-none');
  }
}
