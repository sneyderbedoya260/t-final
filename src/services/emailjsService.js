// Servicio de envío de correo con EmailJS (desde el backend, nunca desde la app).
// Si falla el envío, el servicio informa el error sin detenerse y la persona
// puede pedir el reenvío.
const fetch = require('node-fetch');

const EMAILJS_API = 'https://api.emailjs.com/api/v1.0/email/send';

// Envía el código/enlace de verificación al destinatario real.
// Retorna { ok: true } si se envió, o { ok: false, error } si falló.
async function enviarVerificacion({ toEmail, codigo, enlace, nombre }, config) {
  const payload = {
    service_id: config.serviceId,
    template_id: config.templateId,
    user_id: config.publicKey,
    accessToken: config.privateKey,
    template_params: {
      to_email: toEmail,
      to_name: nombre || 'Usuario',
      codigo: codigo || '',
      enlace: enlace || '',
      asunto: 'Código de verificación de tu cuenta'
    }
  };

  try {
    const response = await fetch(EMAILJS_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const texto = await response.text().catch(() => '');
      return {
        ok: false,
        error: `EmailJS respondió ${response.status}: ${texto}`
      };
    }

    return { ok: true };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

module.exports = { enviarVerificacion };
