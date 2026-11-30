// Middleware de verificación del JWT.
// Cada servicio protegido verifica el token por sí mismo y responde 401
// si falta, es falso o expiró.
const jwt = require('jsonwebtoken');
const environment = require('../config/environment');
const { crearError } = require('../utils/helpers');

function verificarToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw crearError('Token no proporcionado', 401);
    }

    const token = authHeader.slice(7).trim();

    const decoded = jwt.verify(token, environment.jwt.secret, {
      algorithms: ['HS256']
    });

    // Se expone la cuenta autenticada para los controladores posteriores.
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
    next(error);
  }
}

module.exports = { verificarToken };
