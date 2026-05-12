// empezamos para la corta N°2
const bcryptjs = require('bcryptjs');
const { Op } = require('sequelize');
const { User, Role, Agency } = require('../models/initModels');
const generateToken = require('../utils/generateToken');
const validateRut = require('../utils/rutVerification');

// Registro de cliente con hashing seguro y rol Client por defecto.
const registerClient = async (req, res) => {
    try {
        const { name, lastName, email, rut, password, address, phone } = req.body;

        if (!name || !lastName || !email || !rut || !password) {
            return res.status(400).json({
                message: 'Los campos name, lastName, email, rut y password son obligatorios'
            });
        }
        // Pasa el rut por la función validadora. Si retorna false, responde con error 400
        if (!validateRut(rut)) {
            return res.status(400).json({
                message: 'El RUT ingresado no es válido'
            });
        }
        // Valida que la contraseña tenga mínimo 8 caracteres antes de procesarla.
        if (password.length < 8) {
            return res.status(400).json({
                message: 'La contraseña debe tener al menos 8 caracteres'
            });
        }
        //Búsqueda de duplicados
        const existingUser = await User.findOne({
            where: {
                [Op.or]: [{ email }, { rut }]
            }
        });
        //Busca en la BD si ya existe un usuario con ese email o ese rut
        if (existingUser) {
            return res.status(409).json({
                message: 'Ya existe un usuario con ese email o RUT'
            });
        }
        //Si encontró un usuario existente, responde 409 Conflict (recurso duplicado)


        const clientRole = await Role.findOne({ where: { name: 'Client' } });

        if (!clientRole) {
            return res.status(500).json({
                message: 'No existe el rol Client en la base de datos'
            });
        }

        // genera un "salt" con 10 rondas de complejidad
        const encryptedPassword = bcryptjs.hashSync(password, bcryptjs.genSaltSync(10));
        // el hashSync devuelve la contraseña hasheada, lista para guardar en la base de datos. El salt se genera con genSaltSync(10) y se aplica al hash de la contraseña. Esto asegura que cada contraseña tenga un hash único incluso si dos usuarios tienen la misma contraseña, gracias al salt.
        const user = await User.create({
            name,
            lastName,
            email,
            rut,
            password: encryptedPassword,
            address,
            phone,
            roleId: clientRole.id
        });

        const userWithRole = await User.findByPk(user.id, {
            include: [
                {
                    model: Role,
                    as: 'role',
                    attributes: ['id', 'name']
                }
            ]
        });

        const token = await generateToken(user.id);

        return res.status(201).json({
            message: 'Cliente registrado correctamente',
            token,
            user: userWithRole
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error inesperado al registrar cliente',
            detail: error.message
        });
    }
};
//Valida campos obligatorios → name, lastName, email, rut, password 
//Verifica que la contraseña tenga mínimo 8 caracteres

//  Inicio de sesión por email y contraseña con JWT.
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Debes enviar email y password'
            });
        }

        //
        const user = await User.findOne({
            where: { email },
            include: [
                {
                    model: Role,
                    as: 'role',
                    attributes: ['id', 'name']
                },
                {
                    model: Agency,
                    as: 'agency',
                    attributes: ['id', 'name', 'isActive']
                }
            ]
        });

        if (!user || !user.isActive) {
            return res.status(401).json({
                message: 'Credenciales inválidas'
            });
        }

        const validPassword = bcryptjs.compareSync(password, user.password);

        if (!validPassword) {
            return res.status(401).json({
                message: 'Credenciales inválidas'
            });
        }

        const token = await generateToken(user.id);

        return res.status(200).json({
            message: 'Inicio de sesión exitoso',
            token,
            user
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error inesperado al iniciar sesión',
            detail: error.message
        });
    }
};

//


module.exports = {
    registerClient,
    login
};



//como nota "usuario no encontrado" como "contraseña incorrecta" devuelven el mismo mensaje 'Credenciales inválidas'