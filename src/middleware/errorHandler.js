// Middleware centralizado de manejo de errores. Traduce los errores a códigos HTTP.
// El cliente nunca recibe la traza, el SQL ni datos internos; el detalle se registra en el servidor.
function errorHandler(err, req, res, next) {
  console.error('Error capturado:', err.message);

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido', detalles: [] });
  }

  if (err.statusCode) {
    return res.status(err.statusCode).json({ error: err.message, detalles: [] });
  }

  // Errores de pg (PostgreSQL)
  if (err.code === '23505') {
    // Violación de llave única o llave primaria duplicada
    return res.status(409).json({ error: 'El registro ya existe (llave duplicada)', detalles: [] });
  }
  if (err.code === '23503') {
    // Violación de llave foránea
    return res.status(400).json({ error: 'La referencia indicada no existe (llave foránea inválida)', detalles: [] });
  }

  return res.status(500).json({ error: 'Error interno del servidor', detalles: [] });
}

module.exports = errorHandler;
