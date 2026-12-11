const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const keys = ['JWT_SECRET', 'DB_HOST', 'DB_USER', 'DB_PASSWORD', 'APP_REDIRECT_URL', 'APP_SCHEME', 'GOOGLE_CLIENT_ID'];
const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
process.env.JWT_SECRET = 'test-secret';
process.env.DB_HOST = 'localhost';
process.env.DB_USER = 'postgres';
process.env.DB_PASSWORD = 'test-password';
process.env.APP_REDIRECT_URL = 'https://mi-web.example.com/auth';
process.env.APP_SCHEME = 'autenticacionapp';
process.env.GOOGLE_CLIENT_ID = 'cliente-de-prueba';

const {
  esRedireccionPermitida,
  elegirRedireccion,
  crearState,
  leerDestinoDelState,
  agregarParametros
} = require('../src/utils/oauthRedirect');
const app = require('../src/config/app');

for (const key of keys) {
  if (previous[key] === undefined) delete process.env[key];
  else process.env[key] = previous[key];
}

const opciones = { appRedirectUrl: 'https://mi-web.example.com/auth', appScheme: 'autenticacionapp' };

// Hace un GET al servidor de prueba y devuelve { status, location }
function pedir(servidor, ruta) {
  const { port } = servidor.address();
  return new Promise((resolve, reject) => {
    http.get({ host: '127.0.0.1', port, path: ruta }, (res) => {
      res.resume();
      resolve({ status: res.statusCode, location: res.headers.location });
    }).on('error', reject);
  });
}

test('acepta la web y el esquema de la app, rechaza otros destinos', () => {
  assert.equal(esRedireccionPermitida('https://mi-web.example.com/auth', opciones), true);
  assert.equal(esRedireccionPermitida('autenticacionapp://auth', opciones), true);
  assert.equal(esRedireccionPermitida('https://atacante.example.com/auth', opciones), false);
  assert.equal(esRedireccionPermitida('otraapp://auth', opciones), false);
  assert.equal(esRedireccionPermitida(undefined, opciones), false);
  assert.equal(elegirRedireccion('https://atacante.example.com', opciones), opciones.appRedirectUrl);
});

test('el destino viaja dentro del state y se puede leer', () => {
  const state = crearState('autenticacionapp://auth');
  assert.match(state, /^[0-9a-f]{32}\.[A-Za-z0-9_-]+$/);
  assert.equal(leerDestinoDelState(state), 'autenticacionapp://auth');
  assert.equal(leerDestinoDelState('0123456789abcdef'), null);
  assert.equal(leerDestinoDelState(undefined), null);
});

test('agrega el código con ? o & según la dirección', () => {
  assert.equal(agregarParametros('autenticacionapp://auth', { codigo: 'abc' }), 'autenticacionapp://auth?codigo=abc');
  assert.equal(agregarParametros('https://x.com/auth?a=1', { codigo: 'abc' }), 'https://x.com/auth?a=1&codigo=abc');
});

test('GET /api/auth/google?redirect=app guarda el destino de la app en el state', async (t) => {
  const servidor = app.listen(0);
  t.after(() => servidor.close());
  const { status, location } = await pedir(servidor, '/api/auth/google?redirect=' + encodeURIComponent('autenticacionapp://auth'));
  assert.equal(status, 302);
  const url = new URL(location);
  assert.equal(url.origin + url.pathname, 'https://accounts.google.com/o/oauth2/v2/auth');
  assert.equal(leerDestinoDelState(url.searchParams.get('state')), 'autenticacionapp://auth');
});

test('GET /api/auth/google con un destino ajeno usa la web', async (t) => {
  const servidor = app.listen(0);
  t.after(() => servidor.close());
  const { location } = await pedir(servidor, '/api/auth/google?redirect=' + encodeURIComponent('https://atacante.example.com'));
  const state = new URL(location).searchParams.get('state');
  assert.equal(leerDestinoDelState(state), 'https://mi-web.example.com/auth');
});

test('si el usuario cancela en el celular, vuelve a la app con el error', async (t) => {
  const servidor = app.listen(0);
  t.after(() => servidor.close());
  const state = crearState('autenticacionapp://auth');
  const { status, location } = await pedir(servidor, `/api/auth/google/callback?error=access_denied&state=${state}`);
  assert.equal(status, 302);
  assert.equal(location, 'autenticacionapp://auth?error=access_denied');
});

test('un state manipulado no puede mandar a otra dirección', async (t) => {
  const servidor = app.listen(0);
  t.after(() => servidor.close());
  const state = crearState('https://atacante.example.com/robar');
  const { status, location } = await pedir(servidor, `/api/auth/google/callback?error=access_denied&state=${state}`);
  assert.equal(status, 400);
  assert.equal(location, undefined);
});
