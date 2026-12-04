function crearConfiguracionSsl(ssl, ca) {
  if (ssl === 'false') return false;
  if (typeof ca === 'string' && ca.trim()) {
    return { ca: ca.trim(), rejectUnauthorized: true };
  }
  return true;
}

module.exports = { crearConfiguracionSsl };
