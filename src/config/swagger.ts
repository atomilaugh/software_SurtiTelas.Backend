import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import type { Express } from 'express';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'SurtiTelas API',
      version: '1.0.0',
      description: 'Backend API para la plataforma SurtiTelas - Manufactura y comercialización de prendas de vestir',
      contact: {
        name: 'SurtiTelas Team',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000/api/v1',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Customer: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'cliente-123' },
            nombre: { type: 'string', example: 'Juan Pérez' },
            ciudad: { type: 'string', example: 'Bogotá' },
            tel: { type: 'string', example: '3001234567' },
            nit: { type: 'string', example: '900123456-7' },
            cupoTotal: { type: 'number', example: 500000 },
            cupoUsado: { type: 'number', example: 120000 },
            deudaVencida: { type: 'number', example: 0 },
            isTrustedCustomer: { type: 'boolean', example: false },
            estado: { type: 'string', enum: ['ACTIVO', 'INACTIVO'], example: 'ACTIVO' },
            pedidos: { type: 'number', example: 3 },
          },
        },
        Product: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'prod-123' },
            ref: { type: 'string', example: 'REF-001' },
            codigo: { type: 'string', example: 'CAM-001' },
            nombre: { type: 'string', example: 'Camiseta básica' },
            descripcion: { type: 'string', example: 'Camiseta 100% algodón' },
            descripcionCorta: { type: 'string', example: 'Camiseta básica' },
            categoria: { type: 'string', example: 'Camisetas' },
            subcategoria: { type: 'string', example: 'Manga corta' },
            marca: { type: 'string', example: 'SurtiTelas' },
            precio: { type: 'number', example: 25000 },
            precioAnterior: { type: 'number', example: 30000 },
            descuento: { type: 'number', example: 17 },
            cantidadStock: { type: 'number', example: 100 },
            stock: { type: 'string', enum: ['OK', 'Bajo stock', 'Agotado'], example: 'OK' },
            estado: { type: 'string', enum: ['Activo', 'Inactivo'], example: 'Activo' },
            imagenes: { type: 'array', items: { type: 'string' }, example: ['https://cdn.surtitelas.com/img1.jpg'] },
            imagenPrincipal: { type: 'string', example: 'https://cdn.surtitelas.com/img1.jpg' },
            publicado: { type: 'boolean', example: true },
            destacado: { type: 'boolean', example: false },
            oferta: { type: 'boolean', example: true },
            nuevo: { type: 'boolean', example: false },
            masVendido: { type: 'boolean', example: true },
            tela: { type: 'string', example: 'Algodón' },
            colores: { type: 'array', items: { type: 'string' }, example: ['Blanco', 'Negro'] },
            tallas: { type: 'array', items: { type: 'string' }, example: ['S', 'M', 'L'] },
          },
        },
        Order: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'order-123' },
            numero: { type: 'string', example: 'PED-000001' },
            cliente: { type: 'string', example: 'Juan Pérez' },
            asesor: { type: 'string', example: 'María Gómez' },
            fecha: { type: 'string', format: 'date-time', example: '2025-07-12T00:00:00.000Z' },
            total: { type: 'number', example: 50000 },
            items: { type: 'number', example: 2 },
            estado: { type: 'string', example: 'Nuevo' },
            prioridad: { type: 'string', enum: ['Estándar', 'Prioritario'], example: 'Estándar' },
            observaciones: { type: 'string', example: 'Entregar en la mañana' },
            itemsList: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  productId: { type: 'string', example: 'prod-123' },
                  nombre: { type: 'string', example: 'Camiseta básica' },
                  precio: { type: 'number', example: 25000 },
                  cantidad: { type: 'number', example: 2 },
                },
              },
              example: [
                { productId: 'prod-123', nombre: 'Camiseta básica', precio: 25000, cantidad: 2 },
              ],
            },
            createdAt: { type: 'string', format: 'date-time', example: '2025-07-12T00:00:00.000Z' },
            updatedAt: { type: 'string', format: 'date-time', example: '2025-07-12T00:00:00.000Z' },
          },
        },
        PaginatedProducts: {
          type: 'object',
          properties: {
            data: {
              type: 'array',
              items: { $ref: '#/components/schemas/Product' },
            },
            meta: {
              type: 'object',
              properties: {
                totalRecords: { type: 'number', example: 100 },
                page: { type: 'number', example: 1 },
                limit: { type: 'number', example: 10 },
                totalPages: { type: 'number', example: 10 },
                links: {
                  type: 'object',
                  properties: {
                    self: { type: 'string', example: 'http://localhost:3000/api/v1/catalog/products?page=1&limit=10' },
                    first: { type: 'string', example: 'http://localhost:3000/api/v1/catalog/products?page=1&limit=10' },
                    last: { type: 'string', example: 'http://localhost:3000/api/v1/catalog/products?page=10&limit=10' },
                    next: { type: 'string', example: 'http://localhost:3000/api/v1/catalog/products?page=2&limit=10' },
                    prev: { type: 'string' },
                  },
                },
              },
            },
          },
        },
        PaginatedOrders: {
          type: 'object',
          properties: {
            data: {
              type: 'array',
              items: { $ref: '#/components/schemas/Order' },
            },
            meta: {
              type: 'object',
              properties: {
                totalRecords: { type: 'number', example: 50 },
                page: { type: 'number', example: 1 },
                limit: { type: 'number', example: 10 },
                totalPages: { type: 'number', example: 5 },
                links: {
                  type: 'object',
                  properties: {
                    self: { type: 'string', example: 'http://localhost:3000/api/v1/orders?page=1&limit=10' },
                    first: { type: 'string', example: 'http://localhost:3000/api/v1/orders?page=1&limit=10' },
                    last: { type: 'string', example: 'http://localhost:3000/api/v1/orders?page=5&limit=10' },
                    next: { type: 'string', example: 'http://localhost:3000/api/v1/orders?page=2&limit=10' },
                    prev: { type: 'string' },
                  },
                },
              },
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: { type: 'string', example: 'not_found' },
            message: { type: 'string', example: 'Recurso no encontrado' },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/modules/**/presentation/routes/*.ts'],
};

const specs = swaggerJsdoc(options);

export const setupSwagger = (app: Express) => {
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(specs, { explorer: true }));
};

export { specs };
