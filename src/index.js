// Punto de entrada del microservicio de autenticación: arranca el servidor HTTP
// con la app de Express definida en config/app.js y verifica la conexión a la base de datos.
const app = require('./config/app');
const environment = require('./config/environment');
const { verificarConexion } = require('./config/database');

// Sin secreto no se puede firmar ningún token: es mejor no arrancar.
if (!environment.jwt.secret) {
  console.error('Falta la variable JWT_SECRET en el archivo .env');
  process.exit(1);
}

// Google y Facebook requieren sus credenciales para el flujo OAuth.
if (!environment.oauth.google.clientId || !environment.oauth.google.clientSecret) {
  console.warn('Advertencia: Google OAuth no está completamente configurado (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET).');
}
if (!environment.oauth.facebook.appId || !environment.oauth.facebook.appSecret) {
  console.warn('Advertencia: Facebook OAuth no está completamente configurado (FACEBOOK_APP_ID / FACEBOOK_APP_SECRET).');
}

// Render asigna el puerto vía la variable PORT. SERVER_PORT es para entorno local.
const PUERTO = Number(process.env.PORT) || environment.server.port;

const servidor = app.listen(PUERTO, async () => {
  console.log(`Servicio de autenticación escuchando en puerto ${PUERTO}`);
  await verificarConexion();
});

// Manejo de errores no capturados para evitar que el proceso se caiga
servidor.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`El puerto ${PUERTO} ya está en uso`);
  } else {
    console.error('Error inesperado del servidor:', error.message);
  }
  process.exit(1);
});

process.on('unhandledRejection', (razon, promesa) => {
  console.error('Promesa rechazada no capturada:', razon);
  // No salir del proceso, solo registrar el error
});

process.on('uncaughtException', (error) => {
  console.error('Excepción no capturada:', error.message);
  process.exit(1);
});
