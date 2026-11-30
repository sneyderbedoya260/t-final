// Generador de PDF con el paquete npm pdfkit (instalado con npm install).
// Dibuja el reporte de personas con paginación "Página X de Y", tildes y eñes correctas.
const PDFDocument = require('pdfkit');
const { PassThrough } = require('stream');

function formatearFecha(fechaISO) {
  if (!fechaISO) return '—';
  const d = new Date(fechaISO);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('es-CO', {
    year: 'numeric', month: '2-digit', day: '2-digit'
  });
}

function fechaHoraGeneracion() {
  return new Date().toLocaleString('es-CO', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  });
}

function nombreArchivo() {
  const hoy = new Date().toISOString().slice(0, 10); // AAAA-MM-DD
  return `reporte_personas_${hoy}.pdf`;
}

const MARGEN = 50;
const ANCHO_USABLE = 595.28 - 2 * MARGEN; // A4 ancho menos márgenes
const TAM_TITULO = 16;
const TAM_SUBTITULO = 11;
const TAM_CUERPO = 9.5;
const ALTO_LINEA = 14;
const MARGEN_INFERIOR = 60;

// Dibuja el contenido de una página (cabecera + pies de página con paginación).
function dibujarPagina(doc, { correoSolicitante, paginaActual, totalPaginas }) {
  doc.fontSize(TAM_SUBTITULO).fillColor('#444444').font('Helvetica');
  doc.text('Reporte de Personal Registrado', MARGEN, 40, { width: ANCHO_USABLE, align: 'left' });
  doc.text(`Generado: ${fechaHoraGeneracion()}`, MARGEN, 56, { width: ANCHO_USABLE, align: 'left' });
  doc.text(`Solicitado por: ${correoSolicitante}`, MARGEN, 72, { width: ANCHO_USABLE, align: 'left' });

  // Pie de página con paginación "Página X de Y"
  doc.fontSize(8.5).fillColor('#888888').font('Helvetica');
  doc.text(
    `Página ${paginaActual} de ${totalPaginas}`,
    MARGEN,
    doc.page.height - 40,
    { width: ANCHO_USABLE, align: 'center' }
  );
}

// Escribe una persona y sus registros, controlando el salto de página.
function escribirPersona(doc, persona, indice, estado) {
  const espacioTelefonos = (persona.telefonos && persona.telefonos.length) ? persona.telefonos.length : 0;
  const espacioPerfiles = (persona.perfilesSociales && persona.perfilesSociales.length) ? persona.perfilesSociales.length : 0;
  const espacioNecesario = 110 + (espacioTelefonos + espacioPerfiles) * ALTO_LINEA + 30;

  if (doc.y + espacioNecesario > doc.page.height - MARGEN_INFERIOR) {
    doc.addPage();
    estado.paginaActual++;
    dibujarPagina(doc, {
      correoSolicitante: estado.correoSolicitante,
      paginaActual: estado.paginaActual,
      totalPaginas: estado.totalPaginas
    });
  }

  doc.fontSize(TAM_SUBTITULO).font('Helvetica-Bold').fillColor('#1a3c5a');
  doc.text(`${indice}. ${persona.nombreCompleto}`, MARGEN, undefined, { width: ANCHO_USABLE });

  doc.fontSize(TAM_CUERPO).font('Helvetica').fillColor('#000000');
  doc.text(
    `Fecha de nacimiento: ${formatearFecha(persona.fechaNacimiento)}   Edad: ${persona.edad ?? '—'}   Ciudad: ${persona.ciudadDomicilio}`,
    MARGEN, undefined, { width: ANCHO_USABLE }
  );

  // Teléfonos
  doc.font('Helvetica-Bold').text('Teléfonos:', MARGEN, undefined, { width: ANCHO_USABLE });
  if (!persona.telefonos || persona.telefonos.length === 0) {
    doc.font('Helvetica').text('Sin registros', MARGEN + 20, undefined, { width: ANCHO_USABLE });
  } else {
    doc.font('Helvetica');
    persona.telefonos.forEach(t => {
      const estadoTel = t.activo === 1 ? 'Activo' : 'Inactivo';
      doc.text(`• ${t.numeroTelefono} (${t.tipoTelefono}) - ${estadoTel}`, MARGEN + 20, undefined, { width: ANCHO_USABLE });
    });
  }
  doc.moveDown(0.25);

  // Perfiles sociales
  doc.font('Helvetica-Bold').text('Perfiles sociales:', MARGEN, undefined, { width: ANCHO_USABLE });
  if (!persona.perfilesSociales || persona.perfilesSociales.length === 0) {
    doc.font('Helvetica').text('Sin registros', MARGEN + 20, undefined, { width: ANCHO_USABLE });
  } else {
    doc.font('Helvetica');
    persona.perfilesSociales.forEach(p => {
      doc.text(`• ${p.redSocialNombre || 'Red social'}: ${p.urlPerfil || '—'}`, MARGEN + 20, undefined, { width: ANCHO_USABLE });
    });
  }
  doc.moveDown(1);
}

function generarReportePersonas({ personas, correoSolicitante }) {
  return new Promise((resolve, reject) => {
    try {
      // ---------- PASO 1: contar páginas ----------
      const docConteo = new PDFDocument({ size: 'A4', margin: MARGEN });
      let paginasConteo = 1;
      docConteo.on('page', () => { paginasConteo++; });

      docConteo.fontSize(TAM_TITULO).fillColor('#1a3c5a').font('Helvetica-Bold');
      docConteo.text('Reporte de Personal Registrado', MARGEN, 70, { width: ANCHO_USABLE, align: 'center' });
      docConteo.moveDown(0.5);

      docConteo.fontSize(TAM_SUBTITULO).fillColor('#333333').font('Helvetica');
      docConteo.text(`Fecha y hora de generación: ${fechaHoraGeneracion()}`, MARGEN, undefined, { width: ANCHO_USABLE });
      docConteo.text(`Correo de la cuenta que lo solicitó: ${correoSolicitante}`, MARGEN, undefined, { width: ANCHO_USABLE });
      docConteo.text(`Total de personas activas: ${personas ? personas.length : 0}`, MARGEN, undefined, { width: ANCHO_USABLE });
      docConteo.moveDown(1);

      const estado = {
        paginaActual: 1,
        totalPaginas: paginasConteo, // placeholder, se corrige tras el conteo
        correoSolicitante
      };

      if (!personas || personas.length === 0) {
        docConteo.fontSize(TAM_SUBTITULO).font('Helvetica-Oblique').fillColor('#666666');
        docConteo.text('No hay personas registradas activas.', MARGEN, undefined, { width: ANCHO_USABLE, align: 'center' });
      } else {
        personas.forEach((persona, indice) => {
          escribirPersona(docConteo, persona, indice + 1, estado);
        });
      }

      docConteo.end();
      const totalPaginas = paginasConteo;

      // ---------- PASO 2: generar PDF real con paginación completa ----------
      const chunks = [];
      const doc = new PDFDocument({ size: 'A4', margin: MARGEN });
      doc.on('data', chunk => chunks.push(chunk));

      estado.totalPaginas = totalPaginas;
      estado.paginaActual = 1;

      dibujarPagina(doc, {
        correoSolicitante,
        paginaActual: 1,
        totalPaginas
      });

      // Título y resumen (primera página)
      doc.fontSize(TAM_TITULO).fillColor('#1a3c5a').font('Helvetica-Bold');
      doc.text('Reporte de Personal Registrado', MARGEN, 100, { width: ANCHO_USABLE, align: 'center' });
      doc.moveDown(0.5);

      doc.fontSize(TAM_SUBTITULO).fillColor('#333333').font('Helvetica');
      doc.text(`Fecha y hora de generación: ${fechaHoraGeneracion()}`, MARGEN, undefined, { width: ANCHO_USABLE });
      doc.text(`Correo de la cuenta que lo solicitó: ${correoSolicitante}`, MARGEN, undefined, { width: ANCHO_USABLE });
      doc.text(`Total de personas activas: ${personas ? personas.length : 0}`, MARGEN, undefined, { width: ANCHO_USABLE });
      doc.moveDown(1);

      if (!personas || personas.length === 0) {
        doc.fontSize(TAM_SUBTITULO).font('Helvetica-Oblique').fillColor('#666666');
        doc.text('No hay personas registradas activas.', MARGEN, undefined, { width: ANCHO_USABLE, align: 'center' });
      } else {
        personas.forEach((persona, indice) => {
          escribirPersona(doc, persona, indice + 1, estado);
        });
      }

      doc.end();

      doc.on('end', () => {
        const buffer = Buffer.concat(chunks);
        const readable = new PassThrough();
        readable.end(buffer);
        resolve({ buffer, nombre: nombreArchivo() });
      });
      doc.on('error', reject);
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = {
  generarReportePersonas,
  formatearFecha,
  fechaHoraGeneracion,
  nombreArchivo
};
