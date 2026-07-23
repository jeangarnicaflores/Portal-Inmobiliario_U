const { request, response } = require('express');

const Favorite = require('../models/favorite');
const Property = require('../models/property');
const Type = require('../models/type');
const User = require('../models/user');
const getUserRoleName = require('../utils/getUserRoleName');

const favoriteIncludes = [
    {
        model: Property,
        as: 'property',
        include: [
            {
                model: Type,
                as: 'type',
                attributes: ['id', 'name']
            },
            {
                model: User,
                as: 'agent',
                attributes: ['id', 'name', 'lastName', 'email']
            }
        ]
    },
    {
        model: User,
        as: 'client',
        attributes: ['id', 'name', 'lastName', 'email']
    }
];

const getFavorites = async (req = request, res = response) => {
    try {
        const roleName = await getUserRoleName(req.user);
        const where = roleName === 'Admin' ? {} : { clientId: req.user.id };

        const favorites = await Favorite.findAll({
            where,
            include: favoriteIncludes,
            order: [['id', 'DESC']]
        });

        return res.status(200).json({
            message: 'Favoritos cargados correctamente.',
            favorites
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'No se pudieron cargar los favoritos.'
        });
    }
};

const addFavorite = async (req = request, res = response) => {
    try {
        const { propertyId } = req.body;

        if (!propertyId) {
            return res.status(400).json({
                message: 'Debes indicar una propiedad.'
            });
        }

        const property = await Property.findByPk(propertyId);

        if (!property) {
            return res.status(404).json({
                message: 'Propiedad no encontrada.'
            });
        }

        const [favorite, created] = await Favorite.findOrCreate({
            where: {
                clientId: req.user.id,
                propertyId
            }
        });

        const favoriteWithProperty = await Favorite.findByPk(favorite.id, {
            include: favoriteIncludes
        });

        return res.status(created ? 201 : 200).json({
            message: created ? 'Propiedad agregada a favoritos.' : 'La propiedad ya estaba en favoritos.',
            favorite: favoriteWithProperty
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'No se pudo agregar la propiedad a favoritos.'
        });
    }
};

const removeFavorite = async (req = request, res = response) => {
    try {
        const { propertyId } = req.params;

        const deleted = await Favorite.destroy({
            where: {
                clientId: req.user.id,
                propertyId
            }
        });

        if (!deleted) {
            return res.status(404).json({
                message: 'Favorito no encontrado.'
            });
        }

        return res.status(200).json({
            message: 'Propiedad eliminada de favoritos.'
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'No se pudo quitar la propiedad de favoritos.'
        });
    }
};

module.exports = {
    getFavorites,
    addFavorite,
    removeFavorite
};
