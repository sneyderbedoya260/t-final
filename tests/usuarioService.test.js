const { test } = require('node:test');
const assert = require('node:assert/strict');

process.env.DB_HOST = 'localhost';
process.env.DB_USER = 'postgres';
process.env.DB_PASSWORD = 'test';
process.env.DB_SSL = 'false';
process.env.JWT_SECRET = 'test-secret-for-user-service';

const { UsuarioService } = require('../src/services/usuarioService');
const { UsuarioRepository } = require('../src/repositories/usuarioRepository');
const { TelefonoRepository } = require('../src/repositories/telefonoRepository');
const { PerfilSocialRepository } = require('../src/repositories/perfilSocialRepository');

test('listarCompleto y obtenerDetalle mapean correctamente perfiles sociales', async () => {
  const filaUsuario = {
    id: 1,
    primer_nombre: 'Ana',
    segundo_nombre: null,
    primer_apellido: 'Pérez',
    segundo_apellido: null,
    fecha_nacimiento: '1990-01-01',
    ciudad_domicilio: 'Bogotá',
    estado: 1
  };
  const filaPerfil = {
    redsocialid: 2,
    redsocialnombre: 'Instagram',
    redsocialurl: 'https://instagram.com',
    urlperfil: 'https://instagram.com/ana'
  };
  const filaTelefono = {
    id: 3,
    numero_telefono: '3001234567',
    tipo_telefono: 'Celular',
    activo: 1
  };
  const originalListarActivos = UsuarioRepository.prototype.listarActivos;
  const originalBuscarPorId = UsuarioRepository.prototype.buscarPorId;
  const originalListarTelefonos = TelefonoRepository.prototype.listarPorUsuario;
  const originalListarPerfiles = PerfilSocialRepository.prototype.listarPorUsuario;

  UsuarioRepository.prototype.listarActivos = async () => [filaUsuario];
  UsuarioRepository.prototype.buscarPorId = async () => filaUsuario;
  TelefonoRepository.prototype.listarPorUsuario = async () => [filaTelefono];
  PerfilSocialRepository.prototype.listarPorUsuario = async () => [filaPerfil];

  try {
    const servicio = new UsuarioService();
    const [listado] = await servicio.listarCompleto();
    const detalle = await servicio.obtenerDetalle(1);

    for (const usuario of [listado, detalle]) {
      const perfil = usuario.toJSON().perfilesSociales[0];
      assert.equal(perfil.redSocialId, 2);
      assert.equal(perfil.redSocial.nombre, 'Instagram');
      assert.equal(perfil.urlPerfil, 'https://instagram.com/ana');
      assert.equal(usuario.toJSON().telefonos[0].numeroTelefono, '3001234567');
    }
  } finally {
    UsuarioRepository.prototype.listarActivos = originalListarActivos;
    UsuarioRepository.prototype.buscarPorId = originalBuscarPorId;
    TelefonoRepository.prototype.listarPorUsuario = originalListarTelefonos;
    PerfilSocialRepository.prototype.listarPorUsuario = originalListarPerfiles;
  }
});
