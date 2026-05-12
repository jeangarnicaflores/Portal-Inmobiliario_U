// empezamos para la corta N°2 y clases
const { hasAnyRole } = require('../utils/roleHelpers');

//  Construye middleware para permitir solo roles indicados.
const verifyRole = (...allowedRoles) => {
    // Middleware que permite acceso solo a roles autorizados.
    return async (req, res, next) => {
        try {
            if (!req.user) {
                return res.status(401).json({
                    message: 'Usuario no autenticado'
                });
            }

            if (!hasAnyRole(req.user, allowedRoles)) {
                return res.status(403).json({
                    message: 'Acceso denegado por permisos insuficientes'
                });
            }

            next();
        } catch (error) {
            return res.status(500).json({
                message: 'Error al verificar permisos de rol'
            });
        }
    };
};

module.exports = verifyRole;
