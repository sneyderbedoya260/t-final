// Saneamiento y tipado estricto de los datos externos.
// Cada función devuelve un valor limpio o lanza un error 400.
const { crearError } = require('./helpers');

const MAX_VARCHAR = 100; // longitud de las columnas VARCHAR(100) del esquema
const MAX_URL = 500;
const MAX_INT = 2147483647;

const TIPOS_TELEFONO = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
const TELEFONO_REGEX = /^\+?\d{7,15}$/;
const URL_REGEX = /^https?:\/\/.+/;

function limitarLongitud(texto, campo, max) {
  if (texto.length > max) {
    throw crearError(`El campo ${campo} no puede superar ${max} caracteres`, 400);
  }
  return texto;
}

function textoRequerido(valor, campo, max = MAX_VARCHAR) {
  if (typeof valor !== 'string' || valor.trim() === '') {
    throw crearError(`El campo ${campo} es obligatorio y debe ser texto`, 400);
  }
  return limitarLongitud(valor.trim(), campo, max);
}

function textoOpcional(valor, campo, max = MAX_VARCHAR) {
  if (valor === undefined || valor === null) return null;
  if (typeof valor !== 'string') {
    throw crearError(`El campo ${campo} debe ser texto`, 400);
  }
  const limpio = valor.trim();
  return limpio === '' ? null : limitarLongitud(limpio, campo, max);
}

function enteroPositivo(valor, campo) {
  const numero = typeof valor === 'string' && /^\d+$/.test(valor.trim()) ? Number(valor.trim()) : valor;
  if (!Number.isSafeInteger(numero) || numero < 1 || numero > MAX_INT) {
    throw crearError(`El campo ${campo} debe ser un entero positivo`, 400);
  }
  return numero;
}

function indicador(valor, campo) {
  if (valor === 1 || valor === true) return 1;
  if (valor === 0 || valor === false) return 0;
  throw crearError(`El campo ${campo} debe ser 0 o 1`, 400);
}

function fecha(valor, campo) {
  const error = () => crearError(`El campo ${campo} es obligatorio y debe ser una fecha válida`, 400);
  if (valor instanceof Date) {
    if (Number.isNaN(valor.getTime())) throw error();
    return new Date(valor.getTime());
  }
  if (typeof valor !== 'string' || Number.isNaN(Date.parse(valor))) throw error();
  const texto = valor.trim();
  const partes = /^(\d{4})-(\d{2})-(\d{2})/.exec(texto);
  if (partes) {
    const [, anio, mes, dia] = partes.map(Number);
    const comprobacion = new Date(Date.UTC(anio, mes - 1, dia));
    if (comprobacion.getUTCMonth() !== mes - 1 || comprobacion.getUTCDate() !== dia) throw error();
  }
  return texto;
}

function exigir(valor, campo) {
  if (valor === null || valor === undefined) {
    throw crearError(`El campo ${campo} es obligatorio`, 400);
  }
  return valor;
}

function correoValido(valor, campo) {
  if (typeof valor !== 'string' || !EMAIL_REGEX.test(valor.trim())) {
    throw crearError(`El campo ${campo} debe tener un formato de correo válido`, 400);
  }
  return valor.trim().toLowerCase();
}

function passwordValida(valor, campo) {
  if (typeof valor !== 'string' || !PASSWORD_REGEX.test(valor)) {
    throw crearError(
      `El campo ${campo} debe tener mínimo 8 caracteres, con mayúscula, minúscula y número`,
      400
    );
  }
  return valor;
}

function telefonoValido(valor, campo) {
  if (typeof valor !== 'string' || !TELEFONO_REGEX.test(valor.trim())) {
    throw crearError(
      `El campo ${campo} debe tener entre 7 y 15 dígitos (admite + inicial)`,
      400
    );
  }
  return valor.trim();
}

function tipoTelefonoValido(valor, campo) {
  if (!TIPOS_TELEFONO.includes(valor)) {
    throw crearError(`El campo ${campo} debe ser uno de: ${TIPOS_TELEFONO.join(', ')}`, 400);
  }
  return valor;
}

function urlValida(valor, campo) {
  if (typeof valor !== 'string' || !URL_REGEX.test(valor.trim())) {
    throw crearError(`El campo ${campo} debe empezar por http:// o https://`, 400);
  }
  return valor.trim();
}

module.exports = {
  textoRequerido,
  textoOpcional,
  enteroPositivo,
  indicador,
  fecha,
  exigir,
  correoValido,
  passwordValida,
  telefonoValido,
  tipoTelefonoValido,
  urlValida,
  TIPOS_TELEFONO
};
