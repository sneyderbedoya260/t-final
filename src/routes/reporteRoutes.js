// Definición de rutas para el recurso /api/reportes (exige token válido).
const express = require('express');
const router = express.Router();
const reporteController = require('../controllers/reporteController');
const { verificarToken } = require('../middleware/authMiddleware');

router.use(verificarToken);

router.get('/personas', reporteController.generarReportePersonas);

module.exports = router;
