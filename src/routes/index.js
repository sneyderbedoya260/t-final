// Agrupa todas las rutas de la API bajo un único router.
const express = require('express');
const router = express.Router();

const reporteRoutes = require('./reporteRoutes');

router.use('/reportes', reporteRoutes);

module.exports = router;
