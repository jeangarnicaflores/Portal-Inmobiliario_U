const { Sequelize } = require('sequelize')
require('dotenv').config({ quiet: true })

const databaseName = process.env.DB_NAME || 'portal_inmobiliario'

const db = new Sequelize({
    dialect: 'sqlite',
    logging: false,
    storage: `${databaseName}.sqlite`,
})

module.exports = db
