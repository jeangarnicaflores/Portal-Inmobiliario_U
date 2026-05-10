const { request, response } = require('express');

const Property = require('../models/property');
const Type = require('../models/type');
const User = require('../models/user');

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

        if (
            !title?.trim() ||
            !description?.trim() ||
            !address?.trim() ||
            !county?.trim() ||
            !city?.trim() ||
            !region?.trim() ||
            !operationType?.trim() ||
            !typeId ||
            !agentId
        ) {
            return res.status(400).json({
                message: 'Missing required property fields'
            });
        }

        const type = await Type.findByPk(typeId);
        if (!type) {
            return res.status(400).json({
                message: 'Property type does not exist'
            });
        }

        const agent = await User.findByPk(agentId);
        if (!agent) {
            return res.status(400).json({
                message: 'Agent does not exist'
            });
        }

        if (moderatorId) {
            const moderator = await User.findByPk(moderatorId);
            if (!moderator) {
                return res.status(400).json({
                    message: 'Moderator does not exist'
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
            agentId,
            moderatorId,
            ...data
        });

        const createdProperty = await Property.findByPk(property.id, {
            include: propertyIncludes
        });

        return res.status(201).json({
            message: 'Property created successfully',
            property: createdProperty
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'An error occurred while creating the property'
        });
    }
};

const getProperties = async (req = request, res = response) => {
    try {
        const properties = await Property.findAll({
            include: propertyIncludes,
            order: [['id', 'ASC']]
        });

        return res.status(200).json({
            message: 'Properties retrieved successfully',
            properties
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'An error occurred while retrieving properties'
        });
    }
};

const getPropertyById = async (req = request, res = response) => {
    try {
        const { id } = req.params;

        const property = await Property.findByPk(id, {
            include: propertyIncludes
        });

        if (!property) {
            return res.status(404).json({
                message: 'Property not found'
            });
        }

        return res.status(200).json({
            message: 'Property retrieved successfully',
            property
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'An error occurred while retrieving the property'
        });
    }
};

const updateProperty = async (req = request, res = response) => {
    try {
        const { id } = req.params;
        const { typeId, agentId, moderatorId, ...data } = req.body;

        const property = await Property.findByPk(id);

        if (!property) {
            return res.status(404).json({
                message: 'Property not found'
            });
        }

        if (typeId) {
            const type = await Type.findByPk(typeId);
            if (!type) {
                return res.status(400).json({
                    message: 'Property type does not exist'
                });
            }
            data.typeId = typeId;
        }

        if (agentId) {
            const agent = await User.findByPk(agentId);
            if (!agent) {
                return res.status(400).json({
                    message: 'Agent does not exist'
                });
            }
            data.agentId = agentId;
        }

        if (moderatorId) {
            const moderator = await User.findByPk(moderatorId);
            if (!moderator) {
                return res.status(400).json({
                    message: 'Moderator does not exist'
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
            message: 'Property updated successfully',
            property: updatedProperty
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'An error occurred while updating the property'
        });
    }
};

const deleteProperty = async (req = request, res = response) => {
    try {
        const { id } = req.params;

        const property = await Property.findByPk(id);

        if (!property) {
            return res.status(404).json({
                message: 'Property not found'
            });
        }

        await property.destroy();

        return res.status(200).json({
            message: 'Property deleted successfully'
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'An error occurred while deleting the property'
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
