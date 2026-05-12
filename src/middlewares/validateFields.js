// empezamos para la corta N°2
const { validationResult } = require('express-validator');

// Centraliza los errores de validación de express-validator.
const validateFields = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            message: 'Error de validación',
            errors: errors.array()
        });
    }

    return next();
};

module.exports = validateFields;
