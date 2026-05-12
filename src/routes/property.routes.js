// empezamos para la corta N°2
const { Router } = require('express');
const { body, param } = require('express-validator');
const {
    createProperty,
    getProperties,
    getPropertyById,
    updateProperty,
    deactivateProperty
} = require('../controllers/property.controller');
const validateToken = require('../middlewares/validateToken');
const verifyRole = require('../middlewares/verifyRole');
const validateFields = require('../middlewares/validateFields');

const router = Router();

//  Crear propiedad por todos lo roles excepto cliente. //Middleware en orden si todo ejecuta bn (crea propiedad).
router.post(
    '/',
    [
        validateToken,
        verifyRole('Admin', 'Moderator', 'Agent'),
        body('title').notEmpty().withMessage('title es obligatorio'),
        body('description').notEmpty().withMessage('description es obligatorio'),
        body('address').notEmpty().withMessage('address es obligatorio'),
        body('county').notEmpty().withMessage('county es obligatorio'),
        body('city').notEmpty().withMessage('city es obligatorio'),
        body('region').notEmpty().withMessage('region es obligatorio'),
        body('operationType').isIn(['sale', 'rental']).withMessage('operationType inválido'),
        body('typeId').isInt({ min: 1 }).withMessage('typeId inválido'),
        validateFields
    ],
    createProperty
);
// ojo Si alguna validación falla, responde 400 antes del controlador. 

// Listado público de propiedades activas. // Solo devuelve solo propiedades activas.
router.get('/', getProperties);

//  Detalle público de propiedad activa. // Solo devuelve propiedad activa, si no existe o está inactiva responde 404.  
router.get('/:id', [param('id').isInt({ min: 1 }).withMessage('id inválido'), validateFields], getPropertyById);

// Edición de propiedad con permisos por rol/propiedad. //En controlador además revisa permiso sobre recurso con userId. //Middleware en orden si todo ejecuta bn (edita propiedad).    
router.patch(
    '/:id',
    [
        validateToken,
        verifyRole('Admin', 'Moderator', 'Agent'),
        param('id').isInt({ min: 1 }).withMessage('id inválido'),
        validateFields
    ],
    updateProperty
);

//  Desactivación lógica de propiedad.
router.patch(
    '/:id/deactivate',
    [
        validateToken,
        verifyRole('Admin', 'Moderator', 'Agent'),
        param('id').isInt({ min: 1 }).withMessage('id inválido'),
        validateFields
    ],
    deactivateProperty
);

module.exports = router;
