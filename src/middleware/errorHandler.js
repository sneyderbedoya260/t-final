// Middleware centralizado de manejo de errores del servicio de reportes.
// Traduce errores a códigos HTTP. Nunca devuelve un PDF incompleto ante fallos.
function errorHandler(err, req, res, next) {
  console.error('Error capturado:', err.message);

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido', detalles: [] });
  }

  if (err.statusCode) {
    return res.status(err.statusCode).json({ error: err.message, detalles: [] });
  }

  return res.status(500).json({ error: 'Error interno del servidor', detalles: [] });
}

module.exports = errorHandler;
