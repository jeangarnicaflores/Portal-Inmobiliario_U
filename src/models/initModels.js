const User = require('./user');
const Role = require('./role');
const Type = require('./type');
const Property = require('./property');
const Agency = require('./agency');
const Favorite = require('./favorite');
const Consultation = require('./consultation');

const models = {
    User,
    Role,
    Type,
    Property,
    Agency,
    Favorite,
    Consultation
};

Object.values(models).forEach((model) => {
    if (typeof model.associate === 'function') {
        model.associate(models);
    }
});

module.exports = models;
