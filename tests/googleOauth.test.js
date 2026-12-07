const { test } = require('node:test');
const assert = require('node:assert/strict');

const keys = ['JWT_SECRET', 'DB_HOST', 'DB_USER', 'DB_PASSWORD'];
const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
process.env.JWT_SECRET = 'test-secret';
process.env.DB_HOST = 'localhost';
process.env.DB_USER = 'postgres';
process.env.DB_PASSWORD = 'test-password';

const { AuthService } = require('../src/services/authService');

for (const key of keys) {
  if (previous[key] === undefined) delete process.env[key];
  else process.env[key] = previous[key];
}

test('Google OAuth asks Google to show the account selector', async () => {
  const { authUrl } = await new AuthService().iniciarOauth('google');

  assert.equal(new URL(authUrl).searchParams.get('prompt'), 'select_account');
});
