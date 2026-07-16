const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const db = require('../config/database');

const Consultation = sequelize.define('Consultation', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    message: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    response: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('open', 'answered', 'closed'),
        allowNull: false,
        defaultValue: 'open'
    },
    clientId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    propertyId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'properties',
            key: 'id'
        }
    },
    answeredById: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    answeredAt: {
        type: DataTypes.DATE,
        allowNull: true
    }
}, {
    sequelize: db,
    modelName: 'Consultation',
    tableName: 'consultations',
    timestamps: true
});

Consultation.associate = (models) => {
    Consultation.belongsTo(models.User, {
        foreignKey: 'clientId',
        as: 'client'
    });

    Consultation.belongsTo(models.Property, {
        foreignKey: 'propertyId',
        as: 'property'
    });

    Consultation.belongsTo(models.User, {
        foreignKey: 'answeredById',
        as: 'answeredBy'
    });
};

module.exports = Consultation;
