const { Router } = require('express');

const {
    createProperty,
    getProperties,
    getPropertyById,
    updateProperty,
    deleteProperty
} = require('../controllers/property.controller');

const validateToken = require('../middlewares/validateToken');
const verifyRole = require('../middlewares/verifyRole');

const router = Router();

router.post('/', validateToken, verifyRole('Admin', 'Moderator', 'Agent'), createProperty);
router.get('/', getProperties);
router.get('/:id', getPropertyById);
router.put('/:id', validateToken, verifyRole('Admin', 'Moderator', 'Agent'), updateProperty);
router.delete('/:id', validateToken, verifyRole('Admin', 'Moderator', 'Agent'), deleteProperty);

module.exports = router;
