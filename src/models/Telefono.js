// Clase de dominio que representa un teléfono asociado a un Usuario.
const { Usuario } = require('./Usuario');
const {
  textoRequerido,
  enteroPositivo,
  indicador,
  exigir,
  telefonoValido,
  tipoTelefonoValido
} = require('../utils/sanitizers');
const { crearError } = require('../utils/helpers');

class Telefono {
  #id = null;
  #numeroTelefono = null;
  #tipoTelefono = null;
  #usuario = null;
  #activo = null;

  constructor(id, numeroTelefono, tipoTelefono, usuario, activo = 1) {
    if (id != null) this.id = id;
    if (numeroTelefono != null) this.numeroTelefono = numeroTelefono;
    if (tipoTelefono != null) this.tipoTelefono = tipoTelefono;
    if (usuario != null) this.usuario = usuario;
    if (activo != null) this.activo = activo;
  }

  get id() { return this.#id; }
  set id(value) { this.#id = enteroPositivo(value, 'id'); }

  get numeroTelefono() { return this.#numeroTelefono; }
  set numeroTelefono(value) {
    this.#numeroTelefono = textoRequerido(value, 'numeroTelefono');
    telefonoValido(this.#numeroTelefono, 'numeroTelefono');
  }

  get tipoTelefono() { return this.#tipoTelefono; }
  set tipoTelefono(value) {
    this.#tipoTelefono = textoRequerido(value, 'tipoTelefono');
    tipoTelefonoValido(this.#tipoTelefono, 'tipoTelefono');
  }

  get usuario() { return this.#usuario; }
  set usuario(value) {
    this.#usuario = value instanceof Usuario ? value : enteroPositivo(value, 'usuarioId');
  }

  get activo() { return this.#activo; }
  set activo(value) { this.#activo = indicador(value, 'activo'); }

  esActivo() { return this.#activo === 1; }

  validarIdentificador() { exigir(this.#id, 'id'); }
  validarUsuario() { exigir(this.#usuario, 'usuarioId'); }

  validarDatos() {
    exigir(this.#numeroTelefono, 'numeroTelefono');
    exigir(this.#tipoTelefono, 'tipoTelefono');
    this.validarUsuario();
  }

  toJSON() {
    return {
      id: this.#id,
      numeroTelefono: this.#numeroTelefono,
      tipoTelefono: this.#tipoTelefono,
      usuarioId: this.#usuario?.id ?? this.#usuario ?? null,
      activo: this.#activo
    };
  }
}

module.exports = Telefono;
