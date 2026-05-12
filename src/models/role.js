const { DataTypes } = require('sequelize');
const db = require('../config/database');

const Role = db.define(
    'Role',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isIn: [['Admin', 'Moderator', 'Client', 'Agent']]
            }
        }
    },
    {
        tableName: 'roles',
        timestamps: true
    }
);

// aca empezamos nosotros - Relación de rol a usuarios del sistema.
Role.associate = (models) => {
    Role.hasMany(models.User, {
        foreignKey: 'roleId',
        as: 'users'
    });
};

module.exports = Role;
