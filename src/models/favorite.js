const { DataTypes } = require('sequelize');
const db = require('../config/database');

const Favorite = db.define(
    'Favorite',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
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
        tableName: 'favorites',
        timestamps: true,
        indexes: [
            {
                unique: true,
                fields: ['clientId', 'propertyId']
            }
        ]
    }
);

// aca empezamos nosotros - Relación N:M entre clientes y propiedades favoritas.
Favorite.associate = (models) => {
    Favorite.belongsTo(models.User, {
        foreignKey: 'clientId',
        as: 'client'
    });

    Favorite.belongsTo(models.Property, {
        foreignKey: 'propertyId',
        as: 'property'
    });
};

module.exports = Favorite;
