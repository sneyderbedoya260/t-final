const { test } = require('node:test');
const assert = require('node:assert');
const { crearConfiguracionSsl } = require('../src/utils/databaseSsl');

test('enables TLS verification with the configured CA certificate', () => {
  const certificate = '  -----BEGIN CERTIFICATE-----\nca-data\n-----END CERTIFICATE-----  ';
  assert.deepStrictEqual(crearConfiguracionSsl(undefined, certificate), {
    ca: '-----BEGIN CERTIFICATE-----\nca-data\n-----END CERTIFICATE-----',
    rejectUnauthorized: true
  });
});

test('keeps TLS enabled when no custom CA is configured', () => {
  assert.strictEqual(crearConfiguracionSsl(undefined, ''), true);
});

test('allows an explicit non-SSL setting', () => {
  assert.strictEqual(crearConfiguracionSsl('false', 'certificate'), false);
});
