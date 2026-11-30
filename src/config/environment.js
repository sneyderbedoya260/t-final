// Carga las variables de entorno definidas en el archivo .env
// y las expone de forma centralizada para el resto de la aplicación.
require('dotenv').config();

const environment = {
  server: {
    port: Number(process.env.SERVER_PORT) || 3002,
    host: process.env.SERVER_HOST || ''
  },
  jwt: {
    secret: process.env.JWT_SECRET || '',
    expiresIn: process.env.JWT_EXPIRES_IN || '1h'
  },
  gestion: {
    // Dirección pública del microservicio de gestión de personal (reportes no tiene base propia)
    url: process.env.GESTION_URL || 'http://localhost:3000'
  },
  cors: {
    origin: (process.env.CORS_ORIGIN || '*')
      .split(',')
      .map(origen => origen.trim())
  }
};

module.exports = environment;
