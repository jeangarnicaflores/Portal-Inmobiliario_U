const { DataTypes } = require('sequelize');
const db = require('../config/database');

const Agency = db.define(
    'Agency',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        email: {
            type: DataTypes.STRING,
            allowNull: true,
            validate: {
                isEmail: true
            }
        },
        phone: {
            type: DataTypes.STRING,
            allowNull: true
        },
        address: {
            type: DataTypes.STRING,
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
        }
    },
    {
        tableName: 'agencies',
        timestamps: true
    }
);

// aca empezamos nosotros - Relación de agencia con sus usuarios y propiedades.
Agency.associate = (models) => {
    Agency.hasMany(models.User, {
        foreignKey: 'agencyId',
        as: 'users'
    });

    Agency.hasMany(models.Property, {
        foreignKey: 'agencyId',
        as: 'properties'
    });
};

module.exports = Agency;
