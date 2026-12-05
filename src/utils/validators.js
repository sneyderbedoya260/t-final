// Reglas de validación de los datos recibidos en el body de cada petición.
// Cada función recibe el objeto "datos" y devuelve un arreglo de mensajes
// de error. Si el arreglo está vacío, los datos son válidos.

const TIPOS_TELEFONO = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_REGEX = /^https?:\/\/.+/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
const TELEFONO_REGEX = /^\+?\d{7,15}$/;

// Normaliza un correo: quita espacios y pasa a minúsculas.
function normalizarCorreo(correo) {
  if (typeof correo !== 'string') return '';
  return correo.trim().toLowerCase();
}

function esEnteroPositivo(valor) {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero > 0;
}

// Valida los datos para crear una cuenta por correo.
function validarRegistro(datos) {
  const errores = [];

  if (typeof datos.correo !== 'string' || !EMAIL_REGEX.test(datos.correo.trim())) {
    errores.push({ campo: 'correo', mensaje: 'El correo debe tener un formato válido' });
  } else {
    datos.correo = normalizarCorreo(datos.correo);
  }

  if (typeof datos.password !== 'string' || !PASSWORD_REGEX.test(datos.password)) {
    errores.push({
      campo: 'password',
      mensaje: 'La contraseña debe tener mínimo 8 caracteres, con mayúscula, minúscula y número'
    });
  }

  if (typeof datos.nombre !== 'string' || datos.nombre.trim().length === 0) {
    errores.push({ campo: 'nombre', mensaje: 'El nombre es obligatorio' });
  } else {
    datos.nombre = datos.nombre.trim();
  }

  return errores;
}

// Valida los datos para iniciar sesión por correo.
function validarLogin(datos) {
  const errores = [];

  if (typeof datos.correo !== 'string' || !EMAIL_REGEX.test(datos.correo.trim())) {
    errores.push({ campo: 'correo', mensaje: 'El correo debe tener un formato válido' });
  } else {
    datos.correo = normalizarCorreo(datos.correo);
  }

  if (typeof datos.password !== 'string' || datos.password.length === 0) {
    errores.push({ campo: 'password', mensaje: 'La contraseña es obligatoria' });
  }

  return errores;
}

// Valida código de verificación (POST /api/auth/verificar).
function validarCodigoVerificacion(datos) {
  const errores = [];

  if (typeof datos.correo !== 'string' || !EMAIL_REGEX.test(datos.correo.trim())) {
    errores.push({ campo: 'correo', mensaje: 'El correo debe tener un formato válido' });
  } else {
    datos.correo = normalizarCorreo(datos.correo);
  }

  if (typeof datos.codigo !== 'string' || datos.codigo.trim().length === 0) {
    errores.push({ campo: 'codigo', mensaje: 'El código es obligatorio' });
  } else {
    datos.codigo = datos.codigo.trim();
  }

  return errores;
}

// Valida el correo para solicitar un nuevo código; no requiere el código anterior.
function validarReenvioVerificacion(datos) {
  const errores = [];

  if (typeof datos.correo !== 'string' || !EMAIL_REGEX.test(datos.correo.trim())) {
    errores.push({ campo: 'correo', mensaje: 'El correo debe tener un formato válido' });
  } else {
    datos.correo = normalizarCorreo(datos.correo);
  }

  return errores;
}

// Valida el intercambio del código OAuth por el JWT.
function validarOauthToken(datos) {
  const errores = [];

  if (typeof datos.codigo !== 'string' || datos.codigo.trim().length === 0) {
    errores.push({ campo: 'codigo', mensaje: 'El código es obligatorio' });
  } else {
    datos.codigo = datos.codigo.trim();
  }

  return errores;
}

// Valida una URL web (debe empezar por http:// o https://).
function validarUrl(valor, campo) {
  const errores = [];
  if (typeof valor !== 'string' || !URL_REGEX.test(valor)) {
    errores.push({ campo, mensaje: 'La dirección web debe empezar por http:// o https://' });
  }
  return errores;
}

module.exports = {
  validarRegistro,
  validarLogin,
  validarCodigoVerificacion,
  validarReenvioVerificacion,
  validarOauthToken,
  validarUrl,
  normalizarCorreo,
  esEnteroPositivo,
  TIPOS_TELEFONO
};
