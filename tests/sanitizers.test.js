// Pruebas unitarias de sanitizadores de datos (no requieren base de datos).
const { test } = require('node:test');
const assert = require('node:assert');
const {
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
  urlValida
} = require('../src/utils/sanitizers');
const { crearError } = require('../src/utils/helpers');

test('textoRequerido acepta texto válido', () => {
  assert.strictEqual(textoRequerido('  Juan Pérez  ', 'nombre'), 'Juan Pérez');
});

test('textoRequerido rechaza vacío', () => {
  assert.throws(() => textoRequerido('   ', 'nombre'), /obligatorio/);
});

test('textoOpcional devuelve null si está vacío', () => {
  assert.strictEqual(textoOpcional(null, 'apellido'), null);
  assert.strictEqual(textoOpcional(undefined, 'apellido'), null);
  assert.strictEqual(textoOpcional('   ', 'apellido'), null);
});

test('textoOpcional acepta texto con valor', () => {
  assert.strictEqual(textoOpcional('  López  ', 'apellido'), 'López');
});

test('enteroPositivo acepta ID válido', () => {
  assert.strictEqual(enteroPositivo('123', 'id'), 123);
  assert.strictEqual(enteroPositivo(456, 'id'), 456);
});

test('enteroPositivo rechaza cero o negativo', () => {
  assert.throws(() => enteroPositivo(0, 'id'), /entero positivo/);
  assert.throws(() => enteroPositivo(-5, 'id'), /entero positivo/);
});

test('indicador acepta 0 y 1', () => {
  assert.strictEqual(indicador(1, 'estado'), 1);
  assert.strictEqual(indicador(0, 'estado'), 0);
  assert.strictEqual(indicador(true, 'activo'), 1);
  assert.strictEqual(indicador(false, 'activo'), 0);
});

test('indicador rechaza otros valores', () => {
  assert.throws(() => indicador(2, 'estado'), /0 o 1/);
});

test('fecha acepta fecha válida', () => {
  const f = fecha('1990-05-10', 'fechaNacimiento');
  assert.strictEqual(f, '1990-05-10');
});

test('fecha acepta fecha futura (la validación de futuro está en el modelo Usuario)', () => {
  // La función fecha solo valida formato; el modelo Usuario rechaza fechas futuras
  const f = fecha('2099-12-31', 'fechaNacimiento');
  assert.strictEqual(f, '2099-12-31');
});

test('correoValido normaliza a minúsculas', () => {
  assert.strictEqual(correoValido('  JUAN@Example.COM  ', 'correo'), 'juan@example.com');
});

test('correoValido rechaza correo inválido', () => {
  assert.throws(() => correoValido('no-es-un-correo', 'correo'), /correo válido/);
});

test('passwordValida acepta contraseña válida', () => {
  assert.strictEqual(passwordValida('Clave123', 'password'), 'Clave123');
});

test('passwordValida rechaza contraseña débil', () => {
  assert.throws(() => passwordValida('123', 'password'), /mínimo 8 caracteres/);
  assert.throws(() => passwordValida('solminusculas123', 'password'), /mayúscula/);
  assert.throws(() => passwordValida('SOLAMENTEMAYUS123', 'password'), /minúscula/);
  assert.throws(() => passwordValida('SoloLetras', 'password'), /número/);
});

test('telefonoValido acepta teléfonos válidos', () => {
  assert.strictEqual(telefonoValido('3001234567', 'numeroTelefono'), '3001234567');
  assert.strictEqual(telefonoValido('+573001234567', 'numeroTelefono'), '+573001234567');
});

test('telefonoValido rechaza teléfonos inválidos', () => {
  assert.throws(() => telefonoValido('123', 'numeroTelefono'), /7 y 15 dígitos/);
});

test('tipoTelefonoValido acepta tipos válidos', () => {
  assert.strictEqual(tipoTelefonoValido('Celular', 'tipoTelefono'), 'Celular');
  assert.strictEqual(tipoTelefonoValido('Fijo', 'tipoTelefono'), 'Fijo');
  assert.strictEqual(tipoTelefonoValido('Trabajo', 'tipoTelefono'), 'Trabajo');
  assert.strictEqual(tipoTelefonoValido('Otro', 'tipoTelefono'), 'Otro');
});

test('tipoTelefonoValido rechaza tipos inválidos', () => {
  assert.throws(() => tipoTelefonoValido('WhatsApp', 'tipoTelefono'), /uno de:/);
});

test('urlValida acepta URLs válidas', () => {
  assert.strictEqual(urlValida('https://facebook.com', 'url'), 'https://facebook.com');
  assert.strictEqual(urlValida('http://example.com', 'url'), 'http://example.com');
});

test('urlValida rechaza URLs inválidas', () => {
  assert.throws(() => urlValida('facebook.com', 'url'), /http:\/\/ o https:\/\//);
});

test('exigir rechaza null o undefined', () => {
  assert.throws(() => exigir(null, 'campo'), /obligatorio/);
  assert.throws(() => exigir(undefined, 'campo'), /obligatorio/);
  assert.strictEqual(exigir('valor', 'campo'), 'valor');
});
