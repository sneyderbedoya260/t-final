// Capa de servicios: lógica de negocio y persistencia de Usuario.
// Coordina con TelefonoService y PerfilSocialService para el detalle completo.
const { pool } = require('../config/database');
const { UsuarioRepository } = require('../repositories/usuarioRepository');
const { TelefonoRepository } = require('../repositories/telefonoRepository');
const { PerfilSocialRepository } = require('../repositories/perfilSocialRepository');
const { Usuario } = require('../models/Usuario');
const Telefono = require('../models/Telefono');
const PerfilSocial = require('../models/PerfilSocial');
const { crearError, registrarError } = require('../utils/helpers');

class UsuarioService {
  #usuarioRepository;
  #telefonoRepository;
  #perfilSocialRepository;

  constructor() {
    this.#usuarioRepository = new UsuarioRepository();
    this.#telefonoRepository = new TelefonoRepository();
    this.#perfilSocialRepository = new PerfilSocialRepository();
  }

  async listar() {
    try {
      const filas = await this.#usuarioRepository.listarActivos();
      return filas.map(fila => this.#mapearFila(fila));
    } catch (error) {
      registrarError('UsuarioService.listar', error);
      throw error;
    }
  }

  // Lista todos los usuarios activos con sus teléfonos y perfiles sociales (todo junto).
  // Se usa desde el microservicio de reportes para evitar peticiones N+1.
  async listarCompleto() {
    try {
      const filas = await this.#usuarioRepository.listarActivos();
      const usuarios = [];
      for (const fila of filas) {
        const usuario = this.#mapearFila(fila);

        const telefonos = await this.#telefonoRepository.listarPorUsuario(usuario.id);
        telefonos.forEach(telFila => {
          const telefono = new Telefono(telFila.id, telFila.numero_telefono, telFila.tipo_telefono, usuario, telFila.activo);
          usuario.agregarTelefono(telefono);
        });

        const perfiles = await this.#perfilSocialRepository.listarPorUsuario(usuario.id);
        perfiles.forEach(perFila => {
          const perfil = new PerfilSocial(
            { id: perFila.redsocialid, nombre: perFila.redsocialnombre, url: perFila.redsocialurl },
            usuario,
            perFila.urlperfil
          );
          usuario.agregarPerfilSocial(perfil);
        });

        usuarios.push(usuario);
      }
      return usuarios;
    } catch (error) {
      registrarError('UsuarioService.listarCompleto', error);
      throw error;
    }
  }

  async obtenerDetalle(id) {
    try {
      const consulta = new Usuario(id);
      consulta.validarIdentificador();

      const usuario = await this.#buscar(consulta);

      const telefonos = await this.#telefonoRepository.listarPorUsuario(usuario.id);
      telefonos.forEach(fila => {
        const telefono = new Telefono(fila.id, fila.numero_telefono, fila.tipo_telefono, usuario, fila.activo);
        usuario.agregarTelefono(telefono);
      });

      const perfiles = await this.#perfilSocialRepository.listarPorUsuario(usuario.id);
      perfiles.forEach(fila => {
        const perfil = new PerfilSocial(
          { id: fila.redsocialid, nombre: fila.redsocialnombre, url: fila.redsocialurl },
          usuario,
          fila.urlperfil
        );
        usuario.agregarPerfilSocial(perfil);
      });

      return usuario;
    } catch (error) {
      registrarError('UsuarioService.obtenerDetalle', error);
      throw error;
    }
  }

  // Obtiene un valor buscando primero en camelCase, luego en snake_case
  #obtenerCampo(datos, camelCase, snakeCase) {
    if (datos[camelCase] !== undefined) return datos[camelCase];
    if (datos[snakeCase] !== undefined) return datos[snakeCase];
    return undefined;
  }

  async crear(datos) {
    try {
      const entrada = datos ?? {};
      const usuario = new Usuario(
        null,
        this.#obtenerCampo(entrada, 'primerNombre', 'primer_nombre'),
        this.#obtenerCampo(entrada, 'segundoNombre', 'segundo_nombre'),
        this.#obtenerCampo(entrada, 'primerApellido', 'primer_apellido'),
        this.#obtenerCampo(entrada, 'segundoApellido', 'segundo_apellido'),
        this.#obtenerCampo(entrada, 'fechaNacimiento', 'fecha_nacimiento'),
        this.#obtenerCampo(entrada, 'ciudadDomicilio', 'ciudad_domicilio'),
        1
      );
      usuario.validarDatos();

      const resultado = await this.#usuarioRepository.insertar(usuario);
      usuario.id = resultado.id;

      return await this.obtenerDetalle(usuario.id);
    } catch (error) {
      registrarError('UsuarioService.crear', error);
      throw error;
    }
  }

  async actualizar(id, datos) {
    try {
      const entrada = datos ?? {};
      const usuario = new Usuario(
        id,
        this.#obtenerCampo(entrada, 'primerNombre', 'primer_nombre'),
        this.#obtenerCampo(entrada, 'segundoNombre', 'segundo_nombre'),
        this.#obtenerCampo(entrada, 'primerApellido', 'primer_apellido'),
        this.#obtenerCampo(entrada, 'segundoApellido', 'segundo_apellido'),
        this.#obtenerCampo(entrada, 'fechaNacimiento', 'fecha_nacimiento'),
        this.#obtenerCampo(entrada, 'ciudadDomicilio', 'ciudad_domicilio')
      );
      usuario.validarIdentificador();
      usuario.validarDatos();
      await this.#buscar(usuario); // 404 si no existe

      await this.#usuarioRepository.actualizarDatos(usuario.id, usuario);
      return await this.obtenerDetalle(usuario.id);
    } catch (error) {
      registrarError('UsuarioService.actualizar', error);
      throw error;
    }
  }

  async eliminar(id) {
    try {
      const consulta = new Usuario(id);
      consulta.validarIdentificador();
      const usuario = await this.#buscar(consulta);
      usuario.estado = 0;
      await this.#usuarioRepository.actualizarEstado(usuario.id, usuario.estado);
    } catch (error) {
      registrarError('UsuarioService.eliminar', error);
      throw error;
    }
  }

  async #buscar(usuario) {
    const fila = await this.#usuarioRepository.buscarPorId(usuario.id);
    if (!fila) throw crearError('Usuario no encontrado', 404);
    return this.#mapearFila(fila);
  }

  #mapearFila(fila) {
    return new Usuario(
      fila.id,
      fila.primer_nombre,
      fila.segundo_nombre,
      fila.primer_apellido,
      fila.segundo_apellido,
      fila.fecha_nacimiento,
      fila.ciudad_domicilio,
      fila.estado
    );
  }
}

module.exports = { UsuarioService };
