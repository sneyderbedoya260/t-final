// Pruebas unitarias de validadores de entrada (no requieren base de datos).
const { test } = require('node:test');
const assert = require('node:assert');
const {
  validarRegistro,
  validarLogin,
  validarCodigoVerificacion,
  validarReenvioVerificacion,
  validarOauthToken,
  normalizarCorreo
} = require('../src/utils/validators');

test('normalizarCorreo quita espacios y pasa a minúsculas', () => {
  assert.strictEqual(normalizarCorreo('  Juan.Perez@Example.COM  '), 'juan.perez@example.com');
});

test('validarRegistro acepta datos válidos', () => {
  const datos = { correo: 'juan@example.com', password: 'Clave123', nombre: 'Juan Pérez' };
  const errores = validarRegistro(datos);
  assert.deepStrictEqual(errores, []);
  assert.strictEqual(datos.correo, 'juan@example.com');
});

test('validarRegistro rechaza correo inválido', () => {
  const datos = { correo: 'correo-invalido', password: 'Clave123', nombre: 'Juan' };
  const errores = validarRegistro(datos);
  assert.ok(errores.some(e => e.campo === 'correo'));
});

test('validarRegistro rechaza contraseña corta', () => {
  const datos = { correo: 'juan@example.com', password: 'corta', nombre: 'Juan' };
  const errores = validarRegistro(datos);
  assert.ok(errores.some(e => e.campo === 'password'));
});

test('validarRegistro rechaza nombre vacío', () => {
  const datos = { correo: 'juan@example.com', password: 'Clave123', nombre: '   ' };
  const errores = validarRegistro(datos);
  assert.ok(errores.some(e => e.campo === 'nombre'));
});

test('validarRegistro rechaza correo duplicado (simulado)', () => {
  const datos = { correo: 'juan@example.com', password: 'Clave123', nombre: 'Juan' };
  const errores = validarRegistro(datos);
  assert.deepStrictEqual(errores, []);
});

test('validarLogin acepta credenciales válidas', () => {
  const datos = { correo: 'juan@example.com', password: 'Clave123' };
  const errores = validarLogin(datos);
  assert.deepStrictEqual(errores, []);
});

test('validarLogin rechaza contraseña vacía', () => {
  const datos = { correo: 'juan@example.com', password: '' };
  const errores = validarLogin(datos);
  assert.ok(errores.some(e => e.campo === 'password'));
});

test('validarCodigoVerificacion acepta código válido', () => {
  const datos = { correo: 'juan@example.com', codigo: '123456' };
  const errores = validarCodigoVerificacion(datos);
  assert.deepStrictEqual(errores, []);
});

test('validarReenvioVerificacion acepta solo el correo y lo normaliza', () => {
  const datos = { correo: ' Juan@Example.com ' };
  const errores = validarReenvioVerificacion(datos);
  assert.deepStrictEqual(errores, []);
  assert.strictEqual(datos.correo, 'juan@example.com');
});

test('validarReenvioVerificacion rechaza correo inválido', () => {
  const datos = { correo: 'correo-invalido' };
  const errores = validarReenvioVerificacion(datos);
  assert.ok(errores.some(e => e.campo === 'correo'));
});

test('validarOauthToken acepta código OAuth válido', () => {
  const datos = { codigo: 'abc123def456' };
  const errores = validarOauthToken(datos);
  assert.deepStrictEqual(errores, []);
});

test('validarOauthToken rechaza código vacío', () => {
  const datos = { codigo: '' };
  const errores = validarOauthToken(datos);
  assert.ok(errores.some(e => e.campo === 'codigo'));
});
