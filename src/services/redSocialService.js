// Capa de servicios: lógica de negocio y persistencia de Red Social.
const { RedSocialRepository } = require('../repositories/redSocialRepository');
const RedSocial = require('../models/RedSocial');
const { crearError, registrarError } = require('../utils/helpers');

class RedSocialService {
  #redSocialRepository;

  constructor() {
    this.#redSocialRepository = new RedSocialRepository();
  }

  async listar() {
    try {
      const filas = await this.#redSocialRepository.listar();
      return filas.map(fila => this.#mapearFila(fila));
    } catch (error) {
      registrarError('RedSocialService.listar', error);
      throw error;
    }
  }

  async crear(datos) {
    try {
      const entrada = datos ?? {};
      const redSocial = new RedSocial(null, entrada.nombre, entrada.url);
      redSocial.validarDatos();

      const resultado = await this.#redSocialRepository.insertar(redSocial);
      redSocial.id = resultado.id;
      return await this.#buscar(redSocial);
    } catch (error) {
      registrarError('RedSocialService.crear', error);
      throw error;
    }
  }

  async actualizar(id, datos) {
    try {
      const entrada = datos ?? {};
      const redSocial = new RedSocial(id, entrada.nombre, entrada.url);
      redSocial.validarIdentificador();
      redSocial.validarDatos();
      await this.#buscar(redSocial); // 404 si no existe

      await this.#redSocialRepository.actualizar(redSocial.id, redSocial);
      return await this.#buscar(redSocial);
    } catch (error) {
      registrarError('RedSocialService.actualizar', error);
      throw error;
    }
  }

  async eliminar(id) {
    try {
      const redSocial = new RedSocial(id);
      redSocial.validarIdentificador();
      await this.#buscar(redSocial); // 404 si no existe

      if (await this.#redSocialRepository.tienePerfiles(redSocial.id)) {
        throw crearError('No se puede eliminar: la red social tiene perfiles asociados', 409);
      }

      await this.#redSocialRepository.eliminar(redSocial.id);
    } catch (error) {
      registrarError('RedSocialService.eliminar', error);
      throw error;
    }
  }

  async #buscar(redSocial) {
    const fila = await this.#redSocialRepository.buscarPorId(redSocial.id);
    if (!fila) throw crearError('Red social no encontrada', 404);
    return this.#mapearFila(fila);
  }

  #mapearFila(fila) {
    return new RedSocial(fila.id, fila.nombre, fila.url);
  }
}

module.exports = { RedSocialService };
