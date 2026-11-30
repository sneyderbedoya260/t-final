// Funciones auxiliares reutilizables.
function idDeReferencia(referencia) {
  return referencia !== null && typeof referencia === 'object' ? referencia.id : referencia;
}

function crearError(mensaje, statusCode = 500) {
  const error = new Error(mensaje);
  error.statusCode = statusCode;
  return error;
}

function registrarError(origen, error) {
  console.error(`[${origen}] ${error.message}`);
}

module.exports = { idDeReferencia, crearError, registrarError };
