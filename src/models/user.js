const { DataTypes } = require('sequelize');
const db = require('../config/database');

const User = db.define(
    'User',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        lastName: {
            type: DataTypes.STRING,
            allowNull: false
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true
            }
        },
        rut: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false
        },
        address: {
            type: DataTypes.STRING,
            allowNull: true
        },
        phone: {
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
        },
        roleId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'roles',
                key: 'id'
            }
        },
        agencyId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'agencies',
                key: 'id'
            }
        }
    },
    {
        tableName: 'users',
        timestamps: true
    }
);

// aca empezamos nosotros - Relación de usuario con rol y agencia.
User.associate = (models) => {
    User.belongsTo(models.Role, {
        foreignKey: 'roleId',
        as: 'role'
    });

    User.belongsTo(models.Agency, {
        foreignKey: 'agencyId',
        as: 'agency'
    });

    User.hasMany(models.Property, {
        foreignKey: 'agentId',
        as: 'propertiesPublished'
    });

    User.hasMany(models.Favorite, {
        foreignKey: 'clientId',
        as: 'favorites'
    });

    User.hasMany(models.Consultation, {
        foreignKey: 'clientId',
        as: 'consultations'
    });
};

// aca empezamos nosotros - Oculta la contraseña en todas las respuestas JSON.
User.prototype.toJSON = function toJSON() {
    const values = { ...this.get() };
    delete values.password;
    return values;
};

module.exports = User;
