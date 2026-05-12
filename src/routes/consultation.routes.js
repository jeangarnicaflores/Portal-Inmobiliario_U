// empezamos para la corta N°2
const { Router } = require('express');
const { body, param } = require('express-validator');
const {
    createConsultation,
    getConsultations,
    getConsultationById,
    replyConsultation,
    updateConsultationStatus
} = require('../controllers/consultation.controller');
const validateToken = require('../middlewares/validateToken');
const verifyRole = require('../middlewares/verifyRole');
const validateFields = require('../middlewares/validateFields');

const router = Router();

// Crear consulta (solo cliente).
router.post(
    '/',
    [
        validateToken,
        verifyRole('Client'),
        body('propertyId').isInt({ min: 1 }).withMessage('propertyId inválido'),
        body('message').notEmpty().withMessage('message es obligatorio'),
        validateFields
    ],
    createConsultation
);

//  Listar consultas mediante el  rol del usuario.
router.get('/', [validateToken, verifyRole('Admin', 'Moderator', 'Agent', 'Client')], getConsultations);

// Obtener detalle de consulta por id.
router.get(
    '/:id',
    [validateToken, verifyRole('Admin', 'Moderator', 'Agent', 'Client'), param('id').isInt({ min: 1 }), validateFields],
    getConsultationById
);

// Responder consulta todos los roles excepto cliente.
router.patch(
    '/:id/reply',
    [
        validateToken,
        verifyRole('Admin', 'Moderator', 'Agent'),
        param('id').isInt({ min: 1 }),
        body('response').notEmpty().withMessage('response es obligatorio'),
        validateFields
    ],
    replyConsultation
);

// Cambiar estado de consulta todos los roles excepto cliente.
router.patch(
    '/:id/status',
    [
        validateToken,
        verifyRole('Admin', 'Moderator', 'Agent'),
        param('id').isInt({ min: 1 }),
        body('status').isIn(['pending', 'responded', 'closed']).withMessage('status inválido'),
        validateFields
    ],
    updateConsultationStatus
);

module.exports = router;
