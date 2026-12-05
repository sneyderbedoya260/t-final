// Middleware de verificación del JWT.
// Todas las rutas de este servicio exigen un token válido, venga de correo, Google o Facebook.
const jwt = require('jsonwebtoken');
const environment = require('../config/environment');

async function verificarConAutenticacion(token) {
  const respuesta = await fetch(environment.auth.profileUrl, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(10000)
  });

  if (respuesta.status === 401) return null;
  if (!respuesta.ok) {
    throw new Error(`srv-autenticacion respondió HTTP ${respuesta.status}`);
  }

  const perfil = await respuesta.json();
  if (
    !perfil ||
    (typeof perfil.id !== 'string' && typeof perfil.id !== 'number') ||
    typeof perfil.correo !== 'string' ||
    !perfil.correo
  ) {
    throw new Error('srv-autenticacion devolvió un perfil incompleto');
  }

  return { id: perfil.id, correo: perfil.correo };
}

async function verificarToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token no proporcionado', detalles: [] });
  }

  const token = authHeader.slice(7).trim();

  try {
    if (environment.jwt.secret) {
      try {
        const decoded = jwt.verify(token, environment.jwt.secret, {
          algorithms: ['HS256']
        });
        req.cuenta = { id: decoded.id, correo: decoded.correo };
        return next();
      } catch (error) {
        if (!['TokenExpiredError', 'JsonWebTokenError', 'NotBeforeError'].includes(error.name)) {
          throw error;
        }
      }
    }

    const cuenta = await verificarConAutenticacion(token);
    if (!cuenta) {
      return res.status(401).json({ error: 'Token no válido o expirado', detalles: [] });
    }

    req.cuenta = cuenta;
    return next();
  } catch (error) {
    console.error('No se pudo validar el token con srv-autenticacion:', error.message);
    return res.status(503).json({
      error: 'No se pudo validar la sesión con el servicio de autenticación',
      detalles: []
    });
  }
}

module.exports = { verificarToken };
