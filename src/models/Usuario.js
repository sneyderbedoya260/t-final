// Clase de dominio que representa a un Usuario (persona) del sistema.
// Usa campos privados (#) para encapsular el estado y exponerlo solo a través de
// getters/setters que validan. La edad se calcula, no se toma del cliente.
const {
  textoRequerido,
  textoOpcional,
  enteroPositivo,
  indicador,
  fecha,
  exigir,
  correoValido,
  passwordValida,
  telefonoValido,
  tipoTelefonoValido,
  urlValida
} = require('../utils/sanitizers');
const { crearError } = require('../utils/helpers');

const TIPOS_TELEFONO = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

function aFechaDeCalendario(valor) {
  const partes = typeof valor === 'string' ? /^(\d{4})-(\d{2})-(\d{2})/.exec(valor) : null;
  return partes ? new Date(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3])) : new Date(valor);
}

class Usuario {
  #id = null;
  #primerNombre = null;
  #segundoNombre = null;
  #primerApellido = null;
  #segundoApellido = null;
  #fechaNacimiento = null;
  #ciudadDomicilio = null;
  #estado = null;
  #telefonos = [];
  #perfilesSociales = [];

  constructor(
    id,
    primerNombre,
    segundoNombre,
    primerApellido,
    segundoApellido,
    fechaNacimiento,
    ciudadDomicilio,
    estado = 1
  ) {
    if (id != null) this.id = id;
    if (primerNombre != null) this.primerNombre = primerNombre;
    this.segundoNombre = segundoNombre;
    if (primerApellido != null) this.primerApellido = primerApellido;
    this.segundoApellido = segundoApellido;
    if (fechaNacimiento != null) this.fechaNacimiento = fechaNacimiento;
    if (ciudadDomicilio != null) this.ciudadDomicilio = ciudadDomicilio;
    if (estado != null) this.estado = estado;
  }

  get id() { return this.#id; }
  set id(value) { this.#id = enteroPositivo(value, 'id'); }

  get primerNombre() { return this.#primerNombre; }
  set primerNombre(value) { this.#primerNombre = textoRequerido(value, 'primerNombre'); }

  get segundoNombre() { return this.#segundoNombre; }
  set segundoNombre(value) { this.#segundoNombre = textoOpcional(value, 'segundoNombre'); }

  get primerApellido() { return this.#primerApellido; }
  set primerApellido(value) { this.#primerApellido = textoRequerido(value, 'primerApellido'); }

  get segundoApellido() { return this.#segundoApellido; }
  set segundoApellido(value) { this.#segundoApellido = textoOpcional(value, 'segundoApellido'); }

  get fechaNacimiento() {
    return this.#fechaNacimiento instanceof Date ? new Date(this.#fechaNacimiento.getTime()) : this.#fechaNacimiento;
  }

  set fechaNacimiento(value) {
    const nueva = fecha(value, 'fechaNacimiento');
    const finDeHoy = new Date();
    finDeHoy.setHours(23, 59, 59, 999);
    if (aFechaDeCalendario(nueva) > finDeHoy) {
      throw crearError('El campo fechaNacimiento no puede ser una fecha futura', 400);
    }
    this.#fechaNacimiento = nueva;
  }

  // Edad calculada (solo lectura): nunca se toma de lo que envía el cliente.
  get edad() {
    return this.calcularEdad();
  }

  get ciudadDomicilio() { return this.#ciudadDomicilio; }
  set ciudadDomicilio(value) { this.#ciudadDomicilio = textoRequerido(value, 'ciudadDomicilio'); }

  get estado() { return this.#estado; }
  set estado(value) { this.#estado = indicador(value, 'estado'); }

  get telefonos() { return [...this.#telefonos]; }
  get perfilesSociales() { return [...this.#perfilesSociales]; }

  calcularEdad(hoy = new Date()) {
    if (this.#fechaNacimiento === null) return null;
    const nacimiento = aFechaDeCalendario(this.#fechaNacimiento);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const noHaCumplido =
      hoy.getMonth() < nacimiento.getMonth() ||
      (hoy.getMonth() === nacimiento.getMonth() && hoy.getDate() < nacimiento.getDate());
    if (noHaCumplido) edad -= 1;
    return edad;
  }

  validarIdentificador() { exigir(this.#id, 'id'); }

  validarDatos() {
    exigir(this.#primerNombre, 'primerNombre');
    exigir(this.#primerApellido, 'primerApellido');
    exigir(this.#fechaNacimiento, 'fechaNacimiento');
    exigir(this.#ciudadDomicilio, 'ciudadDomicilio');
  }

  getNombreCompleto() {
    return [this.#primerNombre, this.#segundoNombre, this.#primerApellido, this.#segundoApellido]
      .filter(Boolean)
      .join(' ');
  }

  agregarTelefono(telefono) { this.#telefonos.push(telefono); }
  agregarPerfilSocial(perfilSocial) { this.#perfilesSociales.push(perfilSocial); }

  toJSON() {
    return {
      id: this.#id,
      primerNombre: this.#primerNombre,
      segundoNombre: this.#segundoNombre,
      primerApellido: this.#primerApellido,
      segundoApellido: this.#segundoApellido,
      nombreCompleto: this.getNombreCompleto(),
      fechaNacimiento: this.fechaNacimiento,
      edad: this.edad,
      ciudadDomicilio: this.#ciudadDomicilio,
      estado: this.#estado,
      telefonos: this.#telefonos.map(t => t.toJSON()),
      perfilesSociales: this.#perfilesSociales.map(p => p.toJSON())
    };
  }
}

module.exports = { Usuario, TIPOS_TELEFONO };
