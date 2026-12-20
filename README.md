# kairo

API de punto de venta para varios negocios en una misma aplicación. Cada negocio (tenant) tiene su plan, sus usuarios con roles y, más adelante, sus productos, ventas y pagos, todo en una sola base PostgreSQL.

Proyecto personal en desarrollo, hecho con NestJS, TypeORM y PostgreSQL.

## Estado

| Módulo | Estado |
|---|---|
| Registro de usuarios | Listo |
| Inicio de sesión con access y refresh token | Listo |
| Tenants: crear, listar con paginación y filtros, editar, desactivar y restaurar | Listo |
| Guard por rol (`TEMPORAL`, `OWNER`, `ADMIN`, `EMPLOYMENT`) | Listo |
| Planes | Crear listo, consultar y editar pendiente |
| Productos, ventas, detalle de venta y pagos | Pendiente |

## Cómo funciona

**Registro.** `POST /api/v1/users` crea el usuario con el rol `TEMPORAL` y devuelve un token. Las contraseñas se guardan con bcrypt.

**Crear el negocio.** Con ese token, `POST /api/v1/tenants` crea el tenant en una transacción. El mismo usuario queda ligado al tenant como `OWNER`, y un usuario solo puede ser dueño de un tenant.

**Sesión.** `POST /api/v1/auth` devuelve un access token y un refresh token. El refresh token se guarda como hash SHA-256 en `log_user` y se compara en tiempo constante (`timingSafeEqual`). Cada `POST /api/v1/auth/refresh` lo rota y vuelve a leer el rol y el tenant de la base, así que después de crear el negocio el nuevo token ya dice `OWNER`. `PATCH /api/v1/auth/logout` lo revoca. Si el correo no existe o la contraseña está mal, la respuesta es la misma.

**Idempotencia.** Las peticiones de creación llevan un campo `key`. Si se repite, la API devuelve el registro que ya existe en lugar de duplicarlo, solo a quien lo creó. A cualquier otra persona le responde 409.

**Seguridad por defecto.** Un guard global de JWT protege todas las rutas, salvo las marcadas con `@Public()`. Otro guard global revisa el rol cuando la ruta usa `@Roles()`. Las entradas se validan con `class-validator`, con `whitelist` y `forbidNonWhitelisted`.

### Modelo de datos

```
plan 1───* tenants 1───* user *───1 role
               │
               ├──* products ──── sales_details
               └──* sales ─────── sales_details
user 1───* log_user   (inicios de sesión y refresh tokens)
```

Productos, ventas y su detalle tienen ya sus tablas; pagos todavía no. Las entidades comparten `id`, `key`, `isActive` y las fechas de creación, actualización y borrado lógico.

## Levantarlo

Necesitas Node 22 y Docker.

```bash
git clone https://github.com/EberAldi/kairo.git
cd kairo
cp .env.example .env          # cambia los secretos JWT
docker compose up -d          # PostgreSQL en el puerto 5432
npm install
npm run start:dev
```

- API: http://localhost:3000/api/v1
- Documentación Swagger: http://localhost:3000/api/docs

En desarrollo, TypeORM crea las tablas solo (`synchronize: true`).

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run start:dev` | Levanta la API y la recarga al guardar |
| `npm run build` | Compila a `dist/` |
| `npm run lint` | Revisa el código con ESLint |
| `npm test` | Corre las pruebas con Jest |

## Siguientes pasos

- Filtrar cada consulta por el tenant del usuario
- Productos, ventas y pagos
- Migraciones de TypeORM en lugar de `synchronize`
- Pruebas del flujo de registro, sesión y tenants
