// Definición de rutas para el recurso /api/perfiles-sociales (todas exigen token válido).
const express = require('express');
const router = express.Router();
const perfilSocialController = require('../controllers/perfilSocialController');
const { validarCon } = require('../middleware/validateInput');
const { verificarToken } = require('../middleware/authMiddleware');
const { validarPerfilSocial } = require('../utils/validators');

router.use(verificarToken);

router.get('/', perfilSocialController.listar);
router.get('/usuario/:usuarioId', perfilSocialController.listarPorUsuario);
router.post('/', validarCon(validarPerfilSocial), perfilSocialController.crear);
router.put('/:redSocialId/:usuarioId', perfilSocialController.actualizar);
router.delete('/:redSocialId/:usuarioId', perfilSocialController.eliminar);

module.exports = router;
