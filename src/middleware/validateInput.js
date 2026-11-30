// Middleware "fábrica": valida req.body con una función validadora.
// Si hay errores, responde 400 con detalle de campos.
function validarCon(funcionValidadora) {
  return (req, res, next) => {
    const errores = funcionValidadora(req.body || {});

    if (errores.length > 0) {
      return res.status(400).json({ error: 'Datos inválidos', detalles: errores });
    }

    next();
  };
}

module.exports = { validarCon };
