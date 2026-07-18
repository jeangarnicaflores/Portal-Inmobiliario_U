# Arquitectura de Control 3

## Decision implementada

El sistema tiene dos interfaces independientes que consumen una sola API REST:

- Aplicacion movil Expo/React Native para `Client` y `Agent`.
- Plataforma web HTML, CSS y JavaScript para `Admin`, `Moderator` y paginas publicas.

La web y la API son entregadas por Express en el puerto `5000`. Durante el
desarrollo, Metro/Expo usa el puerto `8081` para enviar el codigo de la app al
emulador o telefono. Un APK instalado no necesita Metro ni el puerto `8081`.

```text
App Expo (Client / Agent) ---- HTTP + JWT ----+
                                              |
                                              v
Web /web (Admin / Moderator) ---> Express :5000 ---> Sequelize ---> SQLite
Paginas publicas --------------> API /api

Metro/Expo :8081 ---- solo desarrollo ----> App Expo
```

## Estructura

```text
frontend/
|-- mobile/
|   |-- App.js
|   |-- app.json
|   |-- package.json
|   |-- assets/
|   `-- src/
|       |-- api/
|       |-- components/
|       |-- context/
|       |-- navigation/
|       |-- screens/
|       `-- theme/
|-- web/
|   |-- index.html
|   |-- styles.css
|   `-- app.js
`-- shared/
    `-- api.js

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

## Aplicacion movil

La sesion se guarda mediante `expo-secure-store`. El navegador web mantiene su
propia sesion; los clientes HTTP no se comparten porque React Native no dispone
de `window` ni `localStorage`.

### Cliente

- Registro e inicio de sesion.
- Busqueda y filtro por operacion.
- Listado y detalle de propiedades.
- Favoritos.
- Creacion y seguimiento de consultas.
- Cierre de consultas.
- Perfil, configuracion de API y desregistro.

### Agente

- Inicio de sesion.
- Listado de propiedades propias.
- Creacion y edicion de propiedades.
- Desactivacion logica de propiedades.
- Revision y respuesta de consultas recibidas.
- Perfil, configuracion de API y desregistro.

`Admin` y `Moderator` son rechazados por el guard de sesion de la app movil.

## Plataforma web

- Landing publica.
- Politica de privacidad.
- Solicitud publica de eliminacion de cuenta.
- Panel de Administrador.
- Panel de Moderador.

`Client` y `Agent` no pueden abrir el panel privado web.

## Seguridad y autorizacion

1. Login o registro entrega un JWT.
2. El cliente agrega `Authorization: Bearer <token>` a peticiones privadas.
3. `validateToken` valida identidad y vigencia.
4. `verifyRole` limita cada endpoint por rol.
5. Los controladores comprueban propiedad del recurso y alcance de agencia.
6. Propiedades y cuentas usan desactivacion logica cuando corresponde.

## Puertos

| Servicio | Puerto | Duracion |
| --- | ---: | --- |
| API REST y plataforma web | `5000` | Desarrollo y despliegue |
| Metro/Expo | `8081` | Solo desarrollo movil |
| Aplicacion instalada | No abre puerto | Consume la API en `5000` |

El comando `npm run dev:all` levanta los dos procesos de desarrollo desde una
sola terminal.
