const Role = require('../models/role');

const getUserRoleName = async (user) => {
    if (!user) return null;
    if (user.role?.name) return user.role.name;

    const role = await Role.findByPk(user.roleId);
    return role?.name || null;
};

module.exports = getUserRoleName;
