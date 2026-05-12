// empezamos para la corta N°2
const { Router } = require('express');
const { body, param } = require('express-validator');
const {
    createAgency,
    getAgencies,
    getAgencyById,
    updateAgency,
    deactivateAgency
} = require('../controllers/agency.controller');
const validateToken = require('../middlewares/validateToken');
const verifyRole = require('../middlewares/verifyRole');
const validateFields = require('../middlewares/validateFields');

const router = Router();

// Crear para agencia (Admin).
router.post(
    '/',
    [
        validateToken,
        verifyRole('Admin'),
        body('name').notEmpty().withMessage('name es obligatorio'),
        validateFields
    ],
    createAgency
);

// Listar agencias para todo los roles activos.
router.get('/', validateToken, verifyRole('Admin', 'Moderator', 'Agent', 'Client'), getAgencies);

// Obtener detalle de agencia.
router.get(
    '/:id',
    [validateToken, verifyRole('Admin', 'Moderator', 'Agent', 'Client'), param('id').isInt(), validateFields],
    getAgencyById
);

// Editar agencia.
router.patch(
    '/:id',
    [validateToken, verifyRole('Admin', 'Moderator'), param('id').isInt(), validateFields],
    updateAgency
);

// Desactivar agencia // nota preguntar si hay que crear un habiliar agencia o solo desactivar.
router.patch(
    '/:id/deactivate',
    [validateToken, verifyRole('Admin', 'Moderator'), param('id').isInt(), validateFields],
    deactivateAgency
);

module.exports = router;
