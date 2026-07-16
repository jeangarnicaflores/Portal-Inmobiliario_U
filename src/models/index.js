const sequelize = require('../config/database');
const Sequelize = require('sequelize');

const User = require('./user');
const Role = require('./role');
const Type = require('./type');
const Property = require('./property');
const Agency = require('./agency');
const Favorite = require('./favorite');
const Consultation = require('./consultation');
const AccountDeletionRequest = require('./accountDeletionRequest');

const db = {
  sequelize,
  Sequelize,
  Agency,
  User,
  Role,
  Type,
  Property,
  Favorite,
  Consultation,
  AccountDeletionRequest
};

Object.values(db).forEach((model) => {
  if (model && typeof model.associate === 'function') {
    model.associate(db);
  }
});

module.exports = db;
