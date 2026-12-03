// Script para generar el reporte de ejemplo (docs/reporte_ejemplo.pdf)
// Usa los mismos datos ficticios del esquema personal_management
// y el paquete npm pdfkit (misma librería que usa srv-reportes en producción).
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const personas = [
  {
    nombreCompleto: 'María Elena Gómez Díaz',
    fechaNacimiento: '1988-03-14',
    edad: 38,
    ciudadDomicilio: 'Bogotá',
    telefonos: [
      { numeroTelefono: '3001234567', tipoTelefono: 'Celular', activo: 1 },
      { numeroTelefono: '6012345678', tipoTelefono: 'Fijo', activo: 1 }
    ],
    perfilesSociales: [
      { redSocialNombre: 'Facebook', urlPerfil: 'https://facebook.com/maria.gomez' },
      { redSocialNombre: 'Instagram', urlPerfil: 'https://instagram.com/maria_gomez' }
    ]
  },
  {
    nombreCompleto: 'Carlos Andrés Ramírez Santos',
    fechaNacimiento: '1992-07-22',
    edad: 34,
    ciudadDomicilio: 'Medellín',
    telefonos: [
      { numeroTelefono: '3049876543', tipoTelefono: 'Celular', activo: 1 }
    ],
    perfilesSociales: [
      { redSocialNombre: 'LinkedIn', urlPerfil: 'https://linkedin.com/in/carlos-ramirez' }
    ]
  },
  {
    nombreCompleto: 'Ana Lucía Martínez Rojas',
    fechaNacimiento: '1995-11-05',
    edad: 30,
    ciudadDomicilio: 'Cali',
    telefonos: [
      { numeroTelefono: '3105551234', tipoTelefono: 'Celular', activo: 1 }
    ],
    perfilesSociales: [
      { redSocialNombre: 'Instagram', urlPerfil: 'https://instagram.com/ana.lucia' }
    ]
  },
  {
    nombreCompleto: 'Luis Fernández Mora',
    fechaNacimiento: '1985-01-30',
    edad: 41,
    ciudadDomicilio: 'Barranquilla',
    telefonos: [
      { numeroTelefono: '6052223334', tipoTelefono: 'Trabajo', activo: 1 },
      { numeroTelefono: '3158887776', tipoTelefono: 'Otro', activo: 0 }
    ],
    perfilesSociales: []
  }
];

const correoSolicitante = 'aprendiz.sena@example.com';
const total = personas.length;

function formatearFecha(fechaISO) {
  if (!fechaISO) return '—';
  const d = new Date(fechaISO);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('es-CO', { year: 'numeric', month: '2-digit', day: '2-digit' });
}

function fechaHoraGeneracion() {
  return new Date().toLocaleString('es-CO', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  });
}

const MARGEN = 50;
const ANCHO_USABLE = 595.28 - 2 * MARGEN;
const TAM_TITULO = 16;
const TAM_SUBTITULO = 11;
const TAM_CUERPO = 9.5;
const ALTO_LINEA = 14;
const MARGEN_INFERIOR = 60;

const doc = new PDFDocument({ size: 'A4', margin: MARGEN });
const outputPath = path.join(__dirname, 'docs', 'reporte_ejemplo.pdf');

// Asegurar carpeta docs/
if (!fs.existsSync(path.join(__dirname, 'docs'))) {
  fs.mkdirSync(path.join(__dirname, 'docs'), { recursive: true });
}

doc.pipe(fs.createWriteStream(outputPath));

let paginaActual = 1;
const totalPaginas = 1; // Se ajusta si hay más páginas

function dibujarCabecera() {
  doc.fontSize(TAM_SUBTITULO).fillColor('#444444').font('Helvetica');
  doc.text('Reporte de Personal Registrado', MARGEN, 40, { width: ANCHO_USABLE, align: 'left' });
  doc.text(`Generado: ${fechaHoraGeneracion()}`, MARGEN, 56, { width: ANCHO_USABLE, align: 'left' });
  doc.text(`Solicitado por: ${correoSolicitante}`, MARGEN, 72, { width: ANCHO_USABLE, align: 'left' });
  doc.fontSize(8.5).fillColor('#888888').font('Helvetica');
  doc.text(`Página ${paginaActual} de ${totalPaginas}`, MARGEN, doc.page.height - 40, { width: ANCHO_USABLE, align: 'center' });
}

function escribirPersona(persona, indice) {
  const espacioTel = persona.telefonos ? persona.telefonos.length : 0;
  const espacioPerf = persona.perfilesSociales ? persona.perfilesSociales.length : 0;
  const espacioNecesario = 110 + (espacioTel + espacioPerf) * ALTO_LINEA + 30;

  if (doc.y + espacioNecesario > doc.page.height - MARGEN_INFERIOR) {
    doc.addPage();
    paginaActual++;
    dibujarCabecera();
  }

  doc.fontSize(TAM_SUBTITULO).font('Helvetica-Bold').fillColor('#1a3c5a');
  doc.text(`${indice}. ${persona.nombreCompleto}`, MARGEN, undefined, { width: ANCHO_USABLE });

  doc.fontSize(TAM_CUERPO).font('Helvetica').fillColor('#000000');
  doc.text(
    `Fecha de nacimiento: ${formatearFecha(persona.fechaNacimiento)}   Edad: ${persona.edad ?? '—'}   Ciudad: ${persona.ciudadDomicilio}`,
    MARGEN, undefined, { width: ANCHO_USABLE }
  );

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

// Cabecera primera página
dibujarCabecera();

doc.fontSize(TAM_TITULO).fillColor('#1a3c5a').font('Helvetica-Bold');
doc.text('Reporte de Personal Registrado', MARGEN, 100, { width: ANCHO_USABLE, align: 'center' });
doc.moveDown(0.5);

doc.fontSize(TAM_SUBTITULO).fillColor('#333333').font('Helvetica');
doc.text(`Fecha y hora de generación: ${fechaHoraGeneracion()}`, MARGEN, undefined, { width: ANCHO_USABLE });
doc.text(`Correo de la cuenta que lo solicitó: ${correoSolicitante}`, MARGEN, undefined, { width: ANCHO_USABLE });
doc.text(`Total de personas activas: ${total}`, MARGEN, undefined, { width: ANCHO_USABLE });
doc.moveDown(1);

personas.forEach((persona, indice) => {
  escribirPersona(persona, indice + 1);
});

doc.end();

doc.on('finish', () => {
  console.log(`PDF generado exitosamente: ${outputPath}`);
});

doc.on('error', (err) => {
  console.error('Error generando PDF:', err);
});
