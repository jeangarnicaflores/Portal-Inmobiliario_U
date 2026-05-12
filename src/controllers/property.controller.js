// empezamos para la corta N°2

const { Property, Type, User, Role, Agency } = require('../models/initModels');
const { canManageProperty } = require('../utils/accessControl');
const { hasRole } = require('../utils/roleHelpers');

const propertyInclude = [
    {
        model: Type,
        as: 'type',
        attributes: ['id', 'name']
    },
    {
        model: User,
        as: 'agent',
        attributes: ['id', 'name', 'lastName', 'email', 'agencyId'],
        include: [
            {
                model: Role,
                as: 'role',
                attributes: ['id', 'name']
            }
        ]
    },
    {
        model: Agency,
        as: 'agency',
        attributes: ['id', 'name', 'isActive']
    }
];

// aca empezamos nosotros - Normaliza campo images para guardar como JSON de texto.
const normalizeImages = (images) => {
    if (!images) return null;
    if (typeof images === 'string') return images;
    return JSON.stringify(images);
};

// Resuelve agente y agencia final según rol de quien crea propiedad.
const resolvePropertyOwnership = async (authUser, requestedAgentId) => {
    if (hasRole(authUser, 'Agent')) {
        if (!authUser.agencyId) {
            throw new Error('El agente autenticado no tiene agencia asociada');
        }
        return {
            agentId: authUser.id,
            agencyId: authUser.agencyId
        };
    }

    if (!requestedAgentId) {
        throw new Error('Debes enviar agentId para este rol');
    }
    //Si el usuario no es Agent (es Admin o Moderator) y no envió agentId, lanza error porque estos roles sí deben especificar a qué agente asignar la propiedad.
    const agent = await User.findByPk(requestedAgentId, {
        include: [
            {
                model: Role,
                as: 'role',
                attributes: ['id', 'name']
            }
        ]
    });

    if (!agent || !agent.isActive || !hasRole(agent, 'Agent')) {
        throw new Error('El agentId enviado no corresponde a un agente activo');
    }

    if (hasRole(authUser, 'Moderator') && Number(authUser.agencyId) !== Number(agent.agencyId)) {
        throw new Error('No puedes crear propiedades para agentes de otra agencia');
    }

    return {
        agentId: agent.id,
        agencyId: agent.agencyId
    };
};

// Crea una propiedad validando tipo, agente y agencia.
const createProperty = async (req, res) => {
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
            agentId: requestedAgentId,
            images,
            ...optionalFields
        } = req.body;
        //Desestructura el body separando los campos obligatorios de los opcionales. 
        if (!title || !description || !address || !county || !city || !region || !operationType || !typeId) {
            return res.status(400).json({
                message: 'Faltan campos obligatorios para crear la propiedad'
            });
        }

        const type = await Type.findByPk(typeId);
        if (!type || !type.isActive) {
            return res.status(404).json({
                message: 'El tipo de propiedad no existe o está inactivo'
            });
        }

        const ownership = await resolvePropertyOwnership(req.user, requestedAgentId);
        const agency = await Agency.findByPk(ownership.agencyId);

        if (!agency || !agency.isActive) {
            return res.status(404).json({
                message: 'La agencia asociada a la propiedad no existe o está inactiva'
            });
        }

        const property = await Property.create({
            title,
            description,
            address,
            county,
            city,
            region,
            operationType,
            typeId,
            agentId: ownership.agentId,
            agencyId: ownership.agencyId,
            images: normalizeImages(images),
            ...optionalFields
        });
        //Crea la propiedad con los datos enviados y los agentId y agencyId resueltos según el rol del usuario autenticado.
        const createdProperty = await Property.findByPk(property.id, {
            include: propertyInclude
        });

        return res.status(201).json({
            message: 'Propiedad creada correctamente',
            property: createdProperty
        });
    } catch (error) {
        return res.status(400).json({
            message: 'No se pudo crear la propiedad',
            detail: error.message
        });
    }
};

// Lista propiedades activas para consumo público.
const getProperties = async (_req, res) => {
    try {
        const properties = await Property.findAll({
            where: { isActive: true },
            include: propertyInclude,
            order: [['id', 'DESC']]
        });

        return res.status(200).json({
            message: 'Propiedades obtenidas correctamente',
            properties
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al listar propiedades',
            detail: error.message
        });
    }
};

// Obtiene detalle de una propiedad activa por id.
const getPropertyById = async (req, res) => {
    try {
        const { id } = req.params;
        const property = await Property.findByPk(id, {
            include: propertyInclude
        });

        if (!property || !property.isActive) {
            return res.status(404).json({
                message: 'Propiedad no encontrada'
            });
        }

        return res.status(200).json({
            message: 'Propiedad obtenida correctamente',
            property
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al obtener propiedad',
            detail: error.message
        });
    }
};

//Actualiza una propiedad según permisos de acceso.
const updateProperty = async (req, res) => {
    try {
        const { id } = req.params;
        const property = await Property.findByPk(id, { include: propertyInclude });

        if (!property) {
            return res.status(404).json({
                message: 'Propiedad no encontrada'
            });
        }

        if (!canManageProperty(req.user, property)) {
            return res.status(403).json({
                message: 'No tienes permisos para editar esta propiedad'
            });
        }

        const updates = { ...req.body };
        delete updates.id;
        delete updates.agentId;
        delete updates.agencyId;
        delete updates.deletedAt;
        //Copia el body en un objeto nuevo y elimina campos que nunca deben modif
        if (updates.typeId) {
            const type = await Type.findByPk(updates.typeId);
            if (!type || !type.isActive) {
                return res.status(404).json({
                    message: 'El tipo de propiedad no existe o está inactivo'
                });
            }
        }

        if (Object.prototype.hasOwnProperty.call(updates, 'images')) {
            updates.images = normalizeImages(updates.images);
        }

        await property.update(updates);

        const updatedProperty = await Property.findByPk(id, { include: propertyInclude });

        return res.status(200).json({
            message: 'Propiedad actualizada correctamente',
            property: updatedProperty
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al actualizar propiedad',
            detail: error.message
        });
    }
};

// Desactiva propiedad con eliminación lógica.
const deactivateProperty = async (req, res) => {
    try {
        const { id } = req.params;
        const property = await Property.findByPk(id);

        if (!property) {
            return res.status(404).json({
                message: 'Propiedad no encontrada'
            });
        }

        if (!canManageProperty(req.user, property)) {
            return res.status(403).json({
                message: 'No tienes permisos para desactivar esta propiedad'
            });
        }

        if (!property.isActive) {
            return res.status(400).json({
                message: 'La propiedad ya está desactivada'
            });
        }

        await property.update({
            isActive: false,
            deletedAt: new Date()
        });

        return res.status(200).json({
            message: 'Propiedad desactivada correctamente'
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al desactivar propiedad',
            detail: error.message
        });
    }
};

module.exports = {
    createProperty,
    getProperties,
    getPropertyById,
    updateProperty,
    deactivateProperty
};
