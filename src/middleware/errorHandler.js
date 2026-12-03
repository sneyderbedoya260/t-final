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
  if (err.code === '42P01') {
    // Tabla no existe
    return res.status(500).json({ error: 'Error de base de datos: tabla no encontrada', detalles: [] });
  }
  if (err.code === '42703') {
    // Columna no existe
    return res.status(500).json({ error: 'Error de base de datos: columna no encontrada', detalles: [] });
  }
  if (err.code === '28P01') {
    // Contraseña incorrecta para la base de datos
    return res.status(500).json({ error: 'Error de autenticación de base de datos', detalles: [] });
  }
  if (err.code === 'ECONNREFUSED') {
    // Base de datos no disponible
    return res.status(503).json({ error: 'La base de datos no está disponible', detalles: [] });
  }

  return res.status(500).json({ error: 'Error interno del servidor', detalles: [] });
}

module.exports = errorHandler;
