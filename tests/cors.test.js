const { test } = require('node:test');
const assert = require('node:assert/strict');

test('el comodín CORS permite el origen de Expo Web', async () => {
  process.env.CORS_ORIGIN = '*';
  process.env.JWT_SECRET = 'test-secret-for-cors-test';
  const app = require('../src/config/app');
  const servidor = app.listen(0);

  try {
    const { port } = servidor.address();
    const respuesta = await fetch(`http://127.0.0.1:${port}/api/reportes/personas`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'http://localhost:19006',
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'authorization'
      }
    });

    assert.equal(respuesta.status, 204);
    assert.equal(respuesta.headers.get('access-control-allow-origin'), '*');
    assert.match(respuesta.headers.get('access-control-allow-headers'), /authorization/i);
  } finally {
    await new Promise((resolve, reject) => {
      servidor.close(error => error ? reject(error) : resolve());
    });
  }
});
