const { test } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'management-test-secret';
process.env.AUTH_PROFILE_URL = 'https://auth.example.test/api/auth/perfil';
process.env.DB_HOST = 'localhost';
process.env.DB_USER = 'postgres';
process.env.DB_PASSWORD = 'test-password';

const { verificarToken } = require('../src/middleware/authMiddleware');

function crearRespuesta() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

function crearRequest(token) {
  return { headers: { authorization: `Bearer ${token}` } };
}

test('uses local JWT verification when the configured secret matches', async () => {
  const token = jwt.sign(
    { id: 12, correo: 'persona@example.com' },
    process.env.JWT_SECRET,
    { algorithm: 'HS256' }
  );
  const req = crearRequest(token);
  const res = crearRespuesta();
  let nextCalled = false;
  const originalFetch = global.fetch;
  global.fetch = () => {
    throw new Error('fetch should not be called for a locally valid token');
  };

  try {
    await verificarToken(req, res, () => { nextCalled = true; });
  } finally {
    global.fetch = originalFetch;
  }

  assert.equal(nextCalled, true);
  assert.deepEqual(req.cuenta, { id: 12, correo: 'persona@example.com' });
});

test('accepts a token confirmed by the authentication service when local verification fails', async () => {
  const token = jwt.sign(
    { id: 99, correo: 'auth@example.com' },
    'authentication-secret',
    { algorithm: 'HS256' }
  );
  const req = crearRequest(token);
  const res = crearRespuesta();
  let nextCalled = false;
  const originalFetch = global.fetch;
  global.fetch = async (url, options) => {
    assert.equal(url, process.env.AUTH_PROFILE_URL);
    assert.equal(options.headers.Authorization, `Bearer ${token}`);
    return {
      status: 200,
      ok: true,
      json: async () => ({ id: 99, correo: 'auth@example.com' })
    };
  };

  try {
    await verificarToken(req, res, () => { nextCalled = true; });
  } finally {
    global.fetch = originalFetch;
  }

  assert.equal(nextCalled, true);
  assert.deepEqual(req.cuenta, { id: 99, correo: 'auth@example.com' });
});

test('rejects a token rejected by the authentication service', async () => {
  const token = 'malformed-token';
  const req = crearRequest(token);
  const res = crearRespuesta();
  const originalFetch = global.fetch;
  global.fetch = async () => ({ status: 401, ok: false });

  try {
    await verificarToken(req, res, () => {
      assert.fail('next should not be called for an invalid token');
    });
  } finally {
    global.fetch = originalFetch;
  }

  assert.equal(res.statusCode, 401);
  assert.equal(res.body.error, 'Token no válido o expirado');
});

test('returns service unavailable when authentication cannot validate the token', async () => {
  const req = crearRequest('malformed-token');
  const res = crearRespuesta();
  const originalFetch = global.fetch;
  global.fetch = async () => {
    throw new Error('network unavailable');
  };

  try {
    await verificarToken(req, res, () => {
      assert.fail('next should not be called when auth service is unavailable');
    });
  } finally {
    global.fetch = originalFetch;
  }

  assert.equal(res.statusCode, 503);
  assert.match(res.body.error, /servicio de autenticación/);
});
