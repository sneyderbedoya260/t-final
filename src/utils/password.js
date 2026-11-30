// Hash de contraseñas con bcrypt (recomendado en el numeral 4.1).
// Nunca se guarda la contraseña en texto plano.
const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 10;

// Genera el hash de una contraseña con sal.
async function generarHash(password) {
  return await bcrypt.hash(password, SALT_ROUNDS);
}

// Verifica una contraseña contra su hash almacenado.
async function verificarPassword(password, hash) {
  if (!hash) return false;
  return await bcrypt.compare(password, hash);
}

module.exports = { generarHash, verificarPassword };
