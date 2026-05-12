// empezamos para la corta N°2 y clases 
const { Router } = require('express');
const { body, param } = require('express-validator');
const {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deactivateUser
} = require('../controllers/user.controller');
const validateToken = require('../middlewares/validateToken');
const verifyRole = require('../middlewares/verifyRole');
const validateFields = require('../middlewares/validateFields');

const router = Router();

// Lista de usuarios visible para admin y moderator.
router.get('/', validateToken, verifyRole('Admin', 'Moderator'), getUsers);

// Crear usuario administrativo/operativo por admin o moderator.
router.post(
    '/',
    [
        validateToken,
        verifyRole('Admin', 'Moderator'),
        body('name').notEmpty().withMessage('name es obligatorio'),
        body('lastName').notEmpty().withMessage('lastName es obligatorio'),
        body('email').isEmail().withMessage('email inválido'),
        body('rut').notEmpty().withMessage('rut es obligatorio'),
        body('password').isLength({ min: 8 }).withMessage('password mínimo 8 caracteres'),
        validateFields
    ],
    createUser
);

// Obtiene detalle de usuario por id.
router.get(
    '/:id',
    [validateToken, param('id').isInt().withMessage('id inválido'), validateFields],
    getUserById
);

// Actualiza datos de usuario.
router.patch(
    '/:id',
    [validateToken, param('id').isInt().withMessage('id inválido'), validateFields],
    updateUser
);

// Desactivación lógica de usuario.
router.patch(
    '/:id/deactivate',
    [validateToken, verifyRole('Admin', 'Moderator'), param('id').isInt().withMessage('id inválido'), validateFields],
    deactivateUser
);

module.exports = router;
