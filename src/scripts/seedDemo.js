require('dotenv').config({ quiet: true });

const bcryptjs = require('bcryptjs');

const {
    sequelize,
    Role,
    Type,
    Agency,
    User,
    Property
} = require('../models/initModels');

const password = bcryptjs.hashSync('Portal1234', bcryptjs.genSaltSync(10));

const seedCatalogs = async () => {
    const roles = ['Admin', 'Moderator', 'Client', 'Agent'];
    const types = ['House', 'Apartment', 'Office', 'Commercial', 'Other'];

    for (const name of roles) {
        await Role.findOrCreate({ where: { name } });
    }

    for (const name of types) {
        await Type.findOrCreate({ where: { name } });
    }
};

const seed = async () => {
    await sequelize.authenticate();
    await sequelize.sync({ force: false });
    await seedCatalogs();

    const [agency] = await Agency.findOrCreate({
        where: { agencyRut: '111111111' },
        defaults: {
            name: 'Agencia Norte Demo',
            contactEmail: 'contacto@agencianorte.cl',
            phone: '+56911111111',
            address: 'Av. Demo 100',
            city: 'Antofagasta',
            region: 'Antofagasta'
        }
    });

    const adminRole = await Role.findOne({ where: { name: 'Admin' } });
    const moderatorRole = await Role.findOne({ where: { name: 'Moderator' } });
    const clientRole = await Role.findOne({ where: { name: 'Client' } });
    const agentRole = await Role.findOne({ where: { name: 'Agent' } });
    const houseType = await Type.findOne({ where: { name: 'House' } });

    await User.findOrCreate({
        where: { email: 'admin@portal.cl' },
        defaults: {
            name: 'Admin',
            lastName: 'Demo',
            rut: '222222222',
            password,
            phone: '+56922222222',
            address: 'Oficina central',
            roleId: adminRole.id,
            accessLevel: 1,
            editPermission: true,
            reviewPermission: true
        }
    });

    const [moderator] = await User.findOrCreate({
        where: { email: 'moderador@portal.cl' },
        defaults: {
            name: 'Moderador',
            lastName: 'Demo',
            rut: '333333333',
            password,
            phone: '+56933333333',
            address: 'Agencia Norte',
            roleId: moderatorRole.id,
            agencyId: agency.id,
            accessLevel: 2,
            editPermission: true,
            reviewPermission: true
        }
    });

    const [agent] = await User.findOrCreate({
        where: { email: 'agente@portal.cl' },
        defaults: {
            name: 'Agente',
            lastName: 'Demo',
            rut: '444444444',
            password,
            phone: '+56944444444',
            address: 'Agencia Norte',
            roleId: agentRole.id,
            agencyId: agency.id,
            agentCode: 'AG-DEMO-001',
            accessLevel: 3,
            editPermission: true
        }
    });

    await User.findOrCreate({
        where: { email: 'cliente@portal.cl' },
        defaults: {
            name: 'Cliente',
            lastName: 'Demo',
            rut: '555555555',
            password,
            phone: '+56955555555',
            address: 'Casa cliente',
            roleId: clientRole.id,
            accessLevel: 4
        }
    });

    await Property.findOrCreate({
        where: { title: 'Casa familiar demo' },
        defaults: {
            description: 'Propiedad demo para probar favoritos, consultas y flujo de agente.',
            price_clp: 125000000,
            price_uf: 3200,
            address: 'Calle Demo 123',
            county: 'Antofagasta',
            city: 'Antofagasta',
            region: 'Antofagasta',
            operationType: 'sale',
            status: 'approved',
            typeId: houseType.id,
            agentId: agent.id,
            moderatorId: moderator.id,
            bedrooms: 3,
            bathrooms: 2,
            areaM2: 110,
            hasParking: true
        }
    });

    console.log('Demo data ready');
    console.log('admin@portal.cl / Portal1234');
    console.log('moderador@portal.cl / Portal1234');
    console.log('agente@portal.cl / Portal1234');
    console.log('cliente@portal.cl / Portal1234');
};

seed()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await sequelize.close();
    });
