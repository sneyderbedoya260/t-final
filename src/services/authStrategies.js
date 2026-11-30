// Patrón Strategy: una estrategia por método de ingreso (correo, Google, Facebook).
// Todas comparten la misma interfaz: autenticar(datos) devuelve la cuenta o lanza un error.
const { verificarPassword } = require('../utils/password');
const { crearError } = require('../utils/helpers');

// Estrategia de ingreso por correo y contraseña.
class EmailStrategy {
  async autenticar({ cuenta, password }) {
    if (!cuenta || !cuenta.verificado) {
      throw crearError('Correo o contraseña incorrectos', 401);
    }
    const coincide = await verificarPassword(password, cuenta.password_hash);
    if (!coincide) {
      throw crearError('Correo o contraseña incorrectos', 401);
    }
    return { id: cuenta.id, correo: cuenta.correo, nombre: cuenta.nombre };
  }
}

// Estrategia de ingreso con Google.
class GoogleStrategy {
  async autenticar({ cuenta }) {
    return { id: cuenta.id, correo: cuenta.correo, nombre: cuenta.nombre };
  }
}

// Estrategia de ingreso con Facebook.
class FacebookStrategy {
  async autenticar({ cuenta }) {
    return { id: cuenta.id, correo: cuenta.correo, nombre: cuenta.nombre };
  }
}

module.exports = { EmailStrategy, GoogleStrategy, FacebookStrategy };
