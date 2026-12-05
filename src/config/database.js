// Configura y expone el "pool" (piscina) de conexiones a PostgreSQL (Supabase).
// Usar un pool permite atender varias peticiones concurrentes.
// Se conecta por el pooler de Supabase con conexión cifrada (SSL).
// { prepare: false } evita problemas con el pooler en modo transacción
// (puerto 6543) que rechaza sentencias preparadas.
const { Pool } = require('pg');
const environment = require('./environment');
const { crearConfiguracionSsl } = require('../utils/databaseSsl');

const sslConfig = environment.db.ssl === false
  ? false
  : crearConfiguracionSsl(environment.db.host, environment.db.sslCa);

const pool = new Pool({
  host: environment.db.host,
  port: environment.db.port,
  database: environment.db.database,
  user: environment.db.user,
  password: environment.db.password,
  ssl: sslConfig,
  // prepare: false necesario para el pooler de Supabase en modo transacción
  prepare: false,
  max: 10, // máximo de conexiones simultáneas en el pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000
});

// Verifica que la conexión funcione. Se ejecuta una vez al iniciar el servidor.
async function verificarConexion() {
  let cliente;
  try {
    cliente = await pool.connect();
    console.log(
      `Conexión a PostgreSQL exitosa (${environment.db.database}@${environment.db.host}:${environment.db.port})`
    );
  } catch (error) {
    console.error('No fue posible conectar a la base de datos PostgreSQL:', error.message);
  } finally {
    if (cliente) cliente.release();
  }
}

module.exports = { pool, verificarConexion };
