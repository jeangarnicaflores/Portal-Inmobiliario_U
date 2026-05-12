const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const bcryptjs = require('bcryptjs');
require('dotenv').config();

const db = require('./config/database');
const { User, Role, Type } = require('./models/initModels');

class Server {
    constructor() {
        this.app = express();
        this.port = process.env.PORT || 8080;

        this.paths = {
            auth: '/api/auth',
            users: '/api/users',
            agencies: '/api/agencies',
            properties: '/api/properties',
            favorites: '/api/favorites',
            consultations: '/api/consultations'
        };

        this.dbReady = this.connectDB();
        this.middlewares();
        this.routes();
    }

    // aca empezamos nosotros - Conecta, sincroniza modelos y ejecuta seed mínimo obligatorio.
    async connectDB() {
        try {
            await db.authenticate();
            await db.sync();
            await this.seedCatalogs();
            console.log('Base de datos conectada y sincronizada correctamente');
        } catch (error) {
            console.error('Error de conexión/sincronización de base de datos:', error.message);
            throw error;
        }
    }

    // aca empezamos nosotros - Carga roles, tipos y usuario admin inicial para pruebas.
    async seedCatalogs() {
        const roles = ['Admin', 'Moderator', 'Client', 'Agent'];
        const types = ['House', 'Apartment', 'Office', 'Commercial', 'Other'];

        for (const name of roles) {
            await Role.findOrCreate({ where: { name } });
        }

        for (const name of types) {
            await Type.findOrCreate({ where: { name } });
        }

        const adminRole = await Role.findOne({ where: { name: 'Admin' } });
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@control2.cl';
        const adminRut = process.env.ADMIN_RUT || '11111111-1';

        const admin = await User.findOne({ where: { email: adminEmail } });

        if (!admin && adminRole) {
            const adminPassword = process.env.ADMIN_PASSWORD || 'Admin1234!';
            const encryptedPassword = bcryptjs.hashSync(adminPassword, bcryptjs.genSaltSync(10));

            await User.create({
                name: process.env.ADMIN_NAME || 'Administrador',
                lastName: process.env.ADMIN_LAST_NAME || 'Sistema',
                email: adminEmail,
                rut: adminRut,
                password: encryptedPassword,
                roleId: adminRole.id,
                isActive: true
            });
        }
    }

    // aca empezamos nosotros - Middlewares globales de parseo, logging y CORS.
    middlewares() {
        this.app.use(express.json());
        this.app.use(morgan('dev'));
        this.app.use(cors());
    }

    // aca empezamos nosotros - Registro centralizado de rutas del backend.
    routes() {
        this.app.use(this.paths.auth, require('./routes/auth.routes'));
        this.app.use(this.paths.users, require('./routes/user.routes'));
        this.app.use(this.paths.agencies, require('./routes/agency.routes'));
        this.app.use(this.paths.properties, require('./routes/property.routes'));
        this.app.use(this.paths.favorites, require('./routes/favorite.routes'));
        this.app.use(this.paths.consultations, require('./routes/consultation.routes'));
    }

    // aca empezamos nosotros - Inicia el servidor esperando que la base esté lista.
    async listen() {
        await this.dbReady;
        this.app.listen(this.port, () => {
            console.log(`Servidor backend corriendo en http://localhost:${this.port}`);
        });
    }
}

module.exports = Server;
