# SurtiTelas Backend

Backend para la plataforma SurtiTelas - sistema de gestión para manufactura y comercialización de prendas de vestir/textiles.

## Stack

- Node.js + TypeScript + Express
- PostgreSQL + Prisma ORM
- Clean Architecture / DDD
- JWT + RBAC + Rate Limiting
- Event Bus (in-memory)

## Estructura

```
src/
├── config/          # env, database, app, swagger
├── modules/
│   ├── auth/        # Autenticación, usuarios, roles, permisos
│   ├── catalog/     # Productos, categorías
│   ├── customers/   # Clientes, cupos de crédito
│   ├── orders/      # Pedidos, checkout
│   ├── stock/       # Insumos, proveedores, movimientos
│   ├── production/  # Talleres, órdenes de producción
│   └── notifications/ # Notificaciones
└── shared/          # Errores, EventBus, HTTP helpers
```

## Setup

```bash
# Instalar dependencias
npm install

# Configurar .env
cp .env.example .env

# Generar cliente Prisma
npm run prisma:generate

# Ejecutar migración
npm run prisma:migrate

# Seed inicial
npm run prisma:seed

# Levantar servidor
npm run dev
```

## Variables de entorno

Ver `.env.example`.

## Documentación

Una vez corriendo el servidor, la documentación Swagger está disponible en:

```
http://localhost:3000/api/docs
```

## Endpoints principales

- `POST /api/v1/auth/login` - Login
- `GET /api/v1/auth/me` - Perfil usuario
- `GET /api/v1/catalog/products` - Listar productos
- `POST /api/v1/orders` - Crear pedido
- `GET /api/v1/customers` - Listar clientes
- `POST /api/v1/stock/movements` - Registrar movimiento de inventario
- `POST /api/v1/production/orders` - Crear orden de producción
- `GET /api/v1/notifications` - Listar notificaciones

## Scripts

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Servidor en desarrollo con watch |
| `npm run build` | Compilar TypeScript |
| `npm run start` | Ejecutar compilado |
| `npm run typecheck` | Verificar tipos |
| `npm run lint` | Linter |
| `npm run format` | Formatear código |
| `npm run prisma:generate` | Generar cliente Prisma |
| `npm run prisma:migrate` | Ejecutar migraciones |
| `npm run prisma:seed` | Seed inicial |
| `npm run prisma:studio` | Prisma Studio |

## Licencia

Privado - SurtiTelas
