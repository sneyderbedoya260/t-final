// Punto de entrada del microservicio de reportes: arranca el servidor HTTP.
const app = require('./config/app');
const environment = require('./config/environment');

if (!environment.jwt.secret) {
  console.error('Falta la variable JWT_SECRET en el archivo .env');
  process.exit(1);
}

const PUERTO = environment.server.port;

app.listen(PUERTO, () => {
  console.log(`Servicio de reportes escuchando en http://localhost:${PUERTO}`);
});
