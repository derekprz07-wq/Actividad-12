'use strict';

const vista = document.body.dataset.vista;
const sesion = JSON.parse(sessionStorage.getItem(claves.sesion));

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
  location.assign(url);
}

function verificarAcceso() {
  const acceso = document.body.dataset.acceso;
  if (acceso === 'publico') return true;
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
  location.assign('index.html');
}

const accesoPermitido = verificarAcceso();
if (accesoPermitido) {
  const mensaje = JSON.parse(sessionStorage.getItem(claves.mensaje));
  if (mensaje && elemento('mensaje')) {
    mostrarMensaje(mensaje.texto, mensaje.tipo);
    sessionStorage.removeItem(claves.mensaje);
  }
  elemento('salir')?.addEventListener('click', salir);
  if (sesion?.rol === 'admin') {
    document.querySelector('.solo-admin')?.classList.remove('d-none');
  }
  if (vista === 'index' && sesion) elemento('ir-panel').classList.remove('d-none');
}
