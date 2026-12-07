// Clase de dominio que representa el perfil de un Usuario en una Red Social específica.
// Tabla intermedia (N:M) con llave primaria compuesta (red_social_id, usuario_id).
const RedSocial = require('./RedSocial');
const { Usuario } = require('./Usuario');
const { textoOpcional, enteroPositivo, exigir, urlValida } = require('../utils/sanitizers');
const { crearError } = require('../utils/helpers');

class PerfilSocial {
  #redSocial = null;
  #usuario = null;
  #urlPerfil = null;

  constructor(redSocial, usuario, urlPerfil) {
    if (redSocial != null) this.redSocial = redSocial;
    if (usuario != null) this.usuario = usuario;
    this.urlPerfil = urlPerfil;
  }

  get redSocial() { return this.#redSocial; }
  set redSocial(value) {
    this.#redSocial = value instanceof RedSocial ? value : enteroPositivo(value, 'redSocialId');
  }

  get usuario() { return this.#usuario; }
  set usuario(value) {
    this.#usuario = value instanceof Usuario ? value : enteroPositivo(value, 'usuarioId');
  }

  get urlPerfil() { return this.#urlPerfil; }
  set urlPerfil(value) {
    if (value !== undefined && value !== null && value !== '') {
      urlValida(value, 'urlPerfil');
    }
    this.#urlPerfil = textoOpcional(value, 'urlPerfil');
  }

  validarIdentificador() {
    exigir(this.#redSocial, 'redSocialId');
    exigir(this.#usuario, 'usuarioId');
  }

  toJSON() {
    return {
      redSocialId: this.#redSocial?.id ?? this.#redSocial ?? null,
      usuarioId: this.#usuario?.id ?? this.#usuario ?? null,
      urlPerfil: this.#urlPerfil,
      redSocial: this.#redSocial && typeof this.#redSocial === 'object' ? this.#redSocial.toJSON() : undefined,
      usuario: this.#usuario && typeof this.#usuario === 'object' ? this.#usuario.getNombreCompleto?.() : undefined
    };
  }
}

module.exports = PerfilSocial;
