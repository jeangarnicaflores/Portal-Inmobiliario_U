// empezamos para la corta N°2
const { Consultation, Property, User, Role, Type, Agency } = require('../models/initModels');
const { canAccessConsultation } = require('../utils/accessControl');
const { hasRole } = require('../utils/roleHelpers');

const consultationInclude = [
    {
        model: User,
        as: 'client',
        attributes: ['id', 'name', 'lastName', 'email']
    },
    {
        model: Property,
        as: 'property',
        attributes: ['id', 'title', 'isActive', 'agencyId', 'agentId'],
        include: [
            { model: Type, as: 'type', attributes: ['id', 'name'] },
            { model: Agency, as: 'agency', attributes: ['id', 'name'] },
            {
                model: User,
                as: 'agent',
                attributes: ['id', 'name', 'lastName', 'email'],
                include: [{ model: Role, as: 'role', attributes: ['id', 'name'] }]
            }
        ]
    }
];

// Crea consulta de cliente sobre una propiedad activa.
const createConsultation = async (req, res) => {
    try {
        const { propertyId, message } = req.body;

        if (!propertyId || !message) {
            return res.status(400).json({
                message: 'Debes enviar propertyId y message'
            });
        }

        const property = await Property.findByPk(propertyId);
        if (!property || !property.isActive) {
            return res.status(404).json({
                message: 'La propiedad no existe o está inactiva'
            });
        }
        //Valida que ambos campos lleguen. Si falta alguno responde 400
        const consultation = await Consultation.create({
            propertyId,
            message,
            clientId: req.user.id
        });

        const created = await Consultation.findByPk(consultation.id, { include: consultationInclude });

        return res.status(201).json({
            message: 'Consulta creada correctamente',
            consultation: created
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al crear consulta',
            detail: error.message
        });
    }
};

// Lista consultas según rol del usuario autenticado.
const getConsultations = async (req, res) => {
    try {
        const where = { isActive: true };
        const include = [...consultationInclude];

        if (hasRole(req.user, 'Client')) {
            where.clientId = req.user.id;
        }
        // Si es agente, muestra consultas de sus propiedades.
        const consultations = await Consultation.findAll({
            where,
            include,
            order: [['id', 'DESC']]
        });

        const filteredConsultations = consultations.filter((item) => canAccessConsultation(req.user, item));

        return res.status(200).json({
            message: 'Consultas obtenidas correctamente',
            consultations: filteredConsultations
        });
        //Responde 200 OK con el listado final ya filtrado.
    } catch (error) {
        return res.status(500).json({
            message: 'Error al listar consultas',
            detail: error.message
        });
    }
};

// aca empezamos nosotros - Obtiene una consulta puntual con control de acceso por recurso.
const getConsultationById = async (req, res) => {
    try {
        const { id } = req.params;
        const consultation = await Consultation.findByPk(id, { include: consultationInclude });

        if (!consultation || !consultation.isActive) {
            return res.status(404).json({
                message: 'Consulta no encontrada'
            });
        }
        //Si no existe o está inactiva, responde 404

        if (!canAccessConsultation(req.user, consultation)) {
            return res.status(403).json({
                message: 'No tienes permisos para ver esta consulta'
            });
        }
        //Verifica si el usuario tiene permiso para ver esta consulta en particular. Si no, responde 403
        return res.status(200).json({
            message: 'Consulta obtenida correctamente',
            consultation
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al obtener consulta',
            detail: error.message
        });
    }
};

// Responde una consulta y ajusta estado a responded.
const replyConsultation = async (req, res) => {
    try {
        const { id } = req.params;
        const { response } = req.body;

        if (!response) {
            return res.status(400).json({
                message: 'Debes enviar response para responder la consulta'
            });
        }
        //Valida que llegue el texto de respuesta. Si no, responde 400
        const consultation = await Consultation.findByPk(id, { include: consultationInclude });

        if (!consultation || !consultation.isActive) {
            return res.status(404).json({
                message: 'Consulta no encontrada'
            });
        }

        if (!canAccessConsultation(req.user, consultation) || hasRole(req.user, 'Client')) {
            return res.status(403).json({
                message: 'No tienes permisos para responder esta consulta'
            });
        }

        await consultation.update({
            response,
            status: 'responded',
            respondedAt: new Date()
        });

        return res.status(200).json({
            message: 'Consulta respondida correctamente',
            consultation
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al responder consulta',
            detail: error.message
        });
    }
};

// Cambia el estado de una consulta a pending/responded/closed.
const updateConsultationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const allowedStatus = ['pending', 'responded', 'closed'];

        if (!allowedStatus.includes(status)) {
            return res.status(400).json({
                message: 'Estado inválido. Debe ser pending, responded o closed'
            });
        }
        //Define una whitelist de estados válidos. Si el estado enviado no está en la lista, responde 400. Esto evita que se guarden valores arbitrarios en la BD.
        const consultation = await Consultation.findByPk(id, { include: consultationInclude });

        if (!consultation || !consultation.isActive) {
            return res.status(404).json({
                message: 'Consulta no encontrada'
            });
        }

        if (!canAccessConsultation(req.user, consultation) || hasRole(req.user, 'Client')) {
            return res.status(403).json({
                message: 'No tienes permisos para cambiar el estado de esta consulta'
            });
        }
        //Mismo control que en replyConsultation: solo Agents o Admins con acceso pueden cambiar el estado.
        await consultation.update({ status });

        return res.status(200).json({
            message: 'Estado de consulta actualizado correctamente',
            consultation
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al actualizar estado de consulta',
            detail: error.message
        });
    }
};

module.exports = {
    createConsultation,
    getConsultations,
    getConsultationById,
    replyConsultation,
    updateConsultationStatus
};
//Exporta las 5 funciones para que el router las pueda usar.