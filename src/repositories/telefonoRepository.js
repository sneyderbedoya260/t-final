// Patrón Repository: aísla el SQL de teléfonos.
const { pool } = require('../config/database');

const SQL = Object.freeze({
  listar:
    'SELECT id, numero_telefono, tipo_telefono, usuario_id, activo ' +
    'FROM personal_management.telefonos ORDER BY id DESC',
  listarPorUsuario:
    'SELECT id, numero_telefono, tipo_telefono, usuario_id, activo ' +
    'FROM personal_management.telefonos WHERE usuario_id = $1 ORDER BY id DESC',
  buscarPorId:
    'SELECT id, numero_telefono, tipo_telefono, usuario_id, activo ' +
    'FROM personal_management.telefonos WHERE id = $1',
  insertar:
    'INSERT INTO personal_management.telefonos (numero_telefono, tipo_telefono, usuario_id, activo) ' +
    'VALUES ($1, $2, $3, $4) RETURNING id',
  actualizar:
    'UPDATE personal_management.telefonos SET numero_telefono = $1, tipo_telefono = $2, activo = $3 WHERE id = $4',
  eliminar: 'DELETE FROM personal_management.telefonos WHERE id = $1'
});

class TelefonoRepository {
  async listar() {
    const { rows } = await pool.query(SQL.listar);
    return rows;
  }

  async listarPorUsuario(usuarioId) {
    const { rows } = await pool.query(SQL.listarPorUsuario, [usuarioId]);
    return rows;
  }

  async buscarPorId(id) {
    const { rows } = await pool.query(SQL.buscarPorId, [id]);
    return rows[0] || null;
  }

  async insertar(telefono) {
    const { rows } = await pool.query(SQL.insertar, [
      telefono.numeroTelefono,
      telefono.tipoTelefono,
      idDeRef(telefono.usuario),
      telefono.activo
    ]);
    return rows[0];
  }

  async actualizar(id, telefono) {
    await pool.query(SQL.actualizar, [
      telefono.numeroTelefono,
      telefono.tipoTelefono,
      telefono.activo,
      id
    ]);
  }

  async eliminar(id) {
    await pool.query(SQL.eliminar, [id]);
  }
}

function idDeRef(referencia) {
  return referencia !== null && typeof referencia === 'object' ? referencia.id : referencia;
}

module.exports = { TelefonoRepository };
