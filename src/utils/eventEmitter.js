// Patrón Observer: registro de eventos.
// Permite que varios observadores reaccionen a un mismo suceso sin acoplarlos.
// Se usa para disparar el correo de verificación cuando se registra una cuenta.
const EventEmitter = require('events');

class AppEventEmitter extends EventEmitter {}

const eventEmitter = new AppEventEmitter();

// Nombre del evento: cuenta registrada (pendiente de verificación).
const EVENT_CUENTA_REGISTRADA = 'cuenta.registrada';

module.exports = { eventEmitter, EVENT_CUENTA_REGISTRADA };
