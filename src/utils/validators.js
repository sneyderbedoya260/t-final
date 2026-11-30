// Reglas de validación de los datos recibidos en el body.
// Devuelve un arreglo de errores; vacío = válidos.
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

function validarUsuario(datos) {
  const errores = [];
  try {
    if (datos.primerNombre !== undefined) textoRequerido(datos.primerNombre, 'primerNombre');
  } catch (e) { errores.push({ campo: 'primerNombre', mensaje: e.message }); }
  try {
    if (datos.primerApellido !== undefined) textoRequerido(datos.primerApellido, 'primerApellido');
  } catch (e) { errores.push({ campo: 'primerApellido', mensaje: e.message }); }
  try {
    if (datos.fechaNacimiento !== undefined) fecha(datos.fechaNacimiento, 'fechaNacimiento');
  } catch (e) { errores.push({ campo: 'fechaNacimiento', mensaje: e.message }); }
  try {
    if (datos.ciudadDomicilio !== undefined) textoRequerido(datos.ciudadDomicilio, 'ciudadDomicilio');
  } catch (e) { errores.push({ campo: 'ciudadDomicilio', mensaje: e.message }); }
  return errores;
}

function validarTelefono(datos) {
  const errores = [];
  try {
    if (datos.numeroTelefono !== undefined) {
      textoRequerido(datos.numeroTelefono, 'numeroTelefono');
      telefonoValido(datos.numeroTelefono, 'numeroTelefono');
    }
  } catch (e) { errores.push({ campo: 'numeroTelefono', mensaje: e.message }); }
  try {
    if (datos.tipoTelefono !== undefined) {
      textoRequerido(datos.tipoTelefono, 'tipoTelefono');
      tipoTelefonoValido(datos.tipoTelefono, 'tipoTelefono');
    }
  } catch (e) { errores.push({ campo: 'tipoTelefono', mensaje: e.message }); }
  try {
    if (datos.usuarioId !== undefined) enteroPositivo(datos.usuarioId, 'usuarioId');
  } catch (e) { errores.push({ campo: 'usuarioId', mensaje: e.message }); }
  return errores;
}

function validarRedSocial(datos) {
  const errores = [];
  try {
    if (datos.nombre !== undefined) {
      textoRequerido(datos.nombre, 'nombre');
    }
  } catch (e) { errores.push({ campo: 'nombre', mensaje: e.message }); }
  try {
    if (datos.url !== undefined) {
      textoRequerido(datos.url, 'url');
      urlValida(datos.url, 'url');
    }
  } catch (e) { errores.push({ campo: 'url', mensaje: e.message }); }
  return errores;
}

function validarPerfilSocial(datos) {
  const errores = [];
  try {
    if (datos.redSocialId !== undefined) enteroPositivo(datos.redSocialId, 'redSocialId');
  } catch (e) { errores.push({ campo: 'redSocialId', mensaje: e.message }); }
  try {
    if (datos.usuarioId !== undefined) enteroPositivo(datos.usuarioId, 'usuarioId');
  } catch (e) { errores.push({ campo: 'usuarioId', mensaje: e.message }); }
  try {
    if (datos.urlPerfil !== undefined && datos.urlPerfil !== null && datos.urlPerfil !== '') {
      urlValida(datos.urlPerfil, 'urlPerfil');
    }
  } catch (e) { errores.push({ campo: 'urlPerfil', mensaje: e.message }); }
  return errores;
}

module.exports = { validarUsuario, validarTelefono, validarRedSocial, validarPerfilSocial };
