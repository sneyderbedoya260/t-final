// Patrón Factory Method: crea la estrategia de autenticación según el método pedido.
// Centraliza la creación y evita condicionales dispersos en el controlador.
const { EmailStrategy } = require('./authStrategies');
const { GoogleStrategy } = require('./authStrategies');
const { FacebookStrategy } = require('./authStrategies');

class AuthStrategyFactory {
  crear(metodo) {
    switch (metodo) {
      case 'correo':
        return new EmailStrategy();
      case 'google':
        return new GoogleStrategy();
      case 'facebook':
        return new FacebookStrategy();
      default:
        throw new Error(`Método de autenticación no soportado: ${metodo}`);
    }
  }
}

module.exports = { AuthStrategyFactory };
