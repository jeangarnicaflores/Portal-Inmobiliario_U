const { request, response } = require('express');

const Consultation = require('../models/consultation');
const Property = require('../models/property');
const Type = require('../models/type');
const User = require('../models/user');
const getUserRoleName = require('../utils/getUserRoleName');

const consultationIncludes = [
    {
        model: User,
        as: 'client',
        attributes: ['id', 'name', 'lastName', 'email']
    },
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
                attributes: ['id', 'name', 'lastName', 'email', 'agencyId']
            },
            {
                model: User,
                as: 'moderator',
                attributes: ['id', 'name', 'lastName', 'email', 'agencyId']
            }
        ]
    },
    {
        model: User,
        as: 'answeredBy',
        attributes: ['id', 'name', 'lastName', 'email']
    }
];

const buildConsultationQuery = (roleName, user) => {
    const query = {
        include: consultationIncludes,
        order: [['id', 'DESC']]
    };

    if (roleName === 'Client') {
        query.where = { clientId: user.id };
    }

    if (roleName === 'Agent') {
        query.include = consultationIncludes.map((include) => {
            if (include.as !== 'property') return include;
            return {
                ...include,
                where: {
                    agentId: user.id
                }
            };
        });
    }

    if (roleName === 'Moderator') {
        query.include = consultationIncludes.map((include) => {
            if (include.as !== 'property') return include;
            if (user.agencyId) {
                return {
                    ...include,
                    include: include.include.map((nestedInclude) => {
                        if (nestedInclude.as !== 'agent') return nestedInclude;
                        return {
                            ...nestedInclude,
                            where: {
                                agencyId: user.agencyId
                            }
                        };
                    })
                };
            }

            return {
                ...include,
                where: {
                    moderatorId: user.id
                }
            };
        });
    }

    return query;
};

const canAccessConsultation = (consultation, user, roleName) => {
    if (roleName === 'Admin') return true;
    if (roleName === 'Client') return Number(consultation.clientId) === Number(user.id);
    if (roleName === 'Agent') return Number(consultation.property?.agentId) === Number(user.id);
    if (roleName === 'Moderator') {
        return Number(consultation.property?.moderatorId) === Number(user.id)
            || (user.agencyId && Number(consultation.property?.agent?.agencyId) === Number(user.agencyId));
    }

    return false;
};

const getConsultations = async (req = request, res = response) => {
    try {
        const roleName = await getUserRoleName(req.user);
        const consultations = await Consultation.findAll(buildConsultationQuery(roleName, req.user));

        return res.status(200).json({
            message: 'Consultations retrieved successfully',
            consultations
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'An error occurred while retrieving consultations'
        });
    }
};

const getConsultationById = async (req = request, res = response) => {
    try {
        const { id } = req.params;
        const roleName = await getUserRoleName(req.user);

        const consultation = await Consultation.findByPk(id, {
            include: consultationIncludes
        });

        if (!consultation) {
            return res.status(404).json({
                message: 'Consultation not found'
            });
        }

        if (!canAccessConsultation(consultation, req.user, roleName)) {
            return res.status(403).json({
                message: 'Access denied: consultation outside user scope'
            });
        }

        return res.status(200).json({
            message: 'Consultation retrieved successfully',
            consultation
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'An error occurred while retrieving the consultation'
        });
    }
};

const createConsultation = async (req = request, res = response) => {
    try {
        const { propertyId, message } = req.body;

        if (!propertyId || !message?.trim()) {
            return res.status(400).json({
                message: 'propertyId and message are required'
            });
        }

        const property = await Property.findByPk(propertyId);

        if (!property) {
            return res.status(404).json({
                message: 'Property not found'
            });
        }

        const consultation = await Consultation.create({
            propertyId,
            message: message.trim(),
            clientId: req.user.id
        });

        const createdConsultation = await Consultation.findByPk(consultation.id, {
            include: consultationIncludes
        });

        return res.status(201).json({
            message: 'Consultation created successfully',
            consultation: createdConsultation
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'An error occurred while creating the consultation'
        });
    }
};

const respondConsultation = async (req = request, res = response) => {
    try {
        const { id } = req.params;
        const { response: reply } = req.body;
        const roleName = await getUserRoleName(req.user);

        if (!reply?.trim()) {
            return res.status(400).json({
                message: 'response is required'
            });
        }

        const consultation = await Consultation.findByPk(id, {
            include: consultationIncludes
        });

        if (!consultation) {
            return res.status(404).json({
                message: 'Consultation not found'
            });
        }

        if (!canAccessConsultation(consultation, req.user, roleName)) {
            return res.status(403).json({
                message: 'Access denied: consultation outside user scope'
            });
        }

        await consultation.update({
            response: reply.trim(),
            status: 'answered',
            answeredById: req.user.id,
            answeredAt: new Date()
        });

        const answeredConsultation = await Consultation.findByPk(id, {
            include: consultationIncludes
        });

        return res.status(200).json({
            message: 'Consultation answered successfully',
            consultation: answeredConsultation
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'An error occurred while answering the consultation'
        });
    }
};

const updateConsultationStatus = async (req = request, res = response) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const roleName = await getUserRoleName(req.user);
        const allowedStatuses = ['open', 'answered', 'closed'];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid consultation status'
            });
        }

        const consultation = await Consultation.findByPk(id, {
            include: consultationIncludes
        });

        if (!consultation) {
            return res.status(404).json({
                message: 'Consultation not found'
            });
        }

        if (!canAccessConsultation(consultation, req.user, roleName)) {
            return res.status(403).json({
                message: 'Access denied: consultation outside user scope'
            });
        }

        await consultation.update({ status });

        return res.status(200).json({
            message: 'Consultation status updated successfully',
            consultation
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'An error occurred while updating the consultation status'
        });
    }
};

module.exports = {
    getConsultations,
    getConsultationById,
    createConsultation,
    respondConsultation,
    updateConsultationStatus
};
