// empezamos para la corta N°2
const { Favorite, Property, Type, Agency, User } = require('../models/initModels');

// Agrega una propiedad activa a favoritos del cliente autenticado.
const createFavorite = async (req, res) => {
    try {
        const { propertyId } = req.body;

        if (!propertyId) {
            return res.status(400).json({
                message: 'Debes enviar propertyId'
            });
        }
        //Busca la propiedad en la BD. Si no existe o está inactiva responde 404
        const property = await Property.findByPk(propertyId);
        if (!property || !property.isActive) {
            return res.status(404).json({
                message: 'La propiedad no existe o está inactiva'
            });
        }

        const existingFavorite = await Favorite.findOne({
            where: {
                clientId: req.user.id,
                propertyId
            }
        });

        if (existingFavorite) {
            return res.status(409).json({
                message: 'La propiedad ya está en favoritos'
            });
        }
        //Si ya existe ese favorito, responde 409 Conflict
        const favorite = await Favorite.create({
            clientId: req.user.id,
            propertyId
        });

        return res.status(201).json({
            message: 'Favorito agregado correctamente',
            favorite
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al agregar favorito',
            detail: error.message
        });
    }
};

// Lista favoritos del cliente autenticado.
const getFavorites = async (req, res) => {
    try {
        const favorites = await Favorite.findAll({
            where: { clientId: req.user.id },
            include: [
                {
                    model: Property,
                    as: 'property',
                    include: [
                        { model: Type, as: 'type', attributes: ['id', 'name'] },
                        { model: Agency, as: 'agency', attributes: ['id', 'name'] },
                        { model: User, as: 'agent', attributes: ['id', 'name', 'lastName'] }
                    ]
                }
            ],
            order: [['id', 'DESC']]
        });

        return res.status(200).json({
            message: 'Favoritos obtenidos correctamente',
            favorites
        });
        //Responde 200 OK con el array de favoritos. Si no tiene ninguno, devuelve un array vacío [], no un 404.
    } catch (error) {
        return res.status(500).json({
            message: 'Error al listar favoritos',
            detail: error.message
        });
    }
};

//Elimina favorito del cliente autenticado.
const deleteFavorite = async (req, res) => {
    try {
        const { id } = req.params;
        const favorite = await Favorite.findByPk(id);

        if (!favorite) {
            return res.status(404).json({
                message: 'Favorito no encontrado'
            });
        }

        if (Number(favorite.clientId) !== Number(req.user.id)) {
            return res.status(403).json({
                message: 'No puedes eliminar favoritos de otro usuario'
            });
        }

        await favorite.destroy();

        return res.status(200).json({
            message: 'Favorito eliminado correctamente'
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al eliminar favorito',
            detail: error.message
        });
    }
};

module.exports = {
    createFavorite,
    getFavorites,
    deleteFavorite
};
//Exporta las 3 funciones para el router.