const { request, response } = require('express');

const Property = require('../models/property');
const Type = require('../models/type');
const User = require('../models/user');
const getUserRoleName = require('../utils/getUserRoleName');

const propertyIncludes = [
    {
        model: Type,
        as: 'type',
        attributes: ['id', 'name']
    },
    {
        model: User,
        as: 'agent',
        attributes: ['id', 'name', 'lastName', 'email']
    },
    {
        model: User,
        as: 'moderator',
        attributes: ['id', 'name', 'lastName', 'email']
    }
];

const createProperty = async (req = request, res = response) => {
    try {
        const {
            title,
            description,
            address,
            county,
            city,
            region,
            operationType,
            typeId,
            agentId,
            moderatorId,
            ...data
        } = req.body;
        const roleName = await getUserRoleName(req.user);
        const effectiveAgentId = roleName === 'Agent' ? req.user.id : agentId;

        if (
            !title?.trim() ||
            !description?.trim() ||
            !address?.trim() ||
            !county?.trim() ||
            !city?.trim() ||
            !region?.trim() ||
            !operationType?.trim() ||
            !typeId ||
            !effectiveAgentId
        ) {
            return res.status(400).json({
                message: 'Faltan campos obligatorios de la propiedad.'
            });
        }

        const type = await Type.findByPk(typeId);
        if (!type) {
            return res.status(400).json({
                message: 'El tipo de propiedad no existe.'
            });
        }

        const agent = await User.findByPk(effectiveAgentId);
        if (!agent) {
            return res.status(400).json({
                message: 'El agente indicado no existe.'
            });
        }

        if (moderatorId) {
            const moderator = await User.findByPk(moderatorId);
            if (!moderator) {
                return res.status(400).json({
                    message: 'El moderador indicado no existe.'
                });
            }
        }

        const property = await Property.create({
            title: title.trim(),
            description: description.trim(),
            address: address.trim(),
            county: county.trim(),
            city: city.trim(),
            region: region.trim(),
            operationType: operationType.trim(),
            typeId,
            agentId: effectiveAgentId,
            moderatorId,
            ...data
        });

        const createdProperty = await Property.findByPk(property.id, {
            include: propertyIncludes
        });

        return res.status(201).json({
            message: 'Propiedad publicada correctamente.',
            property: createdProperty
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'No se pudo publicar la propiedad.'
        });
    }
};

const getProperties = async (req = request, res = response) => {
    try {
        const properties = await Property.findAll({
            where: req.query.includeInactive === 'true' ? {} : { isActive: true },
            include: propertyIncludes,
            order: [['id', 'ASC']]
        });

        return res.status(200).json({
            message: 'Propiedades cargadas correctamente.',
            properties
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'No se pudieron cargar las propiedades.'
        });
    }
};

const getPropertyById = async (req = request, res = response) => {
    try {
        const { id } = req.params;

        const property = await Property.findByPk(id, {
            include: propertyIncludes
        });

        if (!property || !property.isActive) {
            return res.status(404).json({
                message: 'Propiedad no encontrada.'
            });
        }

        return res.status(200).json({
            message: 'Propiedad cargada correctamente.',
            property
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'No se pudo cargar la propiedad.'
        });
    }
};

const updateProperty = async (req = request, res = response) => {
    try {
        const { id } = req.params;
        const { typeId, agentId, moderatorId, ...data } = req.body;
        const roleName = await getUserRoleName(req.user);

        const property = await Property.findByPk(id);

        if (!property || !property.isActive) {
            return res.status(404).json({
                message: 'Propiedad no encontrada.'
            });
        }

        if (roleName === 'Agent' && Number(property.agentId) !== Number(req.user.id)) {
            return res.status(403).json({
                message: 'No tienes acceso a esta propiedad.'
            });
        }

        if (typeId) {
            const type = await Type.findByPk(typeId);
            if (!type) {
                return res.status(400).json({
                    message: 'El tipo de propiedad no existe.'
                });
            }
            data.typeId = typeId;
        }

        if (agentId && roleName !== 'Agent') {
            const agent = await User.findByPk(agentId);
            if (!agent) {
                return res.status(400).json({
                    message: 'El agente indicado no existe.'
                });
            }
            data.agentId = agentId;
        }

        if (moderatorId && roleName !== 'Agent') {
            const moderator = await User.findByPk(moderatorId);
            if (!moderator) {
                return res.status(400).json({
                    message: 'El moderador indicado no existe.'
                });
            }
            data.moderatorId = moderatorId;
        }

        ['title', 'description', 'address', 'county', 'city', 'region', 'operationType'].forEach((field) => {
            if (typeof data[field] === 'string') {
                data[field] = data[field].trim();
            }
        });

        await property.update(data);

        const updatedProperty = await Property.findByPk(id, {
            include: propertyIncludes
        });

        return res.status(200).json({
            message: 'Propiedad actualizada correctamente.',
            property: updatedProperty
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'No se pudo actualizar la propiedad.'
        });
    }
};

const deleteProperty = async (req = request, res = response) => {
    try {
        const { id } = req.params;
        const roleName = await getUserRoleName(req.user);

        const property = await Property.findByPk(id);

        if (!property || !property.isActive) {
            return res.status(404).json({
                message: 'Propiedad no encontrada.'
            });
        }

        if (roleName === 'Agent' && Number(property.agentId) !== Number(req.user.id)) {
            return res.status(403).json({
                message: 'No tienes acceso a esta propiedad.'
            });
        }

        property.isActive = false;
        await property.save();

        return res.status(200).json({
            message: 'Propiedad desactivada correctamente.'
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'No se pudo desactivar la propiedad.'
        });
    }
};

module.exports = {
    createProperty,
    getProperties,
    getPropertyById,
    updateProperty,
    deleteProperty
};
