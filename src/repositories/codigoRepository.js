// Patrón Repository: aísla el SQL de los códigos de verificación, enlaces y códigos OAuth.
const { pool } = require('../config/database');
const { crearError } = require('../utils/helpers');

const SQL = Object.freeze({
  // Códigos de verificación (un solo uso, máx 5 intentos, vencen a los 15 min)
  insertarCodigo:
    'INSERT INTO authentication.codigos_verificacion (cuenta_id, codigo_hash, expira_en, max_intentos) ' +
    'VALUES ($1, $2, $3, 5) RETURNING id',
  buscarCodigoValido:
    'SELECT cv.id, cv.cuenta_id, cv.codigo_hash, cv.intentos, cv.max_intentos, cv.expira_en, cv.usado ' +
    'FROM authentication.codigos_verificacion cv ' +
    'INNER JOIN authentication.cuentas c ON c.id = cv.cuenta_id ' +
    'WHERE c.correo = $1 AND cv.usado = FALSE AND cv.expira_en > NOW() ' +
    'ORDER BY cv.creado_en DESC LIMIT 1',
  incrementarIntentos: 'UPDATE authentication.codigos_verificacion SET intentos = intentos + 1 WHERE id = $1',
  marcarCodigoUsado: 'UPDATE authentication.codigos_verificacion SET usado = TRUE WHERE id = $1',
  anularCodigosPrevios:
    'UPDATE authentication.codigos_verificacion SET usado = TRUE WHERE cuenta_id = $1 AND usado = FALSE',
  limpiarVencidos: "UPDATE authentication.codigos_verificacion SET usado = TRUE WHERE expira_en <= NOW()",

  // Enlaces de verificación (un solo uso, vencen a las 24 horas)
  insertarEnlace:
    'INSERT INTO authentication.enlaces_verificacion (cuenta_id, token_hash, expira_en) ' +
    'VALUES ($1, $2, $3) RETURNING id',
  buscarEnlaceValido:
    'SELECT ev.id, ev.cuenta_id, ev.token_hash, ev.expira_en, ev.usado ' +
    'FROM authentication.enlaces_verificacion ev ' +
    'WHERE ev.token_hash = $1 AND ev.usado = FALSE AND ev.expira_en > NOW()',
  marcarEnlaceUsado: 'UPDATE authentication.enlaces_verificacion SET usado = TRUE WHERE id = $1',

  // Códigos OAuth (un solo uso, vencen en 5 minutos)
  insertarCodigoOauth:
    'INSERT INTO authentication.codigos_oauth (codigo, cuenta_id, proveedor, expira_en) ' +
    'VALUES ($1, $2, $3, $4) RETURNING id',
  buscarCodigoOauthValido:
    'SELECT co.id, co.cuenta_id, co.codigo, co.proveedor, co.expira_en, co.usado ' +
    'FROM authentication.codigos_oauth co ' +
    'WHERE co.codigo = $1 AND co.usado = FALSE AND co.expira_en > NOW()',
  marcarCodigoOauthUsado: 'UPDATE authentication.codigos_oauth SET usado = TRUE WHERE id = $1'
});

class CodigoRepository {
  async insertarCodigo(cuentaId, codigoHash, expiraEn) {
    const { rows } = await pool.query(SQL.insertarCodigo, [cuentaId, codigoHash, expiraEn]);
    return rows[0];
  }

  async buscarCodigoValido(correo) {
    const { rows } = await pool.query(SQL.buscarCodigoValido, [correo]);
    return rows[0] || null;
  }

  async incrementarIntentos(id) {
    await pool.query(SQL.incrementarIntentos, [id]);
  }

  async marcarCodigoUsado(id) {
    await pool.query(SQL.marcarCodigoUsado, [id]);
  }

  async anularCodigosPrevios(cuentaId) {
    await pool.query(SQL.anularCodigosPrevios, [cuentaId]);
  }

  async limpiarVencidos() {
    await pool.query(SQL.limpiarVencidos);
  }

  async insertarEnlace(cuentaId, tokenHash, expiraEn) {
    const { rows } = await pool.query(SQL.insertarEnlace, [cuentaId, tokenHash, expiraEn]);
    return rows[0];
  }

  async buscarEnlaceValido(tokenHash) {
    const { rows } = await pool.query(SQL.buscarEnlaceValido, [tokenHash]);
    return rows[0] || null;
  }

  async marcarEnlaceUsado(id) {
    await pool.query(SQL.marcarEnlaceUsado, [id]);
  }

  async insertarCodigoOauth(codigo, cuentaId, proveedor, expiraEn) {
    const { rows } = await pool.query(SQL.insertarCodigoOauth, [codigo, cuentaId, proveedor, expiraEn]);
    return rows[0];
  }

  async buscarCodigoOauthValido(codigo) {
    const { rows } = await pool.query(SQL.buscarCodigoOauthValido, [codigo]);
    return rows[0] || null;
  }

  async marcarCodigoOauthUsado(id) {
    await pool.query(SQL.marcarCodigoOauthUsado, [id]);
  }
}

module.exports = { CodigoRepository };
