const { Router } = require('express');

const {
    createAccountDeletionRequest,
    getAccountDeletionRequests,
    updateAccountDeletionRequest
} = require('../controllers/accountDeletion.controller');

const validateToken = require('../middlewares/validateToken');
const verifyRole = require('../middlewares/verifyRole');

const router = Router();

router.post('/', createAccountDeletionRequest);
router.get('/', validateToken, verifyRole('Admin'), getAccountDeletionRequests);
router.patch('/:id', validateToken, verifyRole('Admin'), updateAccountDeletionRequest);

module.exports = router;
