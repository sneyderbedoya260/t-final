// Configura y expone el "pool" (piscina) de conexiones a PostgreSQL (Supabase).
// { prepare: false } evita problemas con el pooler de Supabase en modo transacción
// (puerto 6543) que rechaza sentencias preparadas.
const { Pool } = require('pg');
const environment = require('./environment');

const pool = new Pool({
  host: environment.db.host,
  port: environment.db.port,
  database: environment.db.database,
  user: environment.db.user,
  password: environment.db.password,
  ssl: environment.db.ssl,
  prepare: false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000
});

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
