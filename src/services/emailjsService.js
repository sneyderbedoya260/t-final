// Servicio de envío de correo con EmailJS (desde el backend, nunca desde la app).
// Devuelve los fallos al servicio de autenticación para que no confirme un envío fallido.
const fetch = require('node-fetch');

const EMAILJS_API = 'https://api.emailjs.com/api/v1.0/email/send';

// Envía el código/enlace de verificación al destinatario real.
// Retorna { ok: true } si se envió, o { ok: false, error } si falló.
async function enviarVerificacion({ toEmail, codigo, enlace, nombre }, config = {}) {
  const requeridas = [
    ['serviceId', 'EMAILJS_SERVICE_ID'],
    ['templateId', 'EMAILJS_TEMPLATE_ID'],
    ['publicKey', 'EMAILJS_PUBLIC_KEY']
  ];
  const faltantes = requeridas
    .filter(([clave]) => typeof config[clave] !== 'string' || !config[clave].trim())
    .map(([, variable]) => variable);

  if (faltantes.length > 0) {
    return {
      ok: false,
      error: `Faltan variables de entorno: ${faltantes.join(', ')}`
    };
  }

  const payload = {
    service_id: config.serviceId,
    template_id: config.templateId,
    user_id: config.publicKey,
    template_params: {
      to_email: toEmail,
      to_name: nombre || 'Usuario',
      codigo: codigo || '',
      enlace: enlace || '',
      asunto: 'Código de verificación de tu cuenta'
    }
  };

  if (typeof config.privateKey === 'string' && config.privateKey.trim()) {
    payload.accessToken = config.privateKey;
  }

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
