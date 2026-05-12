# Portal Inmobiliario - Control 2

Backend REST para una plataforma inmobiliaria con autenticación JWT, autorización por roles, validaciones de negocio y base de datos SQLite.

## Tecnologías utilizadas

- Node.js
- Express.js
- Sequelize
- SQLite
- JWT (`jsonwebtoken`)
- `bcryptjs`
- `dotenv`
- `cors`
- `morgan`
- `express-validator`

## Requisitos previos

- Node.js 18+ (recomendado 20+)
- npm

## Configuración del proyecto

1. Instalar dependencias:

```bash
npm install
```

2. Crear el archivo `.env` usando como base `.env.example`.

Contenido mínimo sugerido:



Ejemplo de env
Entorno backend Control 2
NODE_ENV=development
PORT=8080
DB_NAME=portal_inmobiliario_control2
JWT_SECRET=cambia_este_valor_por_un_token_seguro

# Seed de administrador inicial (opcional, tienen valores por defecto)
ADMIN_NAME=Administrador
ADMIN_LAST_NAME=Sistema
ADMIN_EMAIL=admin@control2.cl
ADMIN_RUT=11111111-1
ADMIN_PASSWORD=Admin1234!
```

3. Levantar el backend:

```bash
npm run dev
```

El servidor quedará disponible en:

`http://localhost:8080`

## Scripts

- `npm run dev`: inicia en modo desarrollo con nodemon.
- `npm run start`: inicia con node.
- `npm run db:migrate:up`: ejecuta migraciones con sequelize-cli.
- `npm run db:migrate:down`: revierte la última migración.
- `npm run db:seed`: ejecuta seeders con sequelize-cli.

## Seed automático incluido

Al iniciar el backend se cargan automáticamente:

- Roles: `Admin`, `Moderator`, `Client`, `Agent`.
- Tipos de propiedad: `House`, `Apartment`, `Office`, `Commercial`, `Other`.
- Usuario administrador inicial (si no existe).

## Roles y permisos (resumen)

- `Admin`: control global de usuarios, agencias, propiedades y consultas.
- `Moderator`: administra recursos de su propia agencia.
- `Agent`: gestiona solo sus propiedades y consultas asociadas.
- `Client`: registro/login, favoritos y consultas de propiedades.

## Endpoints principales

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`

### Users

- `GET /api/users`
- `POST /api/users`
- `GET /api/users/:id`
- `PATCH /api/users/:id`
- `PATCH /api/users/:id/deactivate`

### Agencies

- `POST /api/agencies`
- `GET /api/agencies`
- `GET /api/agencies/:id`
- `PATCH /api/agencies/:id`
- `PATCH /api/agencies/:id/deactivate`

### Properties

- `POST /api/properties`
- `GET /api/properties`
- `GET /api/properties/:id`
- `PATCH /api/properties/:id`
- `PATCH /api/properties/:id/deactivate`

### Favorites

- `POST /api/favorites`
- `GET /api/favorites`
- `DELETE /api/favorites/:id`

### Consultations

- `POST /api/consultations`
- `GET /api/consultations`
- `GET /api/consultations/:id`
- `PATCH /api/consultations/:id/reply`
- `PATCH /api/consultations/:id/status`

## Postman

Se incluye colección lista para importar en:

`documents/control2_postman_collection.json`

Pasos recomendados:

1. Importar colección.
2. Ejecutar `Login Admin` y guardar token en variable `adminToken`.
3. Crear agencia y agente.
4. Ejecutar `Login Agent` y guardar token en `agentToken`.
5. Registrar cliente y guardar token en `clientToken`.
6. Probar flujo de propiedad, favoritos y consultas.

## Notas de validación

- Contraseñas se almacenan hasheadas.
- El backend no retorna contraseñas en respuestas.
- Se aplican validaciones de email, RUT, estado, existencia de relaciones y permisos.
- Se usa eliminación lógica (`isActive`, `deletedAt`) en entidades principales.
