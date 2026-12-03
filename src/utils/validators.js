// Reglas de validación de los datos recibidos en el body.
// Devuelve un arreglo de errores; vacío = válidos.
// Acepta tanto formato camelCase (React Native) como snake_case (base de datos).
const {
  textoRequerido,
  textoOpcional,
  fecha,
  correoValido,
  passwordValida,
  telefonoValido,
  tipoTelefonoValido,
  urlValida,
  enteroPositivo
} = require('./sanitizers');
const { crearError } = require('./helpers');

function esTextoNoVacio(valor) {
  return typeof valor === 'string' && valor.trim().length > 0;
}

// Obtiene un valor buscando primero en camelCase, luego en snake_case
function obtenerCampo(datos, camelCase, snakeCase) {
  if (datos[camelCase] !== undefined) return datos[camelCase];
  if (datos[snakeCase] !== undefined) return datos[snakeCase];
  return undefined;
}

function validarUsuario(datos) {
  const errores = [];
  try {
    const primerNombre = obtenerCampo(datos, 'primerNombre', 'primer_nombre');
    if (primerNombre !== undefined) textoRequerido(primerNombre, 'primerNombre');
  } catch (e) { errores.push({ campo: 'primerNombre', mensaje: e.message }); }
  try {
    const primerApellido = obtenerCampo(datos, 'primerApellido', 'primer_apellido');
    if (primerApellido !== undefined) textoRequerido(primerApellido, 'primerApellido');
  } catch (e) { errores.push({ campo: 'primerApellido', mensaje: e.message }); }
  try {
    const fechaNacimiento = obtenerCampo(datos, 'fechaNacimiento', 'fecha_nacimiento');
    if (fechaNacimiento !== undefined) fecha(fechaNacimiento, 'fechaNacimiento');
  } catch (e) { errores.push({ campo: 'fechaNacimiento', mensaje: e.message }); }
  try {
    const ciudadDomicilio = obtenerCampo(datos, 'ciudadDomicilio', 'ciudad_domicilio');
    if (ciudadDomicilio !== undefined) textoRequerido(ciudadDomicilio, 'ciudadDomicilio');
  } catch (e) { errores.push({ campo: 'ciudadDomicilio', mensaje: e.message }); }
  return errores;
}

function validarTelefono(datos) {
  const errores = [];
  try {
    const numeroTelefono = obtenerCampo(datos, 'numeroTelefono', 'numero_telefono');
    if (numeroTelefono !== undefined) {
      textoRequerido(numeroTelefono, 'numeroTelefono');
      telefonoValido(numeroTelefono, 'numeroTelefono');
    }
  } catch (e) { errores.push({ campo: 'numeroTelefono', mensaje: e.message }); }
  try {
    const tipoTelefono = obtenerCampo(datos, 'tipoTelefono', 'tipo_telefono');
    if (tipoTelefono !== undefined) {
      textoRequerido(tipoTelefono, 'tipoTelefono');
      tipoTelefonoValido(tipoTelefono, 'tipoTelefono');
    }
  } catch (e) { errores.push({ campo: 'tipoTelefono', mensaje: e.message }); }
  try {
    const usuarioId = obtenerCampo(datos, 'usuarioId', 'usuario_id');
    if (usuarioId !== undefined) enteroPositivo(usuarioId, 'usuarioId');
  } catch (e) { errores.push({ campo: 'usuarioId', mensaje: e.message }); }
  return errores;
}

function validarRedSocial(datos) {
  const errores = [];
  try {
    const nombre = obtenerCampo(datos, 'nombre', 'nombre');
    if (nombre !== undefined) {
      textoRequerido(nombre, 'nombre');
    }
  } catch (e) { errores.push({ campo: 'nombre', mensaje: e.message }); }
  try {
    const url = obtenerCampo(datos, 'url', 'url');
    if (url !== undefined) {
      textoRequerido(url, 'url');
      urlValida(url, 'url');
    }
  } catch (e) { errores.push({ campo: 'url', mensaje: e.message }); }
  return errores;
}

function validarPerfilSocial(datos) {
  const errores = [];
  try {
    const redSocialId = obtenerCampo(datos, 'redSocialId', 'red_social_id');
    if (redSocialId !== undefined) enteroPositivo(redSocialId, 'redSocialId');
  } catch (e) { errores.push({ campo: 'redSocialId', mensaje: e.message }); }
  try {
    const usuarioId = obtenerCampo(datos, 'usuarioId', 'usuario_id');
    if (usuarioId !== undefined) enteroPositivo(usuarioId, 'usuarioId');
  } catch (e) { errores.push({ campo: 'usuarioId', mensaje: e.message }); }
  try {
    const urlPerfil = obtenerCampo(datos, 'urlPerfil', 'url_perfil');
    if (urlPerfil !== undefined && urlPerfil !== null && urlPerfil !== '') {
      urlValida(urlPerfil, 'urlPerfil');
    }
  } catch (e) { errores.push({ campo: 'urlPerfil', mensaje: e.message }); }
  return errores;
}

module.exports = { validarUsuario, validarTelefono, validarRedSocial, validarPerfilSocial };
