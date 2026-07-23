const { Router } = require('express');

const {
    getFavorites,
    addFavorite,
    removeFavorite
} = require('../controllers/favorite.controller');

const validateToken = require('../middlewares/validateToken');
const verifyRole = require('../middlewares/verifyRole');

const router = Router();

router.use(validateToken);

router.get('/', verifyRole('Client', 'Admin'), getFavorites);
router.post('/', verifyRole('Client'), addFavorite);
router.delete('/:propertyId', verifyRole('Client'), removeFavorite);

module.exports = router;
