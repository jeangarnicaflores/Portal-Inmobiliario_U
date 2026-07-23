const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const db = require('../config/database');

const Agency = sequelize.define('Agency', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    agencyRut: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    contactEmail: {
        type: DataTypes.STRING,
        allowNull: false,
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
    city: {
        type: DataTypes.STRING,
        allowNull: true
    },
    region: {
        type: DataTypes.STRING,
        allowNull: true
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
    },
    registrationDate: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    sequelize: db,
    modelName: 'Agency',
    tableName: 'agencies',
    timestamps: true
});

Agency.associate = (models) => {
    Agency.hasMany(models.User, {
        foreignKey: 'agencyId',
        as: 'agents'
    });
};

module.exports = Agency;
