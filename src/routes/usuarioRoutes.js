// Definición de rutas para el recurso /api/usuarios (todas exigen token válido).
const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');
const { validarCon } = require('../middleware/validateInput');
const { verificarToken } = require('../middleware/authMiddleware');
const { validarUsuario } = require('../utils/validators');

router.use(verificarToken);

router.get('/', usuarioController.listar);
router.get('/completo', usuarioController.listarCompleto);
router.get('/:id', usuarioController.obtener);
router.post('/', validarCon(validarUsuario), usuarioController.crear);
router.put('/:id', validarCon(validarUsuario), usuarioController.actualizar);
router.delete('/:id', usuarioController.eliminar);

module.exports = router;
