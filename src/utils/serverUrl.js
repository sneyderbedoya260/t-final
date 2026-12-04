function normalizarUrlBase(host) {
  const valor = typeof host === 'string' ? host.trim().replace(/\/+$/, '') : '';
  if (!valor) return '';
  if (/^https?:\/\//i.test(valor)) return valor;

  const protocolo = /^localhost(?::\d+)?$/i.test(valor) ? 'http' : 'https';
  return `${protocolo}://${valor}`;
}

module.exports = { normalizarUrlBase };
