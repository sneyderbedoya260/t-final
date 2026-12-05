const test = require('node:test');
const assert = require('node:assert/strict');
const { enviarVerificacion } = require('../src/services/emailjsService');

test('reports missing EmailJS configuration without claiming delivery', async () => {
  const resultado = await enviarVerificacion(
    { toEmail: 'persona@example.com', codigo: '123456' },
    {}
  );

  assert.equal(resultado.ok, false);
  assert.match(resultado.error, /EMAILJS_SERVICE_ID/);
  assert.match(resultado.error, /EMAILJS_TEMPLATE_ID/);
  assert.match(resultado.error, /EMAILJS_PUBLIC_KEY/);
});
