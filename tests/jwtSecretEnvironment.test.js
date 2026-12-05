const { test } = require('node:test');
const assert = require('node:assert/strict');

const keys = ['JWT_SECRET', 'DB_HOST', 'DB_USER', 'DB_PASSWORD'];
const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
process.env.JWT_SECRET = '  jwt-test-secret  ';
process.env.DB_HOST = 'localhost';
process.env.DB_USER = 'postgres';
process.env.DB_PASSWORD = 'test-password';

const environment = require('../src/config/environment');

for (const key of keys) {
  if (previous[key] === undefined) delete process.env[key];
  else process.env[key] = previous[key];
}

test('trims surrounding whitespace from JWT_SECRET', () => {
  assert.equal(environment.jwt.secret, 'jwt-test-secret');
});
