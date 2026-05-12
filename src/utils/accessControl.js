// empezamos para la corta N°2
const { hasRole } = require('./roleHelpers');

// Verificar si el usuario puede operar sobre una agencia.
const canManageAgency = (user, agencyId) => {
    if (hasRole(user, 'Admin')) return true;
    if (hasRole(user, 'Moderator')) return Number(user.agencyId) === Number(agencyId);
    return false;
};

// Verificar si el usuario puede operar sobre una propiedad.
const canManageProperty = (user, property) => {
    if (hasRole(user, 'Admin')) return true;
    if (hasRole(user, 'Moderator')) return Number(user.agencyId) === Number(property.agencyId);
    if (hasRole(user, 'Agent')) return Number(user.id) === Number(property.agentId);
    return false;
};

// Verificar si el usuario puede ver o gestionar una consulta.
const canAccessConsultation = (user, consultation) => {
    if (hasRole(user, 'Admin')) return true;
    if (hasRole(user, 'Client')) return Number(user.id) === Number(consultation.clientId);

    const propertyAgencyId = consultation?.property?.agencyId;
    const propertyAgentId = consultation?.property?.agentId;

    if (hasRole(user, 'Moderator')) {
        return Number(user.agencyId) === Number(propertyAgencyId);
    }

    if (hasRole(user, 'Agent')) {
        return Number(user.id) === Number(propertyAgentId);
    }

    return false;
};

module.exports = {
    canManageAgency,
    canManageProperty,
    canAccessConsultation
};
