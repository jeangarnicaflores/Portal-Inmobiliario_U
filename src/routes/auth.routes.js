// empezamos para la corta N°2
const { Router } = require('express');
const { body } = require('express-validator');
const { registerClient, login } = require('../controllers/auth.controller');
const validateFields = require('../middlewares/validateFields');

const router = Router();

// Registro para clientes.
router.post(
    '/register',
    [
        body('name').notEmpty().withMessage('name es obligatorio'),
        body('lastName').notEmpty().withMessage('lastName es obligatorio'),
        body('email').isEmail().withMessage('email inválido'),
        body('rut').notEmpty().withMessage('rut es obligatorio'),
        body('password').isLength({ min: 8 }).withMessage('password mínimo 8 caracteres'),
        validateFields
    ],
    registerClient
);

// Login para cualquier rol activo del sistema.
router.post(
    '/login',
    [
        body('email').isEmail().withMessage('email inválido'),
        body('password').notEmpty().withMessage('password es obligatorio'),
        validateFields
    ],
    login
);

module.exports = router;
