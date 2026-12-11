// Carga las variables de entorno definidas en el archivo .env
// y las expone de forma centralizada para el resto de la aplicación.
require('dotenv').config();
const { normalizarUrlBase } = require('../utils/serverUrl');
const { crearConfiguracionSsl } = require('../utils/databaseSsl');

// Objeto de configuración con valores por defecto.
// El secreto de los tokens no tiene valor por defecto a propósito.
const environment = {
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || 'postgres',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    ssl: crearConfiguracionSsl(process.env.DB_SSL, process.env.DB_SSL_CA)
  },
  server: {
    port: Number(process.env.PORT) || Number(process.env.SERVER_PORT) || 3001,
    host: normalizarUrlBase(process.env.SERVER_HOST || process.env.RENDER_EXTERNAL_HOSTNAME || '')
  },
  jwt: {
    secret: (process.env.JWT_SECRET || '').trim(),
    expiresIn: process.env.JWT_EXPIRES_IN || '1h'
  },
  oauth: {
    appRedirectUrl: process.env.APP_REDIRECT_URL || 'http://localhost:3001/api/auth/oauth/resultado',
    // Esquema de la app móvil (app.json > expo.scheme). Permite volver a autenticacionapp://auth
    appScheme: (process.env.APP_SCHEME || 'autenticacionapp').trim(),
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      // Scope mínimo: openid email profile
      scope: 'openid email profile',
      authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenUrl: 'https://oauth2.googleapis.com/token',
      userInfoUrl: 'https://www.googleapis.com/oauth2/v2/userinfo'
    },
    facebook: {
      appId: process.env.FACEBOOK_APP_ID || '',
      appSecret: process.env.FACEBOOK_APP_SECRET || '',
      // Scope mínimo: email public_profile
      scope: 'email public_profile',
      authUrl: 'https://www.facebook.com/v18.0/dialog/oauth',
      tokenUrl: 'https://graph.facebook.com/v18.0/oauth/access_token',
      userInfoUrl: 'https://graph.facebook.com/me?fields=id,email,name'
    }
  },
  emailjs: {
    serviceId: process.env.EMAILJS_SERVICE_ID || '',
    templateId: process.env.EMAILJS_TEMPLATE_ID || '',
    publicKey: process.env.EMAILJS_PUBLIC_KEY || '',
    privateKey: process.env.EMAILJS_PRIVATE_KEY || ''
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
