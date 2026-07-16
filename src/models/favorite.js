const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const db = require('../config/database');

const Favorite = sequelize.define('Favorite', {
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
}, {
    sequelize: db,
    modelName: 'Favorite',
    tableName: 'favorites',
    timestamps: true,
    indexes: [
        {
            unique: true,
            fields: ['clientId', 'propertyId']
        }
    ]
});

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
