const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ quiet: true });

const db = require('./config/database');
const {
    Agency,
    User,
    Role,
    Type,
    Property,
    Favorite,
    Consultation,
    AccountDeletionRequest
} = require('./models/initModels');

class Server {
    constructor() {
        this.app = express();
        this.port = process.env.PORT || 5000;
        this.server = require('http').createServer(this.app);

        this.paths = {
            users: '/api/users',
            admin: '/api/admin',
            auth: '/api/auth',
            properties: '/api/properties',
            agencies: '/api/agencies',
            favorites: '/api/favorites',
            consultations: '/api/consultations',
            accountDeletionRequests: '/api/account-deletion-requests'
        };

        this.connectDB();
        this.middlewares();
        this.staticFiles();
        this.routes();
        this.errorHandlers();
    }

    async connectDB() {
        try {
            await db.authenticate();
            console.log('The database has connected successfully');

            const syncOptions = { force: false };

            await Role.sync(syncOptions);
            await Type.sync(syncOptions);
            await Agency.sync(syncOptions);
            await User.sync(syncOptions);
            await Property.sync(syncOptions);
            await Favorite.sync(syncOptions);
            await Consultation.sync(syncOptions);
            await AccountDeletionRequest.sync(syncOptions);

            await this.seedCatalogs();

            console.log('Models synchronized with the database');
        } catch (error) {
            console.error('Unable to connect to the database:', error);
        }
    }

    async seedCatalogs() {
        const roles = ['Admin', 'Moderator', 'Client', 'Agent'];
        const types = ['House', 'Apartment', 'Office', 'Commercial', 'Other'];

        for (const name of roles) {
            await Role.findOrCreate({ where: { name } });
        }

        for (const name of types) {
            await Type.findOrCreate({ where: { name } });
        }
    }

    middlewares() {
        this.app.use(express.json());
        this.app.use(morgan('dev'));
        this.app.use(cors());
    }

    staticFiles() {
        this.app.use('/web', express.static(path.join(__dirname, '..', 'frontend', 'web')));
        this.app.use('/shared', express.static(path.join(__dirname, '..', 'frontend', 'shared')));
        this.app.get('/', (req, res) => res.redirect('/web/'));
        this.app.get('/api/health', (req, res) => res.status(200).json({ status: 'ok' }));
    }

    routes() {
        this.app.use(this.paths.users, require('./routes/user.routes'));
        this.app.use(this.paths.admin, require('./routes/admin.routes'));
        this.app.use(this.paths.auth, require('./routes/auth.routes'));
        this.app.use(this.paths.properties, require('./routes/property.routes'));
        this.app.use(this.paths.agencies, require('./routes/agency.routes'));
        this.app.use(this.paths.favorites, require('./routes/favorite.routes'));
        this.app.use(this.paths.consultations, require('./routes/consultation.routes'));
        this.app.use(this.paths.accountDeletionRequests, require('./routes/accountDeletion.routes'));
    }

    errorHandlers() {
        this.app.use('/api', (req, res) => {
            return res.status(404).json({
                message: 'No encontramos lo que buscas.'
            });
        });

        this.app.use((error, req, res, next) => {
            console.error(error);

            if (res.headersSent) {
                return next(error);
            }

            if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
                return res.status(400).json({
                    message: 'La solicitud contiene datos no válidos.'
                });
            }

            const status = error.status || 500;
            const message = status >= 500
                ? 'Algo salió mal de nuestro lado. Intenta de nuevo en unos minutos.'
                : 'No se pudo procesar la solicitud.';

            return res.status(status).json({ message });
        });
    }

    listen() {
        this.app.listen(this.port, () => {
            console.log(`Server running on port: http://localhost:${this.port}`);
        });
    }
}

module.exports = Server;
