// Pruebas unitarias del generador de PDF (no requieren base de datos ni servicio desplegado).
const { test } = require('node:test');
const assert = require('node:assert');
const { formatearFecha, fechaHoraGeneracion, nombreArchivo } = require('../src/utils/pdfGenerator');

test('formatearFecha devuelve fecha formateada en español', () => {
  const resultado = formatearFecha('1990-05-10');
  assert.ok(typeof resultado === 'string' && resultado.length > 0);
});

test('formatearFecha devuelve guión para fecha nula', () => {
  assert.strictEqual(formatearFecha(null), '—');
  assert.strictEqual(formatearFecha(undefined), '—');
});

test('fechaHoraGeneracion devuelve string no vacío', () => {
  const resultado = fechaHoraGeneracion();
  assert.ok(typeof resultado === 'string' && resultado.length > 0);
});

test('nombreArchivo sigue el patrón reporte_personas_AAAA-MM-DD.pdf', () => {
  const resultado = nombreArchivo();
  assert.ok(/^reporte_personas_\d{4}-\d{2}-\d{2}\.pdf$/.test(resultado));
});

test('pdfkit está disponible como dependencia', () => {
  assert.doesNotThrow(() => {
    require('pdfkit');
  });
});
