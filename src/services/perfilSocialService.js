// Capa de servicios: lógica de negocio y persistencia de PerfilSocial (llave compuesta).
const { PerfilSocialRepository } = require('../repositories/perfilSocialRepository');
const PerfilSocial = require('../models/PerfilSocial');
const RedSocial = require('../models/RedSocial');
const { Usuario } = require('../models/Usuario'); // el módulo exporta { Usuario, TIPOS_TELEFONO }
const { crearError, registrarError } = require('../utils/helpers');

// La red y la persona de un perfil pueden ser un número (id) o un objeto con id
const idDe = (referencia) => (referencia !== null && typeof referencia === 'object' ? referencia.id : referencia);

class PerfilSocialService {
  #perfilSocialRepository;

  constructor() {
    this.#perfilSocialRepository = new PerfilSocialRepository();
  }

  async listar() {
    try {
      const filas = await this.#perfilSocialRepository.listar();
      return filas.map(fila => this.#mapearFila(fila));
    } catch (error) {
      registrarError('PerfilSocialService.listar', error);
      throw error;
    }
  }

  async listarPorUsuario(usuarioId) {
    try {
      const filas = await this.#perfilSocialRepository.listarPorUsuario(usuarioId);
      return filas.map(fila => this.#mapearFila(fila));
    } catch (error) {
      registrarError('PerfilSocialService.listarPorUsuario', error);
      throw error;
    }
  }

  async crear(datos) {
    try {
      const entrada = datos ?? {};
      const perfil = new PerfilSocial(entrada.redSocialId, entrada.usuarioId, entrada.urlPerfil);
      perfil.validarIdentificador();

      if (await this.#perfilSocialRepository.existeDuplicado(idDe(perfil.redSocial), idDe(perfil.usuario))) {
        throw crearError('La persona ya tiene un perfil en esa red social', 409);
      }

      await this.#perfilSocialRepository.insertar(perfil);
      return await this.#buscar(perfil);
    } catch (error) {
      registrarError('PerfilSocialService.crear', error);
      throw error;
    }
  }

  async actualizar(redSocialId, usuarioId, urlPerfil) {
    try {
      const perfil = new PerfilSocial(redSocialId, usuarioId, urlPerfil);
      perfil.validarIdentificador();
      await this.#buscar(perfil); // 404 si no existe

      await this.#perfilSocialRepository.actualizar(redSocialId, usuarioId, urlPerfil);
      return await this.#buscar(perfil);
    } catch (error) {
      registrarError('PerfilSocialService.actualizar', error);
      throw error;
    }
  }

  async eliminar(redSocialId, usuarioId) {
    try {
      const perfil = new PerfilSocial(redSocialId, usuarioId);
      perfil.validarIdentificador();
      await this.#buscar(perfil); // 404 si no existe

      await this.#perfilSocialRepository.eliminar(redSocialId, usuarioId);
    } catch (error) {
      registrarError('PerfilSocialService.eliminar', error);
      throw error;
    }
  }

  async #buscar(perfil) {
    const fila = await this.#perfilSocialRepository.buscarPorIds(idDe(perfil.redSocial), idDe(perfil.usuario));
    if (!fila) throw crearError('Perfil social no encontrado', 404);
    return this.#mapearFila(fila);
  }

  #mapearFila(fila) {
    const redSocial = new RedSocial(fila.redsocialid, fila.redsocialnombre, fila.redsocialurl);
    const usuario = new Usuario(fila.usuarioid, fila.usuarioprimernombre, null, fila.usuarioprimerapellido);
    return new PerfilSocial(redSocial, usuario, fila.urlperfil);
  }
}

module.exports = { PerfilSocialService };
