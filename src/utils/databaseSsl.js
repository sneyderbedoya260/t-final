function crearConfiguracionSsl(host, ca) {
  const config = {
    servername: host.replace(/\.$/, ''),
    rejectUnauthorized: true
  };

  if (typeof ca === 'string' && ca.trim()) {
    config.ca = ca.trim();
  }

  return config;
}

module.exports = { crearConfiguracionSsl };
