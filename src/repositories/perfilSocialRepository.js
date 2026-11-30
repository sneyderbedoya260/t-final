// Patrón Repository: aísla el SQL de perfiles sociales (llave compuesta).
const { pool } = require('../config/database');

const SELECT_CON_JOIN =
  'SELECT ps.red_social_id AS redSocialId, ps.usuario_id AS usuarioId, ps.url_perfil AS urlPerfil, ' +
  'rs.nombre AS redSocialNombre, rs.url AS redSocialUrl, ' +
  'u.primer_nombre AS usuarioPrimerNombre, u.primer_apellido AS usuarioPrimerApellido ' +
  'FROM personal_management.perfiles_sociales ps ' +
  'INNER JOIN personal_management.redes_sociales rs ON rs.id = ps.red_social_id ' +
  'INNER JOIN personal_management.usuarios u ON u.id = ps.usuario_id';

const SQL = Object.freeze({
  listar: SELECT_CON_JOIN + ' ORDER BY ps.usuario_id DESC',
  listarPorUsuario: SELECT_CON_JOIN + ' WHERE ps.usuario_id = $1',
  buscarPorIds: SELECT_CON_JOIN + ' WHERE ps.red_social_id = $1 AND ps.usuario_id = $2',
  insertar:
    'INSERT INTO personal_management.perfiles_sociales (red_social_id, usuario_id, url_perfil) ' +
    'VALUES ($1, $2, $3) RETURNING red_social_id, usuario_id, url_perfil',
  actualizar:
    'UPDATE personal_management.perfiles_sociales SET url_perfil = $1 ' +
    'WHERE red_social_id = $2 AND usuario_id = $3',
  eliminar: 'DELETE FROM personal_management.perfiles_sociales WHERE red_social_id = $1 AND usuario_id = $2',
  existeDuplicado:
    'SELECT 1 FROM personal_management.perfiles_sociales WHERE red_social_id = $1 AND usuario_id = $2 LIMIT 1'
});

class PerfilSocialRepository {
  async listar() {
    const { rows } = await pool.query(SQL.listar);
    return rows;
  }

  async listarPorUsuario(usuarioId) {
    const { rows } = await pool.query(SQL.listarPorUsuario, [usuarioId]);
    return rows;
  }

  async buscarPorIds(redSocialId, usuarioId) {
    const { rows } = await pool.query(SQL.buscarPorIds, [redSocialId, usuarioId]);
    return rows[0] || null;
  }

  async insertar(perfil) {
    const { rows } = await pool.query(SQL.insertar, [
      idDeRef(perfil.redSocial),
      idDeRef(perfil.usuario),
      perfil.urlPerfil
    ]);
    return rows[0];
  }

  async actualizar(redSocialId, usuarioId, urlPerfil) {
    await pool.query(SQL.actualizar, [urlPerfil, redSocialId, usuarioId]);
  }

  async eliminar(redSocialId, usuarioId) {
    await pool.query(SQL.eliminar, [redSocialId, usuarioId]);
  }

  async existeDuplicado(redSocialId, usuarioId) {
    const { rows } = await pool.query(SQL.existeDuplicado, [redSocialId, usuarioId]);
    return rows.length > 0;
  }
}

function idDeRef(referencia) {
  return referencia !== null && typeof referencia === 'object' ? referencia.id : referencia;
}

module.exports = { PerfilSocialRepository };
