// Carga las variables de entorno definidas en el archivo .env
// y las expone de forma centralizada para el resto de la aplicación.
require('dotenv').config();

const environment = {
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || 'postgres',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    ssl: process.env.DB_SSL !== 'false'
  },
  server: {
    port: Number(process.env.SERVER_PORT) || 3000,
    host: process.env.SERVER_HOST || ''
  },
  jwt: {
    secret: process.env.JWT_SECRET || '',
    expiresIn: process.env.JWT_EXPIRES_IN || '1h'
  },
  cors: {
    origin: (process.env.CORS_ORIGIN || '*')
      .split(',')
      .map(origen => origen.trim())
  }
};

module.exports = environment;
