// Patrón Fachada: un método generarReporte() que consulta, organiza y dibuja el PDF.
// Oculta la complejidad de llamar a gestión de personal, unir datos y generar el PDF.
const { obtener, conReintentos } = require('./gestionClient');
const { generarReportePersonas } = require('../utils/pdfGenerator');
const { crearError, registrarError } = require('../utils/helpers');
const environment = require('../config/environment');

// Cliente de gestión con reintentos (Decorator aplicado a la función base obtener).
const obtenerConReintentos = conReintentos(obtener, 3);

class ReporteFacade {
  async generarReportePersonas(token, correoSolicitante) {
    try {
      const urlGestion = `${environment.gestion.url.replace(/\/$/, '')}/api/usuarios/completo`;

      // 1. Consultar a gestión de personal por HTTPS, reenviando el token del usuario.
      let personas;
      try {
        personas = await obtenerConReintentos(urlGestion, token);
      } catch (error) {
        registrarError('ReporteFacade.generarReportePersonas.gestion', error);
        // Si gestión no responde: 502 o 503 con JSON, nunca un PDF incompleto.
        const statusCode = error.statusCode || 502;
        throw crearError(`El servicio de gestión de personal no respondió: ${error.message}`, statusCode);
      }

      if (!Array.isArray(personas)) {
        throw crearError('El servicio de gestión devolvió datos inválidos', 502);
      }

      // 2. Organizar los datos: personas con teléfonos y perfiles ya vienen unidos.
      const personasParaReporte = personas.map(p => ({
        nombreCompleto: p.nombreCompleto || `${p.primerNombre || ''} ${p.primerApellido || ''}`.trim(),
        fechaNacimiento: p.fechaNacimiento,
        edad: p.edad,
        ciudadDomicilio: p.ciudadDomicilio,
        telefonos: p.telefonos || [],
        perfilesSociales: p.perfilesSociales || []
      }));

      // 3. Dibujar el PDF (Fachada delega en el generador).
      const { buffer, nombre } = await generarReportePersonas({
        personas: personasParaReporte,
        correoSolicitante,
        total: personasParaReporte.length
      });

      return { buffer, nombre };
    } catch (error) {
      registrarError('ReporteFacade.generarReportePersonas', error);
      throw error;
    }
  }
}

module.exports = { ReporteFacade };
