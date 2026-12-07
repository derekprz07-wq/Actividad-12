'use strict';

function prepararAdministracion() {
  const tabla = elemento('lista-usuarios');
  const formulario = elemento('form-alerta');
  const selector = elemento('arbol-alerta');
  const enviar = elemento('enviar-alerta');
  const estado = elemento('estado-arbol-alerta');
  const confirmacion = elemento('confirmar-cuenta');
  const modal = bootstrap.Modal.getOrCreateInstance(elemento('modal-cuenta'));
  let cambioPendiente = null;

  function mostrarEstado(id, texto, tipo = 'success') {
    const aviso = elemento(id);
    aviso.className = `alert alert-${tipo}`;
    aviso.textContent = texto;
  }

  function confirmarCambio(cuenta) {
    const darDeBaja = !cuenta.baja;
    cambioPendiente = { correo: cuenta.correo, darDeBaja };
    confirmacion.textContent = darDeBaja ? 'Dar de baja' : 'Reactivar';
    confirmacion.className = darDeBaja ? 'btn btn-danger' : 'btn btn-primary';
    elemento('texto-cuenta').textContent = darDeBaja
      ? `¿Dar de baja a ${cuenta.nombre}? Su cuenta perderá el acceso al prototipo.`
      : `¿Reactivar la cuenta de ${cuenta.nombre}?`;
    modal.show();
  }

  function mostrarCuentas() {
    const cuentas = obtenerCiudadanos();
    tabla.replaceChildren();
    cuentas.forEach(cuenta => {
      const fila = crearElemento('tr');
      const encabezado = crearElemento('th');
      encabezado.scope = 'row';
      encabezado.append(
        crearElemento('div', cuenta.nombre),
        crearElemento('small', cuenta.correo, 'bajada fw-normal text-break')
      );

      const estado = crearElemento('td');
      estado.append(crearElemento('span', cuenta.baja ? 'Baja' : 'Activa', cuenta.baja ? 'estado estado-pendiente' : 'estado'));

      const accion = crearElemento('td');
      const boton = crearBoton(cuenta.baja ? 'Reactivar' : 'Dar de baja',
        cuenta.baja ? 'btn btn-outline-primary btn-sm' : 'btn btn-outline-danger btn-sm',
        () => confirmarCambio(cuenta));
      accion.append(boton);
      fila.append(encabezado, estado, accion);
      tabla.append(fila);
    });
  }

  function mostrarEstadoArbol() {
    const arbol = obtenerRegistros().arboles.find(item => String(item.id) === selector.value);
    enviar.disabled = !arbol || Boolean(arbol.alertaRiego);
    if (!arbol) {
      estado.textContent = '';
    } else if (arbol.alertaRiego) {
      estado.textContent = 'Alerta enviada. El riego sigue pendiente de evidencia.';
    } else {
      estado.textContent = faltaRiego(arbol) ? 'Riego pendiente.' : 'Riego al día.';
    }
  }

  function mostrarArboles() {
    const cuentas = new Map(obtenerCiudadanos().filter(cuenta => !cuenta.baja)
      .map(cuenta => [cuenta.correo, cuenta.nombre]));
    const arboles = obtenerRegistros().arboles.filter(arbol => cuentas.has(arbol.propietario));
    const seleccion = selector.value;
    const opcionInicial = arboles.length ? 'Selecciona un árbol' : 'No hay árboles de cuentas activas';
    selector.replaceChildren(new Option(opcionInicial, ''));
    arboles.forEach(arbol => {
      const propietario = cuentas.get(arbol.propietario);
      const etiqueta = `${nombreArbol(arbol)} · ${propietario}`;
      selector.add(new Option(etiqueta, String(arbol.id)));
    });
    if (arboles.some(arbol => String(arbol.id) === seleccion)) selector.value = seleccion;
    mostrarEstadoArbol();
  }

  confirmacion.addEventListener('click', () => {
    if (!cambioPendiente) return;
    const { correo, darDeBaja } = cambioPendiente;
    cambioPendiente = null;
    const bajas = new Set(leerDatos(claves.bajas, []));
    if (darDeBaja) bajas.add(correo);
    else bajas.delete(correo);
    try {
      guardarDatos(claves.bajas, [...bajas]);
      mostrarCuentas();
      mostrarArboles();
      mostrarEstado('mensaje-usuarios', darDeBaja ? 'Cuenta dada de baja.' : 'Cuenta reactivada.');
    } catch {
      mostrarEstado('mensaje-usuarios', 'No se pudo actualizar la cuenta en este navegador.', 'danger');
    }
    modal.hide();
  });

  selector.addEventListener('change', () => {
    mostrarEstadoArbol();
    elemento('mensaje-alerta').classList.add('d-none');
  });
  formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    if (!validarFormulario(formulario)) return;

    const registros = obtenerRegistros();
    const arbol = registros.arboles.find(item => String(item.id) === selector.value);
    const propietario = arbol && obtenerCiudadanos().find(cuenta => cuenta.correo === arbol.propietario);
    if (!propietario || propietario.baja) {
      mostrarArboles();
      mostrarEstado('mensaje-alerta', 'El árbol ya no está disponible para enviar alertas.', 'warning');
      return;
    }
    if (arbol.alertaRiego) {
      mostrarEstadoArbol();
      return;
    }
    arbol.alertaRiego = Date.now();
    try {
      guardarDatos(claves.registros, registros);
    } catch {
      mostrarEstado('mensaje-alerta', 'No se pudo guardar la alerta en este navegador.', 'danger');
      return;
    }
    formulario.classList.remove('was-validated');
    mostrarEstadoArbol();
    mostrarEstado('mensaje-alerta', `Alerta de riego enviada para ${nombreArbol(arbol)}.`);
  });

  mostrarCuentas();
  mostrarArboles();
  window.addEventListener('storage', evento => {
    if (evento.key === claves.bajas || evento.key === claves.usuarios) mostrarCuentas();
    if ([claves.bajas, claves.usuarios, claves.registros, claves.especies].includes(evento.key)) mostrarArboles();
  });
}

if (accesoPermitido) prepararAdministracion();
