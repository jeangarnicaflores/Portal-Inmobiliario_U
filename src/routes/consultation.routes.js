const { Router } = require('express');

const {
    getConsultations,
    getConsultationById,
    createConsultation,
    respondConsultation,
    updateConsultationStatus
} = require('../controllers/consultation.controller');

const validateToken = require('../middlewares/validateToken');
const verifyRole = require('../middlewares/verifyRole');

const router = Router();

router.use(validateToken);

router.get('/', verifyRole('Admin', 'Moderator', 'Agent', 'Client'), getConsultations);
router.get('/:id', verifyRole('Admin', 'Moderator', 'Agent', 'Client'), getConsultationById);
router.post('/', verifyRole('Client'), createConsultation);
router.patch('/:id/respond', verifyRole('Admin', 'Moderator', 'Agent'), respondConsultation);
router.patch('/:id/status', verifyRole('Admin', 'Moderator', 'Agent', 'Client'), updateConsultationStatus);

module.exports = router;
