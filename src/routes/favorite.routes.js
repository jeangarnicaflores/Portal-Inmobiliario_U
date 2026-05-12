// empezamos para la corta N°2
const { Router } = require('express');
const { body, param } = require('express-validator');
const { createFavorite, getFavorites, deleteFavorite } = require('../controllers/favorite.controller');
const validateToken = require('../middlewares/validateToken');
const verifyRole = require('../middlewares/verifyRole');
const validateFields = require('../middlewares/validateFields');

const router = Router();

// Agrega propiedad a favoritos del cliente.  //Middleware en orden si todo ejecuta bn (agrega favorito).
router.post(
    '/',
    [
        validateToken,
        verifyRole('Client'),
        body('propertyId').isInt({ min: 1 }).withMessage('propertyId inválido'),
        validateFields
    ],
    createFavorite
);

// Lista favoritos del cliente autenticado. 
router.get('/', [validateToken, verifyRole('Client')], getFavorites);

// Elimina favorito propio. //Middleware en orden si todo ejecuta bn (elimina favorito).
router.delete(
    '/:id',
    [validateToken, verifyRole('Client'), param('id').isInt({ min: 1 }).withMessage('id inválido'), validateFields],
    deleteFavorite
);

module.exports = router;
