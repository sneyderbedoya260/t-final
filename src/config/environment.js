// Carga las variables de entorno definidas en el archivo .env
// y las expone de forma centralizada para el resto de la aplicación.
require('dotenv').config();

const corsOrigins = (process.env.CORS_ORIGIN || '*')
  .split(',')
  .map(origen => origen.trim())
  .filter(Boolean);

const environment = {
  server: {
    port: Number(process.env.PORT) || Number(process.env.SERVER_PORT) || 3002,
    host: process.env.SERVER_HOST || process.env.RENDER_EXTERNAL_HOSTNAME || ''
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
    origin: corsOrigins.includes('*') ? '*' : corsOrigins
  }
};

// Validar variables críticas al iniciar
const faltantes = [];
if (!environment.jwt.secret) faltantes.push('JWT_SECRET');
if (!environment.gestion.url) faltantes.push('GESTION_URL');

if (faltantes.length > 0) {
  console.error(`ERROR: Faltan variables de entorno críticas: ${faltantes.join(', ')}`);
  process.exit(1);
}

module.exports = environment;
