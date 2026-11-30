// Genera y verifica el token JWT (HS256) con duración configurable en JWT_EXPIRES_IN.
// El mismo tipo de JWT se entrega para correo, Google y Facebook.
const jwt = require('jsonwebtoken');
const environment = require('../config/environment');

// Firma un token con el identificador de la cuenta, el correo y el vencimiento.
function firmarToken(cuenta) {
  return jwt.sign(
    { id: cuenta.id, correo: cuenta.correo },
    environment.jwt.secret,
    { algorithm: 'HS256', expiresIn: environment.jwt.expiresIn, subject: String(cuenta.id) }
  );
}

// Verifica un token y devuelve su payload.
function verificarToken(token) {
  return jwt.verify(token, environment.jwt.secret, { algorithms: ['HS256'] });
}

module.exports = { firmarToken, verificarToken };
