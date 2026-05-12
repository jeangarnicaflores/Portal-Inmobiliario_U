const { DataTypes } = require('sequelize');
const db = require('../config/database');

const Type = db.define(
    'Type',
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
        isActive: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
        }
    },
    {
        tableName: 'types',
        timestamps: true
    }
);

// aca empezamos nosotros - Relación de tipo de propiedad a propiedades.
Type.associate = (models) => {
    Type.hasMany(models.Property, {
        foreignKey: 'typeId',
        as: 'properties'
    });
};

module.exports = Type;
