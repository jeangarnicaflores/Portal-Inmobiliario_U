const { request, response } = require('express');
const { Op } = require('sequelize');

const Agency = require('../models/agency');
const User = require('../models/user');
const validateRut = require('../utils/rutVerification');
const getUserRoleName = require('../utils/getUserRoleName');

const agencyIncludes = [
    {
        model: User,
        as: 'agents',
        attributes: ['id', 'name', 'lastName', 'email', 'roleId', 'isActive']
    }
];

const normalizeRut = (rut) => String(rut).trim().replace(/\./g, '').replace(/-/g, '').toUpperCase();

const createAgency = async (req = request, res = response) => {
    try {
        const { name, agencyRut, contactEmail, phone, address, city, region } = req.body;

        if (!name?.trim() || !agencyRut?.trim() || !contactEmail?.trim()) {
            return res.status(400).json({
                message: 'El nombre, RUT y correo de contacto son obligatorios.'
            });
        }

        const normalizedRut = normalizeRut(agencyRut);

        if (!validateRut(normalizedRut)) {
            return res.status(400).json({
                message: 'El RUT de la agencia no es válido.'
            });
        }

        const existingAgency = await Agency.findOne({
            where: {
                [Op.or]: [{ agencyRut: normalizedRut }, { contactEmail }]
            }
        });

        if (existingAgency) {
            return res.status(400).json({
                message: 'El RUT o correo de la agencia ya está registrado.'
            });
        }

        const agency = await Agency.create({
            name: name.trim(),
            agencyRut: normalizedRut,
            contactEmail: contactEmail.trim(),
            phone,
            address,
            city,
            region
        });

        return res.status(201).json({
            message: 'Agencia creada correctamente.',
            agency
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'No se pudo crear la agencia.'
        });
    }
};

const getAgencies = async (req = request, res = response) => {
    try {
        const roleName = await getUserRoleName(req.user);
        const where = {};

        if (roleName === 'Moderator') {
            if (!req.user.agencyId) {
                return res.status(200).json({
                    message: 'El moderador no tiene una agencia asignada.',
                    agencies: []
                });
            }
            where.id = req.user.agencyId;
        } else if (req.query.includeInactive !== 'true') {
            where.isActive = true;
        }

        const agencies = await Agency.findAll({
            where,
            include: agencyIncludes,
            order: [['id', 'ASC']]
        });

        return res.status(200).json({
            message: 'Agencias cargadas correctamente.',
            agencies
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'No se pudieron cargar las agencias.'
        });
    }
};

const getAgencyById = async (req = request, res = response) => {
    try {
        const { id } = req.params;
        const roleName = await getUserRoleName(req.user);

        if (roleName === 'Moderator' && Number(req.user.agencyId) !== Number(id)) {
            return res.status(403).json({
                message: 'No tienes acceso a esta agencia.'
            });
        }

        const agency = await Agency.findByPk(id, {
            include: agencyIncludes
        });

        if (!agency || !agency.isActive) {
            return res.status(404).json({
                message: 'Agencia no encontrada.'
            });
        }

        return res.status(200).json({
            message: 'Agencia cargada correctamente.',
            agency
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'No se pudo cargar la agencia.'
        });
    }
};

const updateAgency = async (req = request, res = response) => {
    try {
        const { id } = req.params;
        const { agencyRut, contactEmail, ...data } = req.body;

        const agency = await Agency.findByPk(id);

        if (!agency || !agency.isActive) {
            return res.status(404).json({
                message: 'Agencia no encontrada.'
            });
        }

        let normalizedRut;

        if (agencyRut?.trim()) {
            normalizedRut = normalizeRut(agencyRut);

            if (!validateRut(normalizedRut)) {
                return res.status(400).json({
                    message: 'El RUT de la agencia no es válido.'
                });
            }
        }

        if (contactEmail?.trim() || normalizedRut) {
            const duplicateAgency = await Agency.findOne({
                where: {
                    id: { [Op.ne]: id },
                    [Op.or]: [
                        ...(contactEmail?.trim() ? [{ contactEmail }] : []),
                        ...(normalizedRut ? [{ agencyRut: normalizedRut }] : [])
                    ]
                }
            });

            if (duplicateAgency) {
                return res.status(400).json({
                    message: 'El RUT o correo de la agencia ya está registrado.'
                });
            }
        }

        ['name', 'phone', 'address', 'city', 'region'].forEach((field) => {
            if (typeof data[field] === 'string') {
                data[field] = data[field].trim();
            }
        });

        if (normalizedRut) data.agencyRut = normalizedRut;
        if (contactEmail?.trim()) data.contactEmail = contactEmail.trim();

        await agency.update(data);

        return res.status(200).json({
            message: 'Agencia actualizada correctamente.',
            agency
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'No se pudo actualizar la agencia.'
        });
    }
};

const deleteAgency = async (req = request, res = response) => {
    try {
        const { id } = req.params;
        const agency = await Agency.findByPk(id);

        if (!agency || !agency.isActive) {
            return res.status(404).json({
                message: 'Agencia no encontrada.'
            });
        }

        agency.isActive = false;
        await agency.save();

        return res.status(200).json({
            message: 'Agencia desactivada correctamente.'
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'No se pudo desactivar la agencia.'
        });
    }
};

module.exports = {
    createAgency,
    getAgencies,
    getAgencyById,
    updateAgency,
    deleteAgency
};
