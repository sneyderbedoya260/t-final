const { test } = require('node:test');
const assert = require('node:assert');
const { normalizarUrlBase } = require('../src/utils/serverUrl');

test('adds HTTPS to a Render hostname without a protocol', () => {
  assert.strictEqual(
    normalizarUrlBase('srv-autenticacion-pk43.onrender.com'),
    'https://srv-autenticacion-pk43.onrender.com'
  );
});

test('preserves an existing protocol and removes a trailing slash', () => {
  assert.strictEqual(normalizarUrlBase('https://api.example.com/'), 'https://api.example.com');
});

test('uses HTTP for a local development host', () => {
  assert.strictEqual(normalizarUrlBase('localhost:3001'), 'http://localhost:3001');
});

test('returns an empty string when no host is configured', () => {
  assert.strictEqual(normalizarUrlBase(''), '');
});
