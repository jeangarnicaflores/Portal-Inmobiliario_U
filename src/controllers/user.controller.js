const { request, response } = require('express');
const bcryptjs = require('bcryptjs');
const { Op } = require('sequelize');

const User = require('../models/user');
const Role = require('../models/role');
const Agency = require('../models/agency');
const AccountDeletionRequest = require('../models/accountDeletionRequest');
const validateRut = require('../utils/rutVerification');

const createUser = async (req = request, res = response) => {
    try {
        const { name, lastName, email, rut, password, role, agencyId, address, phone } = req.body;

        if (!name || !lastName || !email || !rut || !password || !role) {
            return res.status(400).json({
                message: 'Todos los campos son obligatorios.'
            });
        }

        if (!validateRut(rut)) {
            return res.status(400).json({
                message: 'El RUT ingresado no es válido.'
            });
        }

        const roleExists = await Role.findByPk(role);
        if (!roleExists) {
            return res.status(400).json({
                message: 'El rol indicado no existe.'
            });
        }

        if (agencyId) {
            const agency = await Agency.findByPk(agencyId);
            if (!agency || !agency.isActive) {
                return res.status(400).json({
                    message: 'La agencia indicada no existe.'
                });
            }
        }

        const existingUser = await User.findOne({
            where: {
                [Op.or]: [{ email }, { rut }]
            }
        });

        if (existingUser) {
            return res.status(400).json({
                message: 'El correo o RUT ya está registrado.'
            });
        }

        const salt = bcryptjs.genSaltSync(10);
        const hashedPassword = bcryptjs.hashSync(password, salt);

        const user = await User.create({
            name,
            lastName,
            email,
            rut,
            password: hashedPassword,
            roleId: role,
            agencyId,
            address,
            phone
        });

        const createdUser = await User.findByPk(user.id, {
            include: [
                {
                    model: Role,
                    as: 'role',
                    attributes: ['id', 'name']
                },
                {
                    model: Agency,
                    as: 'agency',
                    attributes: ['id', 'name']
                }
            ]
        });

        return res.status(201).json({
            message: 'Usuario creado correctamente.',
            user: createdUser
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'No se pudo crear el usuario.'
        });
    }
};

const getUsers = async (req = request, res = response) => {
    try {
        const users = await User.findAll({
            include: [
                {
                    model: Role,
                    as: 'role',
                    attributes: ['id', 'name']
                },
                {
                    model: Agency,
                    as: 'agency',
                    attributes: ['id', 'name']
                }
            ],
            order: [['id', 'ASC']]
        });

        return res.status(200).json({
            message: 'Usuarios cargados correctamente.',
            users
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'No se pudieron cargar los usuarios.'
        });
    }
};

const getUserById = async (req = request, res = response) => {
    try {
        const { id } = req.params;

        const user = await User.findByPk(id, {
            include: [
                {
                    model: Role,
                    as: 'role',
                    attributes: ['id', 'name']
                },
                {
                    model: Agency,
                    as: 'agency',
                    attributes: ['id', 'name']
                }
            ]
        });

        if (!user) {
            return res.status(404).json({
                message: 'Usuario no encontrado.'
            });
        }

        return res.status(200).json({
            message: 'Usuario cargado correctamente.',
            user
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'No se pudo cargar el usuario.'
        });
    }
};

const updateUser = async (req = request, res = response) => {
    try {
        const { id } = req.params;
        const { password, rut, email, role, agencyId, ...data } = req.body;

        const user = await User.findByPk(id);

        if (!user) {
            return res.status(404).json({
                message: 'Usuario no encontrado.'
            });
        }

        if (rut && !validateRut(rut)) {
            return res.status(400).json({
                message: 'El RUT ingresado no es válido.'
            });
        }

        if (email || rut) {
            const duplicateUser = await User.findOne({
                where: {
                    id: { [Op.ne]: id },
                    [Op.or]: [
                        ...(email ? [{ email }] : []),
                        ...(rut ? [{ rut }] : [])
                    ]
                }
            });

            if (duplicateUser) {
                return res.status(400).json({
                    message: 'El correo o RUT ya está registrado.'
                });
            }
        }

        if (role) {
            const roleExists = await Role.findByPk(role);
            if (!roleExists) {
                return res.status(400).json({
                    message: 'El rol indicado no existe.'
                });
            }
            data.roleId = role;
        }

        if (agencyId) {
            const agency = await Agency.findByPk(agencyId);
            if (!agency || !agency.isActive) {
                return res.status(400).json({
                    message: 'La agencia indicada no existe.'
                });
            }
            data.agencyId = agencyId;
        }

        if (password) {
            const salt = bcryptjs.genSaltSync(10);
            data.password = bcryptjs.hashSync(password, salt);
        }

        if (rut) data.rut = rut;
        if (email) data.email = email;

        await user.update(data);

        const updatedUser = await User.findByPk(id, {
            include: [
                {
                    model: Role,
                    as: 'role',
                    attributes: ['id', 'name']
                },
                {
                    model: Agency,
                    as: 'agency',
                    attributes: ['id', 'name']
                }
            ]
        });

        return res.status(200).json({
            message: 'Usuario actualizado correctamente.',
            user: updatedUser
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'No se pudo actualizar el usuario.'
        });
    }
};

const deleteUser = async (req = request, res = response) => {
    try {
        const { id } = req.params;
        const user = await User.findByPk(id);

        if (!user) {
            return res.status(404).json({
                message: 'Usuario no encontrado.'
            });
        }

        await user.destroy();

        return res.status(200).json({
            message: 'Usuario eliminado correctamente.'
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'No se pudo eliminar el usuario.'
        });
    }
};

const deactivateMe = async (req = request, res = response) => {
    try {
        const { reason } = req.body;
        const user = await User.findByPk(req.user.id);

        if (!user || !user.isActive) {
            return res.status(404).json({
                message: 'Usuario no encontrado.'
            });
        }

        await AccountDeletionRequest.create({
            email: user.email,
            rut: user.rut,
            reason,
            requestedFrom: 'mobile',
            status: 'completed',
            requestedAt: new Date(),
            processedAt: new Date(),
            userId: user.id,
            processedById: user.id
        });

        user.isActive = false;
        await user.save();

        return res.status(200).json({
            message: 'Cuenta desactivada correctamente.'
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'No se pudo desactivar la cuenta.'
        });
    }
};

module.exports = {
    createUser,
    getUsers,
    getUserById,
    updateUser,
    deleteUser,
    deactivateMe
};
