const { response } = require('express');
const jwt = require('jsonwebtoken');

const User = require('../models/user');

const validateToken = async (req, res = response, next) => {
    const authHeader = req.header('Authorization');
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            message: 'Debes iniciar sesión para continuar.'
        });
    }

    try {
        const { id } = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findByPk(id);

        if (!user || !user.isActive) {
            return res.status(401).json({
                message: 'Tu sesión no es válida. Inicia sesión nuevamente.'
            });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error(error);
        return res.status(401).json({
            message: 'Tu sesión no es válida. Inicia sesión nuevamente.'
        });
    }
};

module.exports = validateToken;
