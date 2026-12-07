'use strict';

// Identidades de práctica y catálogo inicial. Los intervalos son datos simulados.
const base = [
  { correo: 'demo@ecobajio.test', clave: 'EcoDemo123', nombre: 'Ciudadano Demo', rol: 'ciudadano', url: 'dashboard.html' },
  { correo: 'admin@ecobajio.test', clave: 'EcoAdmin123', nombre: 'Administrador Demo', rol: 'admin', url: 'admin.html' }
];

const especiesIniciales = [
  { id: 'mezquite', nombre: 'Mezquite nativo', dias: 7 },
  { id: 'palo-dulce', nombre: 'Palo dulce', dias: 10 },
  { id: 'colorin', nombre: 'Colorín', dias: 5 }
];

const centroLeon = [21.1221, -101.6826];
const diaEnMilisegundos = 86400000;
const claves = {
  usuarios: 'ecobajio.usuarios',
  bajas: 'ecobajio.bajas',
  especies: 'ecobajio.especies',
  registros: 'ecobajio.registros',
  sesion: 'ecobajio.sesionActiva',
  mensaje: 'ecobajio.mensaje'
};

// Igual que en el ejercicio de LocalStorage, se convierten los arreglos a JSON.
function leerDatos(clave, valorInicial) {
  return JSON.parse(localStorage.getItem(clave)) ?? valorInicial;
}

function guardarDatos(clave, datos) {
  localStorage.setItem(clave, JSON.stringify(datos));
}

function obtenerCiudadanos() {
  const bajas = leerDatos(claves.bajas, []);
  return [...base, ...leerDatos(claves.usuarios, [])]
    .filter(cuenta => cuenta.rol === 'ciudadano')
    .map(({ nombre, correo }) => ({ nombre, correo, baja: bajas.includes(correo) }));
}

function cuentaDadaDeBaja(correo) {
  return leerDatos(claves.bajas, []).includes(correo);
}

function obtenerEspecies() {
  return leerDatos(claves.especies, especiesIniciales);
}

// Se guarda el par de arreglos en una sola operación para actualizar árbol y riego juntos.
function obtenerRegistros() {
  const guardados = leerDatos(claves.registros, null);
  if (guardados) return guardados;

  const hoy = Date.now();
  const propietario = base[0].correo;
  const registros = {
    arboles: [
      { id: 104, propietario, especie: 'mezquite', ubicacion: 'Zona Centro', latitud: 21.1221, longitud: -101.6826, ultimoRiego: hoy - 9 * diaEnMilisegundos },
      { id: 88, propietario, especie: 'palo-dulce', ubicacion: 'La Martinica', latitud: 21.135, longitud: -101.67, ultimoRiego: hoy - 2 * diaEnMilisegundos }
    ],
    riegos: [
      { arbol: 88, propietario, fecha: hoy - 2 * diaEnMilisegundos, foto: '', nota: 'Riego validado de ejemplo.' }
    ]
  };
  guardarDatos(claves.registros, registros);
  return registros;
}

function obtenerMisArboles(registros = obtenerRegistros()) {
  return registros.arboles.filter(arbol => arbol.propietario === sesion.correo);
}

function nombreArbol(arbol) {
  const especie = obtenerEspecies().find(item => item.id === arbol.especie);
  return `${especie.nombre} #${arbol.id}`;
}

function fechaSiguienteRiego(arbol) {
  const especie = obtenerEspecies().find(item => item.id === arbol.especie);
  return arbol.ultimoRiego + especie.dias * diaEnMilisegundos;
}

function faltaRiego(arbol) {
  return Boolean(arbol.alertaRiego) || fechaSiguienteRiego(arbol) <= Date.now();
}
