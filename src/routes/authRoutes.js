// Definición de rutas para el recurso /api/auth
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validarCon } = require('../middleware/validateInput');
const {
  validarRegistro,
  validarLogin,
  validarCodigoVerificacion,
  validarReenvioVerificacion,
  validarOauthToken
} = require('../utils/validators');
const authMiddleware = require('../middleware/authMiddleware');

// --- Ingreso por correo con verificación ---
router.post('/registro', validarCon(validarRegistro), authController.registrar);
router.post('/verificar', validarCon(validarCodigoVerificacion), authController.verificarCodigo);
router.get('/verificar', authController.verificarEnlace);
router.post('/reenviar-verificacion', validarCon(validarReenvioVerificacion), authController.reenviarVerificacion);
router.post('/login', validarCon(validarLogin), authController.login);

// --- OAuth 2.0 con Google ---
router.get('/google', authController.googleAuth);
router.get('/google/callback', authController.googleCallback);

// --- OAuth 2.0 con Facebook ---
router.get('/facebook', authController.facebookAuth);
router.get('/facebook/callback', authController.facebookCallback);

// --- Intercambio del código de un solo uso por el JWT ---
router.post('/oauth/token', validarCon(validarOauthToken), authController.oauthToken);

// --- Página de prueba del código OAuth (desde el navegador) ---
router.get('/oauth/resultado', authController.oauthResultado);

// --- Perfil de la cuenta (requiere token válido) ---
router.get('/perfil', authMiddleware.verificarToken, authController.perfil);

module.exports = router;
