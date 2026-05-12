// empezamos para la corta N°2
const bcryptjs = require('bcryptjs');
const { Op } = require('sequelize');
const { User, Role, Agency } = require('../models/initModels');
const validateRut = require('../utils/rutVerification');
const { hasRole } = require('../utils/roleHelpers');

//Cada vez que se consulte un usuario, se incluirá su rol y su agencia.
const userInclude = [
    {
        model: Role,
        as: 'role',
        attributes: ['id', 'name']
    },
    {
        model: Agency,
        as: 'agency',
        attributes: ['id', 'name', 'isActive']
    }
];

// Resuelve rol objetivo por id o nombre recibido en el body.
const resolveTargetRole = async (roleId, roleName) => {
    if (roleId) {
        return Role.findByPk(roleId);
    }

    if (roleName) {
        return Role.findOne({ where: { name: roleName } });
    }

    return null;
};

//  Valida si un moderator puede administrar al usuario objetivo.
const moderatorCanManageTarget = (moderator, targetUser) => {
    if (!hasRole(moderator, 'Moderator')) return false;
    if (!targetUser.agencyId || !moderator.agencyId) return false;
    if (Number(moderator.agencyId) !== Number(targetUser.agencyId)) return false;
    return hasRole(targetUser, 'Agent') || hasRole(targetUser, 'Client');
};

// Lista usuarios según permisos del usuario autenticado.
const getUsers = async (req, res) => {
    try {
        const includeInactive = req.query.includeInactive === 'true';
        const where = includeInactive ? {} : { isActive: true };

        if (hasRole(req.user, 'Moderator')) {
            where.agencyId = req.user.agencyId;
        }

        const users = await User.findAll({
            where,
            include: userInclude,
            order: [['id', 'ASC']]
        });

        return res.status(200).json({
            message: 'Usuarios obtenidos correctamente',
            users
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al obtener usuarios',
            detail: error.message
        });
    }
};

// Obtiene detalle de un usuario respetando rol y propiedad del recurso.
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const targetUser = await User.findByPk(id, { include: userInclude });

        if (!targetUser) {
            return res.status(404).json({
                message: 'Usuario no encontrado'
            });
        }

        const isOwner = Number(req.user.id) === Number(targetUser.id);
        const isAdmin = hasRole(req.user, 'Admin');
        const isModeratorAllowed = moderatorCanManageTarget(req.user, targetUser);

        if (!isOwner && !isAdmin && !isModeratorAllowed) {
            return res.status(403).json({
                message: 'No tienes permisos para ver este usuario'
            });
        }

        return res.status(200).json({
            message: 'Usuario obtenido correctamente',
            user: targetUser
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al obtener usuario',
            detail: error.message
        });
    }
};

// Crea usuarios administrativos o agentes según permisos del creador.
const createUser = async (req, res) => {
    try {
        const {
            name,
            lastName,
            email,
            rut,
            password,
            roleId,
            roleName,
            agencyId,
            address,
            phone
        } = req.body;

        if (!name || !lastName || !email || !rut || !password || (!roleId && !roleName)) {
            return res.status(400).json({
                message: 'Debes enviar name, lastName, email, rut, password y rol'
            });
        }

        if (!validateRut(rut)) {
            return res.status(400).json({
                message: 'RUT inválido'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: 'La contraseña debe tener al menos 8 caracteres'
            });
        }

        const existingUser = await User.findOne({
            where: {
                [Op.or]: [{ email }, { rut }]
            }
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Ya existe un usuario con ese email o RUT'
            });
        }

        const targetRole = await resolveTargetRole(roleId, roleName);

        if (!targetRole) {
            return res.status(400).json({
                message: 'Rol no válido'
            });
        }

        let resolvedAgencyId = agencyId || null;

        if (hasRole(req.user, 'Moderator')) {
            if (targetRole.name !== 'Agent') {
                return res.status(403).json({
                    message: 'Un moderador solo puede crear usuarios con rol Agent'
                });
            }
            resolvedAgencyId = req.user.agencyId;
        }

        if (['Agent', 'Moderator'].includes(targetRole.name) && !resolvedAgencyId) {
            return res.status(400).json({
                message: 'Los roles Agent y Moderator requieren agencyId'
            });
        }

        if (resolvedAgencyId) {
            const agency = await Agency.findByPk(resolvedAgencyId);
            if (!agency || !agency.isActive) {
                return res.status(404).json({
                    message: 'La agencia asociada no existe o está inactiva'
                });
            }
        }

        const encryptedPassword = bcryptjs.hashSync(password, bcryptjs.genSaltSync(10));

        const createdUser = await User.create({
            name,
            lastName,
            email,
            rut,
            password: encryptedPassword,
            roleId: targetRole.id,
            agencyId: resolvedAgencyId,
            address,
            phone
        });

        const user = await User.findByPk(createdUser.id, { include: userInclude });

        return res.status(201).json({
            message: 'Usuario creado correctamente',
            user
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al crear usuario',
            detail: error.message
        });
    }
};

// Actualiza datos de usuario con reglas de edición por rol.
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const targetUser = await User.findByPk(id, { include: userInclude });

        if (!targetUser) {
            return res.status(404).json({
                message: 'Usuario no encontrado'
            });
        }

        const isAdmin = hasRole(req.user, 'Admin');
        const isOwner = Number(req.user.id) === Number(targetUser.id);
        const isModeratorAllowed = moderatorCanManageTarget(req.user, targetUser);

        if (!isAdmin && !isOwner && !isModeratorAllowed) {
            return res.status(403).json({
                message: 'No tienes permisos para editar este usuario'
            });
        }

        const updates = { ...req.body };
        delete updates.id;
        delete updates.deletedAt;

        if (updates.password) {
            if (updates.password.length < 8) {
                return res.status(400).json({
                    message: 'La contraseña debe tener al menos 8 caracteres'
                });
            }
            updates.password = bcryptjs.hashSync(updates.password, bcryptjs.genSaltSync(10));
        }

        if (updates.rut && !validateRut(updates.rut)) {
            return res.status(400).json({
                message: 'RUT inválido'
            });
        }

        if (updates.email || updates.rut) {
            const duplicate = await User.findOne({
                where: {
                    id: { [Op.ne]: id },
                    [Op.or]: [
                        ...(updates.email ? [{ email: updates.email }] : []),
                        ...(updates.rut ? [{ rut: updates.rut }] : [])
                    ]
                }
            });

            if (duplicate) {
                return res.status(409).json({
                    message: 'Email o RUT ya están siendo utilizados por otro usuario'
                });
            }
        }

        if (updates.roleId || updates.roleName || updates.agencyId) {
            if (!isAdmin && !isModeratorAllowed) {
                return res.status(403).json({
                    message: 'No puedes modificar rol o agencia de este usuario'
                });
            }

            if (updates.roleId || updates.roleName) {
                const role = await resolveTargetRole(updates.roleId, updates.roleName);
                if (!role) {
                    return res.status(400).json({ message: 'Rol no válido' });
                }

                if (hasRole(req.user, 'Moderator') && role.name !== 'Agent') {
                    return res.status(403).json({
                        message: 'Moderator solo puede asignar rol Agent'
                    });
                }

                updates.roleId = role.id;
                delete updates.roleName;
            }

            if (updates.agencyId) {
                const agency = await Agency.findByPk(updates.agencyId);
                if (!agency || !agency.isActive) {
                    return res.status(404).json({
                        message: 'La agencia indicada no existe o está inactiva'
                    });
                }

                if (hasRole(req.user, 'Moderator') && Number(updates.agencyId) !== Number(req.user.agencyId)) {
                    return res.status(403).json({
                        message: 'Moderator solo puede asignar usuarios a su propia agencia'
                    });
                }
            }
        }

        if (isOwner && !isAdmin) {
            delete updates.roleId;
            delete updates.roleName;
            delete updates.agencyId;
            delete updates.isActive;
        }

        await targetUser.update(updates);

        const user = await User.findByPk(id, { include: userInclude });

        return res.status(200).json({
            message: 'Usuario actualizado correctamente',
            user
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al actualizar usuario',
            detail: error.message
        });
    }
};

// Desactiva usuario usando eliminación lógica.
const deactivateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const targetUser = await User.findByPk(id, { include: userInclude });

        if (!targetUser) {
            return res.status(404).json({
                message: 'Usuario no encontrado'
            });
        }

        const isAdmin = hasRole(req.user, 'Admin');
        const isModeratorAllowed = moderatorCanManageTarget(req.user, targetUser);

        if (!isAdmin && !isModeratorAllowed) {
            return res.status(403).json({
                message: 'No tienes permisos para desactivar este usuario'
            });
        }

        if (!targetUser.isActive) {
            return res.status(400).json({
                message: 'El usuario ya se encuentra desactivado'
            });
        }

        await targetUser.update({
            isActive: false,
            deletedAt: new Date()
        });

        return res.status(200).json({
            message: 'Usuario desactivado correctamente'
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al desactivar usuario',
            detail: error.message
        });
    }
};

module.exports = {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deactivateUser
};
