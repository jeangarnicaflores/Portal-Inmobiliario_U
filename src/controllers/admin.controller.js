const { request, response } = require('express');
const bcryptjs = require('bcryptjs');
const { Op } = require('sequelize');

const User = require('../models/user');
const Agency = require('../models/agency');
const validateRut = require('../utils/rutVerification');

const createModerator = async (req = request, res = response) => {
    try {
        const { name, lastName, email, rut, password, phone, address, agencyId } = req.body;

        if(!name?.trim() || !lastName?.trim() || !email?.trim() || !rut?.trim() || !password?.trim() || !phone?.trim() || !address?.trim()){
            return res.status(400).json({
                message: "All fields are required"
            })
        }

        const normalizedRut = String(rut).trim().replace(/\./g, "").replace(/-/g, "").toUpperCase();

        if (!validateRut(normalizedRut)) {
            return res.status(400).json({
                message: "RUT not valid, try again"
            })
        }

        const existingModerator = await User.findOne({
            where: {
                [Op.or]: [{ email }, { rut: normalizedRut }]
            }
        })

        if (existingModerator) {
            return res.status(400).json({
                message: "Moderator already in the system, try again"
            })
        }

        if (agencyId) {
            const agency = await Agency.findByPk(agencyId);
            if (!agency || !agency.isActive) {
                return res.status(400).json({
                    message: "Agency does not exist"
                })
            }
        }

        const salt = bcryptjs.genSaltSync(10);
        const hashedPassword = bcryptjs.hashSync(password, salt)

        const newModerator = await User.create({
            name,
            lastName,
            email,
            rut: normalizedRut,
            password: hashedPassword,
            phone,
            address,
            accessLevel: 2,
            editPermission: true,
            reviewPermission: true,
            roleId: 2,
            agencyId,
            isActive: true
        })

        res.status(201).json({
            message: "Moderator created successfully",
            newModerator
        })
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: "An error occurred while creating the Moderator"
        });
    }
}

const getModerators = async (req = request, res = response) => {
    try {
        const moderators = await User.findAll({
            where: {
                roleId: 2,
                isActive: true
            }
        });

        if (!moderators || moderators.length == 0){
            return res.status(404).json({
                message: "No moderators found"
            })
        }

        res.status(200).json({
            data: moderators,
            message: "Moderators retrieved successfully"
        })
    } catch (err) {
        console.error(err)
        res.status(500).json({
            message: "An error occurred while obtaining the Moderators"
        })
    }
}

const getModerator = async(req = request, res = response) => {
    try {
        const { id } = req.params

        const moderator = await User.findOne({
            where: {
                id,
                roleId: 2,
                isActive: true
            }
        })

        if (!moderator) {
            return res.status(404).json({
                message: "Moderator not found"
            })
        }
        
        res.status(200).json({
            data: moderator,
            message: "Moderator retrieved successfully"
        })
    } catch (err) {
        console.error(err)
        res.status(500).json({
            message: "An error occurred while obtaining the Moderator"
        })
    }
}

const updateModerator = async(req = request, res = response) => {
    try {
        const { id } = req.params
        const { name, lastName, email, rut, password, phone, address, agencyId } = req.body

        const moderator = await User.findOne({
            where: {
                id,
                roleId: 2,
                isActive: true
            }
        })

        if (!moderator) {
            return res.status(404).json({
                message: "Moderator not found"
            })
        }

        let normalizedRut;

        if (rut?.trim()) {
            normalizedRut = String(rut).trim().replace(/\./g, "").replace(/-/g, "").toUpperCase();

            if (!validateRut(normalizedRut)) {
                return res.status(400).json({
                    message: "RUT not valid, try again"
                })
            }
        }

        if (email?.trim() || normalizedRut) {
            const duplicateModerator = await User.findOne({
                where: {
                    id: { [Op.ne]: id },
                    [Op.or]: [
                        ...(email?.trim() ? [{ email }] : []),
                        ...(normalizedRut ? [{ rut: normalizedRut }] : [])
                    ]
                }
            })

            if (duplicateModerator) {
                return res.status(400).json({
                    message: "Email or RUT already registered"
                })
            }
        }

        if (agencyId) {
            const agency = await Agency.findByPk(agencyId);
            if (!agency || !agency.isActive) {
                return res.status(400).json({
                    message: "Agency does not exist"
                })
            }
        }

        if (name?.trim()) moderator.name = name
        if (lastName?.trim()) moderator.lastName = lastName
        if (email?.trim()) moderator.email = email
        if (normalizedRut) moderator.rut = normalizedRut
        if (password?.trim()) {
            const salt = bcryptjs.genSaltSync(10);
            moderator.password = bcryptjs.hashSync(password, salt)
        }
        if (phone?.trim()) moderator.phone = phone
        if (address?.trim()) moderator.address = address
        if (agencyId) moderator.agencyId = agencyId

        await moderator.save()

        res.status(200).json({
            data: moderator,
            message: "Moderator updated successfully"
        })
    } catch (err) {
        console.error(err)
        res.status(500).json({
            message: "An error occurred while updating the Moderator"
        })
    }
}

const deleteModerator = async(req = request, res = response) => {
    try {
        const { id } = req.params

        const moderator = await User.findOne({
            where: {
                id,
                roleId: 2,
                isActive: true
            }
        })

        if (!moderator) {
            return res.status(404).json({
                message: "Moderator not found"
            })
        }

        moderator.isActive = false
        await moderator.save()

        res.status(200).json({
            message: "Moderator deleted successfully"
        })
    } catch (err) {
        console.error(err)
        res.status(500).json({
            message: "An error occurred while deleting the Moderator"
        })   
    }
}

module.exports = {
    createModerator,
    getModerator,
    getModerators,
    updateModerator,
    deleteModerator
}
