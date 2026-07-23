# Portal Inmobiliario - Control 2

Entrega de Control 3 con una aplicacion movil Expo para Cliente y Agente, una
plataforma web para Administrador y Moderador, y una API REST compartida.

## Estudiante

- RUT: 208321870

## Tecnologias

- Mobile: Expo SDK 54, React Native y Secure Store.
- Web: HTML, CSS y JavaScript.
- Backend: Node.js, Express, Sequelize y SQLite.
- Seguridad: JWT, bcrypt y autorizacion por roles.

## Requisitos

- Node.js LTS.
- npm.
- Expo Go en el telefono, o un emulador Android/iOS.

## Instalacion inicial

Desde la raiz del repositorio, en PowerShell:

```powershell
cmd /c npm install
cmd /c npm run mobile:install
Copy-Item .env.example .env
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copiar el secreto generado y reemplazar `JWT_SECRET` dentro de `.env`. Luego
crear los usuarios y datos de demostracion:

```powershell
cmd /c npm run seed:demo
```

## Correr todo

Un solo comando abre el backend/web y el servidor de desarrollo de Expo:

```powershell
cmd /c npm run dev:all
```

Este comando es util para levantar los procesos rapidamente, pero algunas
terminales pueden ocultar el QR de Expo al combinar ambas salidas.

Servicios iniciados:

| Servicio | Direccion |
| --- | --- |
| Web y API | `http://localhost:5000` |
| Plataforma web | `http://localhost:5000/web/` |
| Estado de API | `http://localhost:5000/api/health` |
| Expo/Metro | `http://localhost:8081` aproximadamente |

Expo usa un segundo puerto solamente mientras se desarrolla. La aplicacion
instalada no abre ese puerto; consume la API del puerto `5000`.

## Correr por separado

Esta es la forma recomendada para probar con Expo Go porque muestra el QR.

Terminal 1, desde la raiz del proyecto, backend y web:

```powershell
cmd /c npm run dev
```

Terminal 2, aplicacion Expo por red local:

```powershell
cd frontend/mobile
cmd /c npx expo start --lan --clear
```

## Conexion desde Expo

Escanear con Expo Go el QR mostrado en la Terminal 2. El telefono y el
computador deben estar conectados a la misma red Wi-Fi.

Cuando Expo se inicia con `--lan`, la app detecta la IP del computador y
completa `Servidor API` automaticamente. Normalmente no es necesario cambiarlo.

Direcciones usadas segun el entorno:

- Emulador Android: `http://10.0.2.2:5000`.
- Simulador iOS: `http://localhost:5000`.
- Telefono con Expo Go: `http://IP_DEL_PC:5000`.

Si la deteccion automatica falla, consultar la IPv4 del computador:

```powershell
ipconfig
```

Luego escribir en `Servidor API`, por ejemplo:

```text
http://192.168.0.27:5000
```

## Usuarios de prueba

Todos usan la contrasena `Portal1234`.

| Rol | Email | Interfaz |
| --- | --- | --- |
| Admin | `admin@portal.cl` | Web `/web/` |
| Moderator | `moderador@portal.cl` | Web `/web/` |
| Agent | `agente@portal.cl` | Aplicacion Expo |
| Client | `cliente@portal.cl` | Aplicacion Expo |

## Funcionalidades de Control 3

Aplicacion móvil:

- Cliente: registro, login, propiedades, filtros, detalle, favoritos, consultas,
  perfil y desregistro.
- Agente: login, propiedades propias, crear, editar, desactivar, revisar y
  responder consultas, perfil y desregistro.
- La sesion se almacena con `expo-secure-store`.
- Admin y Moderator no pueden ingresar a la aplicacion movil.

Plataforma web:

- Landing, privacidad y solicitud publica de eliminacion.
- Panel de Administrador para usuarios, agencias, moderadores y supervision.
- Panel de Moderador para agencias, propiedades y consultas.
- Client y Agent no pueden ingresar al panel web.

## Estructura

```text
frontend/
|-- mobile/                  # Proyecto Expo / React Native
|   |-- assets/
|   |-- src/api/
|   |-- src/components/
|   |-- src/context/
|   |-- src/navigation/
|   `-- src/screens/
|-- web/                     # Plataforma web normal
`-- shared/                  # Cliente HTTP exclusivo de la web

src/
|-- config/
|-- controllers/
|-- middlewares/
|-- models/
|-- routes/
|-- scripts/
|-- utils/
|-- app.js
`-- server.js
```

## Variables de entorno backend

```env
NODE_ENV=development
PORT=5000
DB_NAME=portal_inmobiliario
JWT_SECRET=replace_this_with_a_secure_32_byte_hex_secret
```

La app Expo permite definir la URL desde el login. Opcionalmente se puede crear
`frontend/mobile/.env` desde su ejemplo:

```env
EXPO_PUBLIC_API_URL=
```

## Endpoints principales

```text
POST   /api/auth/register
POST   /api/auth/login

GET    /api/properties
GET    /api/properties/:id
POST   /api/properties
PUT    /api/properties/:id
DELETE /api/properties/:id

GET    /api/favorites
POST   /api/favorites
DELETE /api/favorites/:propertyId

GET    /api/consultations
POST   /api/consultations
PATCH  /api/consultations/:id/respond
PATCH  /api/consultations/:id/status

PATCH  /api/users/me/deactivate
POST   /api/account-deletion-requests
GET    /api/account-deletion-requests
PATCH  /api/account-deletion-requests/:id
```

## Pruebas rapidas

Con el servidor corriendo:

```powershell
Invoke-WebRequest -Uri http://localhost:5000/api/health
Invoke-WebRequest -Uri http://localhost:5000/api/properties
cmd /c npm run mobile:doctor
```

## Documentacion

- [Arquitectura de Control 3](documents/control-3-architecture.md)
- [Diagrama de arquitectura](documents/architecture_diagram.puml)
- [Diagrama de base de datos](documents/db_diagram.puml)
