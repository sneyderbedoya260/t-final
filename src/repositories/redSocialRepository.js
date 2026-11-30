// Patrón Repository: aísla el SQL de redes sociales.
const { pool } = require('../config/database');

const SQL = Object.freeze({
  listar: 'SELECT id, nombre, url FROM personal_management.redes_sociales ORDER BY nombre ASC',
  buscarPorId: 'SELECT id, nombre, url FROM personal_management.redes_sociales WHERE id = $1',
  insertar:
    'INSERT INTO personal_management.redes_sociales (nombre, url) VALUES ($1, $2) RETURNING id',
  actualizar:
    'UPDATE personal_management.redes_sociales SET nombre = $1, url = $2 WHERE id = $3',
  eliminar: 'DELETE FROM personal_management.redes_sociales WHERE id = $1',
  tienePerfiles:
    'SELECT 1 FROM personal_management.perfiles_sociales WHERE red_social_id = $1 LIMIT 1'
});

class RedSocialRepository {
  async listar() {
    const { rows } = await pool.query(SQL.listar);
    return rows;
  }

  async buscarPorId(id) {
    const { rows } = await pool.query(SQL.buscarPorId, [id]);
    return rows[0] || null;
  }

  async insertar(redSocial) {
    const { rows } = await pool.query(SQL.insertar, [redSocial.nombre, redSocial.url]);
    return rows[0];
  }

  async actualizar(id, redSocial) {
    await pool.query(SQL.actualizar, [redSocial.nombre, redSocial.url, id]);
  }

  async eliminar(id) {
    await pool.query(SQL.eliminar, [id]);
  }

  async tienePerfiles(id) {
    const { rows } = await pool.query(SQL.tienePerfiles, [id]);
    return rows.length > 0;
  }
}

module.exports = { RedSocialRepository };
