// Punto de entrada del microservicio de gestión de personal: arranca el servidor HTTP
// y verifica la conexión a la base de datos.
const app = require('./config/app');
const environment = require('./config/environment');
const { verificarConexion } = require('./config/database');

if (!environment.jwt.secret) {
  console.error('Falta la variable JWT_SECRET en el archivo .env');
  process.exit(1);
}

const PUERTO = environment.server.port;

app.listen(PUERTO, async () => {
  console.log(`Servicio de gestión de personal escuchando en http://localhost:${PUERTO}`);
  await verificarConexion();
});
