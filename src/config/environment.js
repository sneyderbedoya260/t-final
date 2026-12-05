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
    sslCa: process.env.DB_SSL_CA || '',
    ssl: process.env.DB_SSL !== 'false'
  },
  server: {
    port: Number(process.env.PORT) || Number(process.env.SERVER_PORT) || 3000,
    host: process.env.SERVER_HOST || process.env.RENDER_EXTERNAL_HOSTNAME || ''
  },
  auth: {
    profileUrl: process.env.AUTH_PROFILE_URL ||
      'https://srv-autenticacion-pk43.onrender.com/api/auth/perfil'
  },
  jwt: {
    secret: (process.env.JWT_SECRET || '').trim(),
    expiresIn: process.env.JWT_EXPIRES_IN || '1h'
  },
  cors: {
    origin: (process.env.CORS_ORIGIN || '*')
      .split(',')
      .map(origen => origen.trim())
  }
};

// Validar variables críticas al iniciar
const faltantes = [];
if (!environment.jwt.secret) faltantes.push('JWT_SECRET');
if (!environment.db.host) faltantes.push('DB_HOST');
if (!environment.db.user) faltantes.push('DB_USER');
if (!environment.db.password) faltantes.push('DB_PASSWORD');

if (faltantes.length > 0) {
  console.error(`ERROR: Faltan variables de entorno críticas: ${faltantes.join(', ')}`);
  process.exit(1);
}

module.exports = environment;
