// empezamos para la corta N°2 y clase 
const { response } = require('express');
const jwt = require('jsonwebtoken');

const { User, Role, Agency } = require('../models/initModels');

// Verifica JWT y adjunta usuario autenticado a la request.
const validateToken = async (req, res = response, next) => {
    // aca empezamos nosotros - Extrae el Bearer token del header Authorization.
    const authHeader = req.header('Authorization');
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            message: 'No se entregó token en la solicitud'
        });
    }

    try {
        // Valida firma del JWT y busca usuario activo con su rol.
        const { id } = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findByPk(id, {
            include: [
                {
                    model: Role,
                    as: 'role',
                    attributes: ['id', 'name']
                },
                {
                    model: Agency,
                    as: 'agency',
                    attributes: ['id', 'name', 'isActive']
                }
            ]
        });

        if (!user || !user.isActive) {
            return res.status(401).json({
                message: 'Token inválido o usuario inactivo'
            });
        }

        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({
            message: 'Token inválido'
        });
    }
};

module.exports = validateToken;
