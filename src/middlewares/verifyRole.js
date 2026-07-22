const User = require('../models/user');
const Role = require('../models/role');

const verifyRole = (...allowedRoles) => {
    return async (req, res, next) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({
                    message: 'Debes iniciar sesión para continuar.'
                });
            }

            const user = await User.findByPk(userId, {
                include: [
                    {
                        model: Role,
                        as: 'role',
                        attributes: ['id', 'name']
                    }
                ]
            });

            if (!user) {
                return res.status(404).json({
                    message: 'Usuario no encontrado.'
                });
            }

            const userRole = user.role?.name;

            if (!userRole) {
                return res.status(403).json({
                    message: 'El usuario no tiene un rol asignado.'
                });
            }

            if (!allowedRoles.includes(userRole)) {
                return res.status(403).json({
                    message: 'No tienes permisos para esta acción.'
                });
            }

            next();
        } catch (error) {
            console.error(error);
            return res.status(500).json({
                message: 'No se pudieron verificar los permisos del usuario.'
            });
        }
    };
};

module.exports = verifyRole;
