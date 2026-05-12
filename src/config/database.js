// empezamos para la corta N°2 y clases

require('dotenv').config();
const { Sequelize } = require('sequelize');

const dbName = process.env.DB_NAME || 'portal_inmobiliario';

const db = new Sequelize({
    dialect: 'sqlite',
    logging: false,
    storage: `${dbName}.sqlite`
});

module.exports = db;
