'use strict';

function validarFormulario(formulario) {
  formulario.classList.add('was-validated');
  if (formulario.checkValidity()) return true;
  formulario.querySelector(':invalid')?.focus();
  return false;
}

// La huella local sirve para el ejercicio. Las credenciales deben ser ficticias.
async function calcularHuella(clave, sal) {
  const entrada = new TextEncoder().encode(`${sal}:${clave}`);
  const huella = await crypto.subtle.digest('SHA-256', entrada);
  return Array.from(new Uint8Array(huella), byte => byte.toString(16).padStart(2, '0')).join('');
}

function obtenerCorreo() {
  return elemento('correo').value.trim().toLowerCase();
}

function prepararLogin() {
  const formulario = elemento('form-login');
  const enviar = formulario.querySelector('button[type="submit"]');
  document.querySelectorAll('[data-demo]').forEach(boton => {
    boton.addEventListener('click', () => {
      const usuario = base.find(item => item.rol === boton.dataset.demo);
      elemento('correo').value = usuario.correo;
      elemento('clave').value = usuario.clave;
      enviar.focus();
    });
  });
  formulario.addEventListener('submit', async evento => {
    evento.preventDefault();
    if (!validarFormulario(formulario)) return;
    enviar.disabled = true;
    try {
      const correo = obtenerCorreo();
      const clave = elemento('clave').value;
      const demo = base.find(item => item.correo === correo && item.clave === clave);
      const cuenta = leerDatos(claves.usuarios, []).find(item => item.correo === correo);
      if (demo) {
        iniciarSesion(demo);
      } else if (cuenta && await calcularHuella(clave, cuenta.sal) === cuenta.huella) {
        iniciarSesion(cuenta);
      } else {
        mostrarMensaje('Revisa el correo y la contraseña de prueba.', 'danger');
      }
    } catch {
      mostrarMensaje('No se pudo comprobar la cuenta en este navegador.', 'danger');
    } finally {
      enviar.disabled = false;
    }
  });
}

function prepararRegistro() {
  const formulario = elemento('form-registro');
  const nombre = elemento('nombre');
  const clave = elemento('clave');
  const confirmar = elemento('confirmar');
  const enviar = formulario.querySelector('button[type="submit"]');

  function comprobarClaves() {
    confirmar.setCustomValidity(clave.value === confirmar.value ? '' : 'Las contraseñas deben coincidir.');
  }

  nombre.addEventListener('input', () => nombre.setCustomValidity(''));
  clave.addEventListener('input', comprobarClaves);
  confirmar.addEventListener('input', comprobarClaves);
  formulario.addEventListener('submit', async evento => {
    evento.preventDefault();
    comprobarClaves();
    nombre.setCustomValidity(nombre.value.trim().length >= 2 ? '' : 'Escribe un nombre de al menos 2 caracteres.');
    if (!validarFormulario(formulario)) return;

    enviar.disabled = true;
    try {
      const correo = obtenerCorreo();
      const sal = crypto.randomUUID();
      const huella = await calcularHuella(clave.value, sal);
      const usuarios = leerDatos(claves.usuarios, []);
      if ([...base, ...usuarios].some(usuario => usuario.correo === correo)) {
        mostrarMensaje('Ya existe una cuenta con ese correo de prueba.', 'warning');
        return;
      }
      usuarios.push({ nombre: nombre.value.trim(), correo, sal, huella, rol: 'ciudadano', url: 'dashboard.html' });
      guardarDatos(claves.usuarios, usuarios);
      irConMensaje('login.html', 'Cuenta creada. Ya puedes iniciar sesión.');
    } catch {
      mostrarMensaje('No se pudo guardar la cuenta. Abre el proyecto en localhost o HTTPS y verifica que el navegador permita guardar datos.', 'danger');
    } finally {
      enviar.disabled = false;
    }
  });
}

if (vista === 'login') prepararLogin();
if (vista === 'registro') prepararRegistro();
