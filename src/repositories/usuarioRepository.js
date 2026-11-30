// Patrón Repository: aísla el SQL de usuarios de la lógica de negocio.
const { pool } = require('../config/database');
const { crearError } = require('../utils/helpers');

const SQL = Object.freeze({
  listarActivos:
    'SELECT id, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido, ' +
    'fecha_nacimiento, edad, ciudad_domicilio, estado ' +
    'FROM personal_management.usuarios WHERE estado = 1 ORDER BY id DESC',
  buscarPorId:
    'SELECT id, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido, ' +
    'fecha_nacimiento, edad, ciudad_domicilio, estado ' +
    'FROM personal_management.usuarios WHERE id = $1',
  insertar:
    'INSERT INTO personal_management.usuarios ' +
    '(primer_nombre, segundo_nombre, primer_apellido, segundo_apellido, fecha_nacimiento, edad, ciudad_domicilio, estado) ' +
    'VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id',
  actualizarDatos:
    'UPDATE personal_management.usuarios SET ' +
    'primer_nombre = $1, segundo_nombre = $2, primer_apellido = $3, segundo_apellido = $4, ' +
    'fecha_nacimiento = $5, edad = $6, ciudad_domicilio = $7 WHERE id = $8',
  actualizarEstado: 'UPDATE personal_management.usuarios SET estado = $1 WHERE id = $2'
});

class UsuarioRepository {
  async listarActivos() {
    const { rows } = await pool.query(SQL.listarActivos);
    return rows;
  }

  async buscarPorId(id) {
    const { rows } = await pool.query(SQL.buscarPorId, [id]);
    return rows[0] || null;
  }

  async insertar(usuario) {
    const { rows } = await pool.query(SQL.insertar, [
      usuario.primerNombre,
      usuario.segundoNombre,
      usuario.primerApellido,
      usuario.segundoApellido,
      usuario.fechaNacimiento,
      usuario.edad,
      usuario.ciudadDomicilio,
      usuario.estado
    ]);
    return rows[0];
  }

  async actualizarDatos(id, usuario) {
    await pool.query(SQL.actualizarDatos, [
      usuario.primerNombre,
      usuario.segundoNombre,
      usuario.primerApellido,
      usuario.segundoApellido,
      usuario.fechaNacimiento,
      usuario.edad,
      usuario.ciudadDomicilio,
      id
    ]);
  }

  async actualizarEstado(id, estado) {
    await pool.query(SQL.actualizarEstado, [estado, id]);
  }
}

module.exports = { UsuarioRepository };
