// Controlador de reportes: traduce la petición HTTP en una llamada al Fachada de reportes.
const { ReporteFacade } = require('../services/reporteFacade');
const reporteFacade = new ReporteFacade();

async function generarReportePersonas(req, res, next) {
  try {
    const token = req.headers.authorization && req.headers.authorization.startsWith('Bearer ')
      ? req.headers.authorization.slice(7).trim()
      : null;

    const { buffer, nombre } = await reporteFacade.generarReportePersonas(token, req.cuenta.correo);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}"`);
    res.status(200).send(buffer);
  } catch (error) {
    next(error);
  }
}

module.exports = { generarReportePersonas };
