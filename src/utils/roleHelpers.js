// empezamos para la corta N°2

// Normalizar textos de rol para comparaciones seguras.
const normalizeRole = (roleName = '') => String(roleName).trim().toLowerCase();

// Revisar si un usuario tiene alguno de los roles permitidos.
const hasAnyRole = (user, allowedRoles = []) => {
    const currentRole = normalizeRole(user?.role?.name);
    return allowedRoles.map(normalizeRole).includes(currentRole);
};

// Revisar si el usuario tiene un rol específico.
const hasRole = (user, roleName) => normalizeRole(user?.role?.name) === normalizeRole(roleName);

module.exports = {
    normalizeRole,
    hasAnyRole,
    hasRole
};
