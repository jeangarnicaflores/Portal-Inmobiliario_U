const { DataTypes } = require('sequelize');
const db = require('../config/database');

const Consultation = db.define(
    'Consultation',
    {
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
            type: DataTypes.ENUM('pending', 'responded', 'closed'),
            allowNull: false,
            defaultValue: 'pending'
        },
        respondedAt: {
            type: DataTypes.DATE,
            allowNull: true
        },
        isActive: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
        },
        deletedAt: {
            type: DataTypes.DATE,
            allowNull: true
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
        }
    },
    {
        tableName: 'consultations',
        timestamps: true
    }
);

// aca empezamos nosotros - Relación de consultas entre cliente y propiedad.
Consultation.associate = (models) => {
    Consultation.belongsTo(models.User, {
        foreignKey: 'clientId',
        as: 'client'
    });

    Consultation.belongsTo(models.Property, {
        foreignKey: 'propertyId',
        as: 'property'
    });
};

module.exports = Consultation;
