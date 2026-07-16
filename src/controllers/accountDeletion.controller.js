const { request, response } = require('express');
const { Op } = require('sequelize');

const AccountDeletionRequest = require('../models/accountDeletionRequest');
const User = require('../models/user');
const validateRut = require('../utils/rutVerification');

const requestIncludes = [
    {
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'lastName', 'email', 'rut', 'isActive']
    },
    {
        model: User,
        as: 'processedBy',
        attributes: ['id', 'name', 'lastName', 'email']
    }
];

const normalizeRut = (rut) => String(rut).trim().replace(/\./g, '').replace(/-/g, '').toUpperCase();

const createAccountDeletionRequest = async (req = request, res = response) => {
    try {
        const { email, rut, reason, requestedFrom = 'public' } = req.body;
        const validOrigins = ['mobile', 'web', 'public'];

        if (!email?.trim()) {
            return res.status(400).json({
                message: 'email is required'
            });
        }

        let normalizedRut = null;

        if (rut?.trim()) {
            normalizedRut = normalizeRut(rut);

            if (!validateRut(normalizedRut)) {
                return res.status(400).json({
                    message: 'RUT not valid'
                });
            }
        }

        const user = await User.findOne({
            where: {
                [Op.or]: [
                    { email: email.trim() },
                    ...(normalizedRut ? [{ rut: normalizedRut }] : [])
                ]
            }
        });

        const deletionRequest = await AccountDeletionRequest.create({
            email: email.trim(),
            rut: normalizedRut,
            reason,
            requestedFrom: validOrigins.includes(requestedFrom) ? requestedFrom : 'public',
            userId: user?.id || null
        });

        return res.status(201).json({
            message: 'Account deletion request created successfully',
            request: deletionRequest
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'An error occurred while creating the account deletion request'
        });
    }
};

const getAccountDeletionRequests = async (req = request, res = response) => {
    try {
        const requests = await AccountDeletionRequest.findAll({
            include: requestIncludes,
            order: [['id', 'DESC']]
        });

        return res.status(200).json({
            message: 'Account deletion requests retrieved successfully',
            requests
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'An error occurred while retrieving account deletion requests'
        });
    }
};

const updateAccountDeletionRequest = async (req = request, res = response) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const validStatuses = ['pending', 'reviewed', 'completed', 'rejected'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid request status'
            });
        }

        const deletionRequest = await AccountDeletionRequest.findByPk(id, {
            include: requestIncludes
        });

        if (!deletionRequest) {
            return res.status(404).json({
                message: 'Account deletion request not found'
            });
        }

        await deletionRequest.update({
            status,
            processedAt: status === 'pending' ? null : new Date(),
            processedById: status === 'pending' ? null : req.user.id
        });

        if (status === 'completed' && deletionRequest.userId) {
            const user = await User.findByPk(deletionRequest.userId);
            if (user) {
                user.isActive = false;
                await user.save();
            }
        }

        const updatedRequest = await AccountDeletionRequest.findByPk(id, {
            include: requestIncludes
        });

        return res.status(200).json({
            message: 'Account deletion request updated successfully',
            request: updatedRequest
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'An error occurred while updating the account deletion request'
        });
    }
};

module.exports = {
    createAccountDeletionRequest,
    getAccountDeletionRequests,
    updateAccountDeletionRequest
};
