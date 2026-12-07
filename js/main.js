'use strict';

const formatoFecha = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' });

function crearElemento(etiqueta, texto = '', clase = '') {
  const nodo = document.createElement(etiqueta);
  nodo.textContent = texto;
  nodo.className = clase;
  return nodo;
}

function crearEnlace(texto, url, clase) {
  const enlace = crearElemento('a', texto, clase);
  enlace.href = url;
  return enlace;
}

function crearBoton(texto, clase, accion) {
  const boton = crearElemento('button', texto, clase);
  boton.type = 'button';
  boton.addEventListener('click', accion);
  return boton;
}

function coincide(arbol, busqueda) {
  const limpiar = texto => texto.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
  return limpiar(`${nombreArbol(arbol)} ${arbol.ubicacion}`).includes(limpiar(busqueda.trim()));
}

// Leaflet controla la interacción. Esri entrega la cartografía del repositorio base.
function iniciarMapa() {
  const estado = elemento('estado-mapa');
  if (!window.L) {
    estado.textContent = 'No se pudo iniciar el mapa. Puedes seguir usando el listado o ingresar coordenadas manualmente.';
    return null;
  }
  const mapa = L.map('mapa', { scrollWheelZoom: false }).setView(centroLeon, 13);
  mapa.attributionControl.setPrefix('Leaflet');
  const capa = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19,
    attribution: 'Mapa © Esri, DeLorme, NAVTEQ'
  });
  let teselasCargadas = 0;
  capa.on('tileloadstart', () => { if (!teselasCargadas) estado.textContent = 'Cargando cartografía…'; });
  capa.on('tileload', () => { teselasCargadas++; estado.textContent = ''; });
  capa.on('load', () => {
    if (!teselasCargadas) estado.textContent = 'La cartografía requiere conexión. Los marcadores y los campos siguen disponibles.';
  });
  capa.addTo(mapa);
  return mapa;
}

function observarRiegos(actualizar) {
  window.addEventListener('storage', evento => {
    if (sesion && [claves.registros, claves.especies].includes(evento.key)) actualizar();
  });
  window.addEventListener('pageshow', evento => {
    if (evento.persisted && sesion) actualizar();
  });
}

function prepararDashboard() {
  const lista = elemento('lista-arboles');
  const buscar = elemento('buscar');
  const mapa = iniciarMapa();
  const marcadores = mapa ? L.layerGroup().addTo(mapa) : null;

  function mostrarArboles() {
    const arboles = obtenerMisArboles();
    const pendientes = arboles.filter(faltaRiego).length;
    elemento('total').textContent = arboles.length;
    elemento('pendientes').textContent = pendientes;
    elemento('al-dia').textContent = arboles.length - pendientes;
    lista.replaceChildren();
    marcadores?.clearLayers();
    const visibles = arboles.filter(arbol => coincide(arbol, buscar.value));
    if (!visibles.length) {
      lista.append(crearElemento('p', arboles.length ? 'No hay árboles que coincidan.' : 'Todavía no tienes árboles. Registra el primero para verlo en el mapa.'));
    }
    visibles.forEach(arbol => {
      const nombre = nombreArbol(arbol);
      const pendiente = faltaRiego(arbol);
      const tarjeta = crearElemento('article', '', 'arbol');
      const acciones = crearElemento('div', '', 'acciones');
      tarjeta.append(
        crearElemento('h3', nombre, 'h6 mb-1 text-break'),
        crearElemento('p', arbol.ubicacion),
        crearElemento('span', pendiente ? 'Riego pendiente' : 'Al día', pendiente ? 'estado estado-pendiente' : 'estado')
      );
      if (mapa) {
        const coordenadas = [arbol.latitud, arbol.longitud];
        const pin = L.marker(coordenadas, {
          title: nombre,
          alt: nombre,
          icon: L.divIcon({ className: pendiente ? 'marcador-arbol marcador-pendiente' : 'marcador-arbol', iconSize: [26, 26] })
        }).addTo(marcadores);
        const contenido = crearElemento('div');
        contenido.append(crearElemento('strong', nombre), crearElemento('p', arbol.ubicacion, 'mb-0'));
        pin.bindPopup(contenido);
        acciones.append(crearBoton('Ver en mapa', 'btn btn-outline-primary btn-sm', () => {
          mapa.getContainer().scrollIntoView({ block: 'nearest' });
          mapa.getContainer().focus({ preventScroll: true });
          mapa.setView(coordenadas, 15);
          pin.openPopup();
        }));
      }
      if (pendiente) acciones.append(crearEnlace('Subir evidencia', `evidencia.html?id=${arbol.id}`, 'btn btn-primary btn-sm'));
      tarjeta.append(acciones);
      lista.append(tarjeta);
    });
    if (mapa && visibles.length) {
      const puntos = visibles.map(arbol => [arbol.latitud, arbol.longitud]);
      mapa.fitBounds(puntos, { padding: [45, 45], maxZoom: 14, animate: false });
    }
  }

  buscar.addEventListener('input', mostrarArboles);
  observarRiegos(mostrarArboles);
  mostrarArboles();
}

function prepararCaptura() {
  const formulario = elemento('form-arbol');
  const selector = elemento('especie');
  const latitud = elemento('latitud');
  const longitud = elemento('longitud');
  const ubicacion = elemento('ubicacion');
  const mapa = iniciarMapa();
  const especies = obtenerEspecies();

  especies.forEach(especie => selector.add(new Option(especie.nombre, especie.id)));
  if (!especies.length) mostrarMensaje('El catálogo aún no tiene especies disponibles.', 'warning');

  selector.addEventListener('change', () => {
    const especie = especies.find(item => item.id === selector.value);
    elemento('intervalo').textContent = especie ? `Intervalo de prueba: ${especie.dias} días.` : '';
  });

  let pin;
  function marcarCoordenadas(centrar = false) {
    if (!mapa) return;
    if (!latitud.checkValidity() || !longitud.checkValidity()) {
      pin?.remove();
      pin = null;
      return;
    }
    const punto = [latitud.valueAsNumber, longitud.valueAsNumber];
    if (pin) pin.setLatLng(punto);
    else pin = L.marker(punto, { title: 'Ubicación del árbol', alt: 'Ubicación del árbol' }).addTo(mapa);
    if (centrar) mapa.setView(punto, 16);
  }

  function fijarCoordenadas(lat, lng, centrar) {
    latitud.value = lat.toFixed(6);
    longitud.value = lng.toFixed(6);
    marcarCoordenadas(centrar);
  }

  mapa?.on('click', evento => fijarCoordenadas(evento.latlng.lat, evento.latlng.lng, false));
  latitud.addEventListener('change', () => marcarCoordenadas(true));
  longitud.addEventListener('change', () => marcarCoordenadas(true));
  ubicacion.addEventListener('input', () => ubicacion.setCustomValidity(''));

  const gps = elemento('usar-gps');
  const mensajeGps = elemento('mensaje-gps');
  gps.addEventListener('click', () => {
    if (!navigator.geolocation) {
      mensajeGps.textContent = 'El GPS no está disponible. Usa el mapa o escribe las coordenadas.';
      return;
    }
    gps.disabled = true;
    mensajeGps.textContent = 'Buscando tu ubicación…';
    navigator.geolocation.getCurrentPosition(
      posicion => {
        fijarCoordenadas(posicion.coords.latitude, posicion.coords.longitude, true);
        mensajeGps.textContent = 'Ubicación obtenida. Puedes ajustar el punto en el mapa.';
        gps.disabled = false;
      },
      () => {
        mensajeGps.textContent = 'No se pudo obtener la ubicación. Revisa el permiso o selecciona un punto en el mapa.';
        gps.disabled = false;
      },
      { timeout: 9000, maximumAge: 60000 }
    );
  });

  formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    ubicacion.setCustomValidity(ubicacion.value.trim().length >= 3 ? '' : 'Escribe una referencia de al menos 3 caracteres.');
    if (!validarFormulario(formulario)) return;
    const especie = obtenerEspecies().find(item => item.id === selector.value);
    if (!especie) {
      mostrarMensaje('La especie ya no está disponible. Recarga la página para ver el catálogo vigente.', 'warning');
      return;
    }
    const registros = obtenerRegistros();
    const id = Math.max(104, ...registros.arboles.map(arbol => arbol.id)) + 1;
    const enEstres = elemento('condicion').value === 'estres';
    registros.arboles.push({
      id,
      propietario: sesion.correo,
      especie: especie.id,
      ubicacion: ubicacion.value.trim(),
      latitud: latitud.valueAsNumber,
      longitud: longitud.valueAsNumber,
      ultimoRiego: Date.now() - (enEstres ? especie.dias * diaEnMilisegundos : 0)
    });
    try {
      guardarDatos(claves.registros, registros);
      irConMensaje('dashboard.html', 'Árbol registrado. Ya aparece en el mapa.');
    } catch {
      mostrarMensaje('No se pudo guardar el árbol. Verifica el espacio de almacenamiento del navegador.', 'danger');
    }
  });
}

function prepararAlertas() {
  const buscar = elemento('buscar');
  const filtro = elemento('filtro');
  const tabla = elemento('lista-alertas');
  const modal = bootstrap.Modal.getOrCreateInstance(elemento('modal-foto'));

  function abrirEvidencia(riego) {
    const imagen = elemento('foto-historial');
    if (riego.foto) imagen.src = riego.foto;
    else imagen.removeAttribute('src');
    imagen.classList.toggle('d-none', !riego.foto);
    elemento('nota-historial').textContent = riego.nota || 'Riego validado.';
    modal.show();
  }

  function mostrarAlertas() {
    const registros = obtenerRegistros();
    const filas = [];
    obtenerMisArboles(registros).filter(arbol => coincide(arbol, buscar.value)).forEach(arbol => {
      if (faltaRiego(arbol)) {
        filas.push({
          arbol,
          fecha: arbol.alertaRiego || fechaSiguienteRiego(arbol),
          estado: 'pendiente',
          alertaRiego: arbol.alertaRiego
        });
      }
      registros.riegos.filter(riego => riego.arbol === arbol.id && riego.propietario === sesion.correo)
        .forEach(riego => filas.push({ arbol, fecha: riego.fecha, estado: 'validado', riego, alertaRiego: riego.alertaRiego }));
    });
    const visibles = filas.filter(fila => filtro.value === 'todos' || fila.estado === filtro.value)
      .sort((a, b) => a.estado.localeCompare(b.estado) || b.fecha - a.fecha);
    tabla.replaceChildren();
    visibles.forEach(fila => {
      const pendiente = fila.estado === 'pendiente';
      const renglon = crearElemento('tr');
      const nombre = crearElemento('th', nombreArbol(fila.arbol));
      nombre.setAttribute('scope', 'row');
      const estado = crearElemento('td');
      estado.append(crearElemento('span', pendiente ? 'Pendiente' : 'Validado', pendiente ? 'estado estado-pendiente' : 'estado'));
      if (fila.alertaRiego) estado.append(crearElemento('small', 'Alerta de administración', 'd-block bajada mt-1'));
      const accion = crearElemento('td');
      accion.append(pendiente
        ? crearEnlace('Subir evidencia', `evidencia.html?id=${fila.arbol.id}`, 'btn btn-primary btn-sm')
        : crearBoton('Ver evidencia', 'btn btn-outline-primary btn-sm', () => abrirEvidencia(fila.riego)));
      renglon.append(nombre, crearElemento('td', formatoFecha.format(fila.fecha)), estado, accion);
      tabla.append(renglon);
    });
    elemento('sin-alertas').classList.toggle('d-none', visibles.length > 0);
  }

  buscar.addEventListener('input', mostrarAlertas);
  filtro.addEventListener('change', mostrarAlertas);
  observarRiegos(mostrarAlertas);
  mostrarAlertas();
}

// Cada foto se reduce antes de guardarla para evitar llenar localStorage rápidamente.
async function reducirFoto(archivo) {
  const imagen = await createImageBitmap(archivo);
  try {
    const escala = Math.min(1, 960 / Math.max(imagen.width, imagen.height));
    const lienzo = document.createElement('canvas');
    lienzo.width = Math.max(1, Math.round(imagen.width * escala));
    lienzo.height = Math.max(1, Math.round(imagen.height * escala));
    const contexto = lienzo.getContext('2d');
    contexto.fillStyle = '#fff';
    contexto.fillRect(0, 0, lienzo.width, lienzo.height);
    contexto.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
    return lienzo.toDataURL('image/jpeg', .72);
  } finally {
    imagen.close();
  }
}

function prepararEvidencia() {
  const id = Number(new URLSearchParams(location.search).get('id'));
  const arbol = obtenerMisArboles().find(item => item.id === id);
  if (!arbol || !faltaRiego(arbol)) {
    mostrarMensaje('Elige un riego pendiente desde la lista de alertas.', 'warning');
    return;
  }
  elemento('arbol-evidencia').textContent = `${nombreArbol(arbol)} · ${arbol.ubicacion}`;
  const formulario = elemento('form-evidencia');
  const archivo = elemento('archivo');
  const vistaFoto = elemento('vista-foto');
  const enviar = formulario.querySelector('button[type="submit"]');
  let urlVista;
  formulario.hidden = false;

  archivo.addEventListener('change', () => {
    const foto = archivo.files[0];
    if (urlVista) URL.revokeObjectURL(urlVista);
    vistaFoto.hidden = true;
    vistaFoto.removeAttribute('src');
    const valida = foto && ['image/jpeg', 'image/png', 'image/webp'].includes(foto.type) && foto.size <= 8 * 1024 * 1024;
    archivo.setCustomValidity(foto && !valida ? 'Selecciona una imagen válida de hasta 8 MB.' : '');
    if (valida) {
      urlVista = URL.createObjectURL(foto);
      vistaFoto.src = urlVista;
      vistaFoto.hidden = false;
    } else if (foto) {
      validarFormulario(formulario);
    }
  });

  formulario.addEventListener('submit', async evento => {
    evento.preventDefault();
    if (!validarFormulario(formulario)) return;
    enviar.disabled = true;
    archivo.disabled = true;
    try {
      const foto = await reducirFoto(archivo.files[0]);
      const registros = obtenerRegistros();
      const registro = registros.arboles.find(item => item.id === id && item.propietario === sesion.correo);
      if (!registro || registro.ultimoRiego !== arbol.ultimoRiego || !faltaRiego(registro)) {
        irConMensaje('alertas.html', 'El riego ya está al día.', 'warning');
        return;
      }
      const fecha = Date.now();
      const riego = { arbol: id, propietario: sesion.correo, foto, fecha, nota: elemento('nota').value.trim() };
      if (registro.alertaRiego) riego.alertaRiego = registro.alertaRiego;
      registro.ultimoRiego = fecha;
      delete registro.alertaRiego;
      registros.riegos.push(riego);
      guardarDatos(claves.registros, registros);
      irConMensaje('alertas.html', 'Evidencia guardada. El riego quedó validado.');
    } catch (error) {
      const mensaje = error.name === 'QuotaExceededError'
        ? 'El navegador se quedó sin espacio para guardar la evidencia.'
        : 'No se pudo leer o guardar la imagen. Prueba con otra fotografía.';
      mostrarMensaje(mensaje, 'danger');
    } finally {
      enviar.disabled = false;
      archivo.disabled = false;
    }
  });
}

function prepararCatalogo() {
  const formulario = elemento('form-especie');
  const nombre = elemento('nombre-especie');
  const dias = elemento('dias-especie');
  const cancelar = elemento('cancelar-edicion');
  const tabla = elemento('lista-especies');
  const modal = bootstrap.Modal.getOrCreateInstance(elemento('modal-especie'));
  let editando = null;
  let porEliminar = null;

  function limpiarFormulario() {
    editando = null;
    formulario.reset();
    nombre.setCustomValidity('');
    formulario.classList.remove('was-validated');
    elemento('titulo-especie').textContent = 'Agregar especie';
    cancelar.classList.add('d-none');
  }

  function mostrarCatalogo() {
    tabla.replaceChildren();
    const especies = obtenerEspecies();
    if (!especies.length) {
      const renglon = crearElemento('tr');
      const celda = crearElemento('td', 'El catálogo está vacío.');
      celda.colSpan = 3;
      renglon.append(celda);
      tabla.append(renglon);
    }
    especies.forEach(especie => {
      const renglon = crearElemento('tr');
      const encabezado = crearElemento('th', especie.nombre);
      encabezado.setAttribute('scope', 'row');
      const acciones = crearElemento('div', '', 'acciones');
      acciones.append(
        crearBoton('Editar', 'btn btn-outline-primary btn-sm', () => {
          limpiarFormulario();
          editando = especie.id;
          nombre.value = especie.nombre;
          dias.value = especie.dias;
          elemento('titulo-especie').textContent = 'Editar especie';
          cancelar.classList.remove('d-none');
          nombre.focus();
        }),
        crearBoton('Eliminar', 'btn btn-outline-danger btn-sm', () => {
          porEliminar = especie.id;
          elemento('texto-eliminar').textContent = `¿Quieres quitar ${especie.nombre} del catálogo?`;
          modal.show();
        })
      );
      const celda = crearElemento('td');
      celda.append(acciones);
      renglon.append(encabezado, crearElemento('td', especie.dias), celda);
      tabla.append(renglon);
    });
  }

  function guardarCatalogo(especies, texto) {
    try {
      guardarDatos(claves.especies, especies);
    } catch {
      mostrarMensaje('No se pudo guardar el catálogo en este navegador.', 'danger');
      return;
    }
    limpiarFormulario();
    mostrarCatalogo();
    mostrarMensaje(texto);
  }

  elemento('confirmar-eliminar').addEventListener('click', () => {
    if (obtenerRegistros().arboles.some(arbol => arbol.especie === porEliminar)) {
      mostrarMensaje('Esta especie tiene árboles asociados. Puedes editarla y conservar su historial.', 'warning');
      return;
    }
    guardarCatalogo(obtenerEspecies().filter(especie => especie.id !== porEliminar), 'Especie eliminada.');
  });
  cancelar.addEventListener('click', limpiarFormulario);
  nombre.addEventListener('input', () => nombre.setCustomValidity(''));

  formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    nombre.setCustomValidity(nombre.value.trim().length >= 2 ? '' : 'Escribe un nombre válido.');
    if (!validarFormulario(formulario)) return;
    const especies = obtenerEspecies();
    const etiqueta = nombre.value.trim();
    if (especies.some(especie => especie.id !== editando && especie.nombre.toLowerCase() === etiqueta.toLowerCase())) {
      mostrarMensaje('Ya existe una especie con ese nombre.', 'warning');
      return;
    }
    const registro = especies.find(especie => especie.id === editando);
    if (registro) {
      registro.nombre = etiqueta;
      registro.dias = dias.valueAsNumber;
    } else {
      especies.push({ id: crypto.randomUUID(), nombre: etiqueta, dias: dias.valueAsNumber });
    }
    guardarCatalogo(especies, registro ? 'Especie actualizada.' : 'Especie agregada.');
  });
  mostrarCatalogo();
}

if (accesoPermitido) {
  const prepararVista = {
    dashboard: prepararDashboard,
    'registrar-arbol': prepararCaptura,
    alertas: prepararAlertas,
    evidencia: prepararEvidencia,
    admin: prepararCatalogo,
    perfil: () => {
      elemento('nombre-perfil').textContent = sesion.nombre;
      elemento('correo-perfil').textContent = sesion.correo;
    }
  };
  prepararVista[vista]?.();
}
