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
            id: { type: 'string' },
            nombre: { type: 'string' },
            ciudad: { type: 'string' },
            tel: { type: 'string' },
            nit: { type: 'string' },
            cupoTotal: { type: 'number' },
            cupoUsado: { type: 'number' },
            deudaVencida: { type: 'number' },
            isTrustedCustomer: { type: 'boolean' },
            estado: { type: 'string', enum: ['ACTIVO', 'INACTIVO'] },
            pedidos: { type: 'number' },
          },
        },
        Product: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            ref: { type: 'string' },
            codigo: { type: 'string' },
            nombre: { type: 'string' },
            descripcion: { type: 'string' },
            categoria: { type: 'string' },
            precio: { type: 'number' },
            cantidadStock: { type: 'number' },
            stock: { type: 'string', enum: ['OK', 'Bajo stock', 'Agotado'] },
            publicado: { type: 'boolean' },
            tela: { type: 'string' },
            colores: { type: 'array', items: { type: 'string' } },
            tallas: { type: 'array', items: { type: 'string' } },
          },
        },
        Order: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            numero: { type: 'string' },
            cliente: { type: 'string' },
            asesor: { type: 'string' },
            fecha: { type: 'string', format: 'date-time' },
            total: { type: 'number' },
            items: { type: 'number' },
            estado: { type: 'string' },
            prioridad: { type: 'string' },
            itemsList: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  productId: { type: 'string' },
                  nombre: { type: 'string' },
                  precio: { type: 'number' },
                  cantidad: { type: 'number' },
                },
              },
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: { type: 'string' },
            message: { type: 'string' },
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
