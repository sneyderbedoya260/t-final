// Funciones auxiliares reutilizables en distintas capas de la aplicación.

// Crea un Error "de negocio" con un código HTTP asociado, para que el
// middleware errorHandler sepa con qué status code debe responder.
function crearError(mensaje, statusCode = 500) {
  const error = new Error(mensaje);
  error.statusCode = statusCode;
  return error;
}

// Deja en consola en qué operación falló un service. No modifica el error.
function registrarError(origen, error) {
  console.error(`[${origen}] ${error.message}`);
}

module.exports = { crearError, registrarError };
