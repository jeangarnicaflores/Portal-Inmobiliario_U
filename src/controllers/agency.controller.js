// empezamos para la corta N°2
const { Agency, User, Role } = require('../models/initModels');
const { canManageAgency } = require('../utils/accessControl');
const { hasRole } = require('../utils/roleHelpers');

// plantilla para cuando  traer una agencia con sus usuarios.
const agencyInclude = [
    {
        model: User,
        as: 'users',
        attributes: ['id', 'name', 'lastName', 'email', 'isActive'],
        include: [
            {
                model: Role,
                as: 'role',
                attributes: ['id', 'name']
            }
        ]
    }
];

//  Crea una agencia inmobiliaria y Revisa que no haya otra agencia con el mismo nombre
const createAgency = async (req, res) => {
    try {
        const { name, description, email, phone, address } = req.body;

        if (!name) {
            return res.status(400).json({
                message: 'El nombre de la agencia es obligatorio'
            });
        }

        const exists = await Agency.findOne({ where: { name } });

        if (exists) {
            return res.status(409).json({
                message: 'Ya existe una agencia con ese nombre'
            });
        }

        const agency = await Agency.create({
            name,
            description,
            email,
            phone,
            address
        });

        return res.status(201).json({
            message: 'Agencia creada correctamente',
            agency
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al crear agencia',
            detail: error.message
        });
    }
};

// Lista agencias activas y Por defecto muestra solo activas, pero si se pasa ?includeInactive=true muestra todas.
const getAgencies = async (req, res) => {
    try {
        const includeInactive = req.query.includeInactive === 'true';
        const where = includeInactive ? {} : { isActive: true };

        if (hasRole(req.user, 'Moderator')) {
            where.id = req.user.agencyId;
        }

        const agencies = await Agency.findAll({
            where,
            order: [['id', 'ASC']]
        });

        return res.status(200).json({
            message: 'Agencias obtenidas correctamente',
            agencies
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al listar agencias',
            detail: error.message
        });
    }
};

// Obtiene detalle de una agencia por id. Si pasa validaciones, devuelve la agencia con sus usuarios.
const getAgencyById = async (req, res) => {
    try {
        const { id } = req.params;

        const agency = await Agency.findByPk(id, {
            include: agencyInclude
        });

        if (!agency) {
            return res.status(404).json({
                message: 'Agencia no encontrada'
            });
        }

        if (hasRole(req.user, 'Moderator') && Number(req.user.agencyId) !== Number(agency.id)) {
            return res.status(403).json({
                message: 'No tienes permisos para ver esta agencia'
            });
        }

        return res.status(200).json({
            message: 'Agencia obtenida correctamente',
            agency
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al obtener la agencia',
            detail: error.message
        });
    }
};

// Actualiza una agencia según permisos de rol. Si cambia nombre, valida que no esté repetido. Actualiza y responde 200
const updateAgency = async (req, res) => {
    try {
        const { id } = req.params;
        const agency = await Agency.findByPk(id);

        if (!agency) {
            return res.status(404).json({
                message: 'Agencia no encontrada'
            });
        }

        if (!canManageAgency(req.user, agency.id)) {
            return res.status(403).json({
                message: 'No tienes permisos para editar esta agencia'
            });
        }

        const { name, description, email, phone, address } = req.body;

        if (name && name !== agency.name) {
            const duplicated = await Agency.findOne({ where: { name } });
            if (duplicated) {
                return res.status(409).json({
                    message: 'Ya existe otra agencia con ese nombre'
                });
            }
        }

        await agency.update({ name, description, email, phone, address });

        return res.status(200).json({
            message: 'Agencia actualizada correctamente',
            agency
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al actualizar agencia',
            detail: error.message
        });
    }
};

// Desactivación lógica de agencia para mantener trazabilidad.
const deactivateAgency = async (req, res) => {
    try {
        const { id } = req.params;
        const agency = await Agency.findByPk(id);

        if (!agency) {
            return res.status(404).json({
                message: 'Agencia no encontrada'
            });
        }

        if (!canManageAgency(req.user, agency.id)) {
            return res.status(403).json({
                message: 'No tienes permisos para desactivar esta agencia'
            });
        }

        if (!agency.isActive) {
            return res.status(400).json({
                message: 'La agencia ya está desactivada'
            });
        }

        await agency.update({
            isActive: false,
            deletedAt: new Date()
        });

        return res.status(200).json({
            message: 'Agencia desactivada correctamente'
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al desactivar agencia',
            detail: error.message
        });
    }
};
//Exporta las 5 funciones para que se usen 
module.exports = {
    createAgency,
    getAgencies,
    getAgencyById,
    updateAgency,
    deactivateAgency
};
