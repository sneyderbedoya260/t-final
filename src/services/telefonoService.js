// Capa de servicios: lógica de negocio y persistencia de Teléfono.
const { TelefonoRepository } = require('../repositories/telefonoRepository');
const Telefono = require('../models/Telefono');
const { crearError, registrarError } = require('../utils/helpers');

class TelefonoService {
  #telefonoRepository;

  constructor() {
    this.#telefonoRepository = new TelefonoRepository();
  }

  async listar() {
    try {
      const filas = await this.#telefonoRepository.listar();
      return filas.map(fila => this.#mapearFila(fila));
    } catch (error) {
      registrarError('TelefonoService.listar', error);
      throw error;
    }
  }

  async listarPorUsuario(usuarioId) {
    try {
      const filas = await this.#telefonoRepository.listarPorUsuario(usuarioId);
      return filas.map(fila => this.#mapearFila(fila));
    } catch (error) {
      registrarError('TelefonoService.listarPorUsuario', error);
      throw error;
    }
  }

  async crear(datos) {
    try {
      const entrada = datos ?? {};
      const telefono = new Telefono(
        null,
        entrada.numeroTelefono,
        entrada.tipoTelefono,
        entrada.usuarioId,
        entrada.activo ?? 1
      );
      telefono.validarDatos();

      const resultado = await this.#telefonoRepository.insertar(telefono);
      telefono.id = resultado.id;
      return await this.#buscar(telefono);
    } catch (error) {
      registrarError('TelefonoService.crear', error);
      throw error;
    }
  }

  async actualizar(id, datos) {
    try {
      const entrada = datos ?? {};
      const telefono = new Telefono(
        id,
        entrada.numeroTelefono,
        entrada.tipoTelefono,
        entrada.usuarioId,
        entrada.activo ?? 1
      );
      telefono.validarIdentificador();
      telefono.validarDatos();
      await this.#buscar(telefono); // 404 si no existe

      await this.#telefonoRepository.actualizar(telefono.id, telefono);
      return await this.#buscar(telefono);
    } catch (error) {
      registrarError('TelefonoService.actualizar', error);
      throw error;
    }
  }

  async eliminar(id) {
    try {
      const telefono = new Telefono(id);
      telefono.validarIdentificador();
      await this.#buscar(telefono); // 404 si no existe
      await this.#telefonoRepository.eliminar(telefono.id);
    } catch (error) {
      registrarError('TelefonoService.eliminar', error);
      throw error;
    }
  }

  async #buscar(telefono) {
    const fila = await this.#telefonoRepository.buscarPorId(telefono.id);
    if (!fila) throw crearError('Teléfono no encontrado', 404);
    return this.#mapearFila(fila);
  }

  #mapearFila(fila) {
    return new Telefono(fila.id, fila.numero_telefono, fila.tipo_telefono, fila.usuario_id, fila.activo);
  }
}

module.exports = { TelefonoService };
