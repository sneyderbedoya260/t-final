// Clase de dominio que representa una Red Social del catálogo.
const { textoRequerido, enteroPositivo, exigir, urlValida } = require('../utils/sanitizers');
const { crearError } = require('../utils/helpers');

class RedSocial {
  #id = null;
  #nombre = null;
  #url = null;

  constructor(id, nombre, url) {
    if (id != null) this.id = id;
    if (nombre != null) this.nombre = nombre;
    if (url != null) this.url = url;
  }

  get id() { return this.#id; }
  set id(value) { this.#id = enteroPositivo(value, 'id'); }

  get nombre() { return this.#nombre; }
  set nombre(value) { this.#nombre = textoRequerido(value, 'nombre'); }

  get url() { return this.#url; }
  set url(value) {
    this.#url = textoRequerido(value, 'url');
    urlValida(this.#url, 'url');
  }

  validarIdentificador() { exigir(this.#id, 'id'); }
  validarDatos() { exigir(this.#nombre, 'nombre'); exigir(this.#url, 'url'); }

  toJSON() {
    return { id: this.#id, nombre: this.#nombre, url: this.#url };
  }
}

module.exports = RedSocial;
