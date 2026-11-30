// Middleware de verificación del JWT.
// Todas las rutas de este servicio exigen un token válido, venga de correo, Google o Facebook.
const jwt = require('jsonwebtoken');
const environment = require('../config/environment');

function verificarToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token no proporcionado', detalles: [] });
    }

    const token = authHeader.slice(7).trim();

    const decoded = jwt.verify(token, environment.jwt.secret, {
      algorithms: ['HS256']
    });

    req.cuenta = {
      id: decoded.id,
      correo: decoded.correo
    };

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'La sesión ha expirado', detalles: [] });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Token no válido', detalles: [] });
    }
    return res.status(500).json({ error: 'Error interno del servidor', detalles: [] });
  }
}

module.exports = { verificarToken };
