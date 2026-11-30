// Patrón Repository: aísla el SQL y el acceso a datos de la lógica de negocio.
// Los services no conocen SQL ni la base de datos directamente.
const { pool } = require('../config/database');
const { crearError } = require('../utils/helpers');

const SQL = Object.freeze({
  buscarPorCorreo:
    'SELECT c.id, c.correo, c.password_hash, c.nombre, c.verificado, c.estado ' +
    'FROM authentication.cuentas c WHERE c.correo = $1',
  crear:
    'INSERT INTO authentication.cuentas (correo, password_hash, nombre, verificado, estado) ' +
    'VALUES ($1, $2, $3, FALSE, 1) RETURNING id, correo, password_hash, nombre, verificado, estado',
  buscarPorId:
    'SELECT c.id, c.correo, c.password_hash, c.nombre, c.verificado, c.estado ' +
    'FROM authentication.cuentas c WHERE c.id = $1',
  buscarPorProveedor:
    'SELECT c.id, c.correo, c.password_hash, c.nombre, c.verificado, c.estado ' +
    'FROM authentication.cuentas c ' +
    'INNER JOIN authentication.identidades_proveedor ip ON ip.cuenta_id = c.id ' +
    'WHERE ip.proveedor = $1 AND ip.proveedor_id = $2',
  crearIdentidad:
    'INSERT INTO authentication.identidades_proveedor (cuenta_id, proveedor, proveedor_id) ' +
    'VALUES ($1, $2, $3) RETURNING id',
  vincularIdentidad:
    'UPDATE authentication.identidades_proveedor SET proveedor_id = $2 ' +
    'WHERE cuenta_id = $1 AND proveedor = $3',
  marcarVerificado:
    'UPDATE authentication.cuentas SET verificado = TRUE, verificado_en = NOW() WHERE id = $1 RETURNING id',
  anularPassword:
    'UPDATE authentication.cuentas SET password_hash = NULL WHERE id = $1 RETURNING id',
  existeCorreo: 'SELECT 1 FROM authentication.cuentas WHERE correo = $1 LIMIT 1'
});

class CuentaRepository {
  async buscarPorCorreo(correo) {
    const { rows } = await pool.query(SQL.buscarPorCorreo, [correo]);
    return rows[0] || null;
  }

  async crear(correo, passwordHash, nombre) {
    const { rows } = await pool.query(SQL.crear, [correo, passwordHash, nombre]);
    return rows[0];
  }

  async buscarPorId(id) {
    const { rows } = await pool.query(SQL.buscarPorId, [id]);
    return rows[0] || null;
  }

  async buscarPorProveedor(proveedor, proveedorId) {
    const { rows } = await pool.query(SQL.buscarPorProveedor, [proveedor, proveedorId]);
    return rows[0] || null;
  }

  async crearIdentidad(cuentaId, proveedor, proveedorId) {
    const { rows } = await pool.query(SQL.crearIdentidad, [cuentaId, proveedor, proveedorId]);
    return rows[0];
  }

  async vincularIdentidad(cuentaId, proveedor, proveedorId) {
    await pool.query(SQL.vincularIdentidad, [cuentaId, proveedorId, proveedor]);
  }

  async marcarVerificado(id) {
    const { rows } = await pool.query(SQL.marcarVerificado, [id]);
    return rows[0];
  }

  async anularPassword(id) {
    const { rows } = await pool.query(SQL.anularPassword, [id]);
    return rows[0];
  }

  async existeCorreo(correo) {
    const { rows } = await pool.query(SQL.existeCorreo, [correo]);
    return rows.length > 0;
  }
}

module.exports = { CuentaRepository };
