// Pruebas unitarias de hash y verificación de contraseñas (no requieren base de datos).
const { test } = require('node:test');
const assert = require('node:assert');
const { generarHash, verificarPassword } = require('../src/utils/password');

test('generarHash produce un hash distinto de la contraseña en texto plano', async () => {
  const hash = await generarHash('Contraseña123');
  assert.notStrictEqual(hash, 'Contraseña123');
  assert.ok(typeof hash === 'string' && hash.length > 0);
});

test('verificarPassword devuelve true con la contraseña correcta', async () => {
  const hash = await generarHash('Contraseña123');
  assert.strictEqual(await verificarPassword('Contraseña123', hash), true);
});

test('verificarPassword devuelve false con la contraseña incorrecta', async () => {
  const hash = await generarHash('Contraseña123');
  assert.strictEqual(await verificarPassword('OtraClave456', hash), false);
});
