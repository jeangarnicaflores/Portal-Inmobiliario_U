const { Router } = require('express');

const {
    createAgency,
    getAgencies,
    getAgencyById,
    updateAgency,
    deleteAgency
} = require('../controllers/agency.controller');

const validateToken = require('../middlewares/validateToken');
const verifyRole = require('../middlewares/verifyRole');

const router = Router();

router.use(validateToken);

router.get('/', verifyRole('Admin', 'Moderator'), getAgencies);
router.get('/:id', verifyRole('Admin', 'Moderator'), getAgencyById);
router.post('/', verifyRole('Admin'), createAgency);
router.put('/:id', verifyRole('Admin'), updateAgency);
router.delete('/:id', verifyRole('Admin'), deleteAgency);

module.exports = router;
