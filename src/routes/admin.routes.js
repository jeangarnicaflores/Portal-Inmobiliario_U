const { Router } = require('express');

const {
    createModerator,
    getModerator,
    getModerators,
    updateModerator,
    deleteModerator
} = require('../controllers/admin.controller');

const validateToken = require('../middlewares/validateToken');
const verifyRole = require('../middlewares/verifyRole');

const router = Router();

router.use(validateToken);
router.use(verifyRole('Admin'));

router.get('/moderators', getModerators);
router.get('/moderators/:id', getModerator);
router.post('/moderators', createModerator);
router.patch('/moderators/:id', updateModerator);
router.delete('/moderators/:id', deleteModerator);

module.exports = router;
