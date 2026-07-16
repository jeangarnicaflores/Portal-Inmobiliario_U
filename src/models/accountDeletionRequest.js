const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const db = require('../config/database');

const AccountDeletionRequest = sequelize.define('AccountDeletionRequest', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            isEmail: true
        }
    },
    rut: {
        type: DataTypes.STRING,
        allowNull: true
    },
    reason: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('pending', 'reviewed', 'completed', 'rejected'),
        allowNull: false,
        defaultValue: 'pending'
    },
    requestedFrom: {
        type: DataTypes.ENUM('mobile', 'web', 'public'),
        allowNull: false,
        defaultValue: 'public'
    },
    requestedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    processedAt: {
        type: DataTypes.DATE,
        allowNull: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    processedById: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'users',
            key: 'id'
        }
    }
}, {
    sequelize: db,
    modelName: 'AccountDeletionRequest',
    tableName: 'account_deletion_requests',
    timestamps: true
});

AccountDeletionRequest.associate = (models) => {
    AccountDeletionRequest.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'user'
    });

    AccountDeletionRequest.belongsTo(models.User, {
        foreignKey: 'processedById',
        as: 'processedBy'
    });
};

module.exports = AccountDeletionRequest;
