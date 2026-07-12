import { test, expect } from '@playwright/test';

const BASE = 'http://localhost:3000';
let adminToken = '';
let adminUserId = '';
let customerId = '';
let orderId = '';

test.beforeAll(async ({ request }) => {
  const loginResponse = await request.post(`${BASE}/api/v1/auth/login`, {
    data: {
      email: 'admin@surtitelas.com',
      password: 'SurtiTelas2025*',
    },
  });
  const loginBody = await loginResponse.json();
  adminToken = loginBody.data.accessToken;

  const meResponse = await request.get(`${BASE}/api/v1/auth/me`, {
    headers: {
      Authorization: `Bearer ${adminToken}`,
    },
  });
  const meBody = await meResponse.json();
  adminUserId = meBody.data.id;
});

test.describe('E2E - Public endpoints', () => {
  test('should return healthy status', async ({ request }) => {
    const response = await request.get(`${BASE}/health`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('ok');
  });

  test('should list catalog products', async ({ request }) => {
    const response = await request.get(`${BASE}/api/v1/catalog/products`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data).toBeDefined();
    expect(body.data.data).toBeDefined();
    expect(Array.isArray(body.data.data)).toBe(true);
    expect(body.data.data.length).toBeGreaterThanOrEqual(0);
  });

  test('should list catalog categories', async ({ request }) => {
    const response = await request.get(`${BASE}/api/v1/catalog/categories`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data).toBeDefined();
  });
});

test.describe('E2E - Auth flow', () => {
  test('should return 401 without token', async ({ request }) => {
    const response = await request.get(`${BASE}/api/v1/auth/me`);
    expect(response.status()).toBe(401);
  });

  test('should return current user with token', async ({ request }) => {
    const response = await request.get(`${BASE}/api/v1/auth/me`, {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data.email).toBe('admin@surtitelas.com');
  });
});

test.describe('E2E - Catalog CRUD', () => {
  test('should create a product', async ({ request }) => {
    const response = await request.post(`${BASE}/api/v1/catalog/products`, {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
      data: {
        ref: `REF-E2E-${Date.now()}`,
        nombre: 'Producto E2E',
        categoria: 'Camisetas',
        precio: 10000,
        cantidadStock: 10,
        stock: 'OK',
        estado: 'Activo',
        tela: 'Algodón',
        colores: ['Blanco'],
        tallas: ['M'],
        imagenes: [],
        publicado: true,
      },
    });

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data.ref).toContain('REF-E2E-');
  });

  test('should list products after creation', async ({ request }) => {
    const response = await request.get(`${BASE}/api/v1/catalog/products?page=1&limit=10`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data).toBeDefined();
  });
});

test.describe('E2E - Customers and Orders', () => {
  test('should create a customer', async ({ request }) => {
    const response = await request.post(`${BASE}/api/v1/customers`, {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
      data: {
        nombre: 'Cliente E2E',
        telefono: '3000000000',
        nit: 'E2E-001',
        cupoTotal: 500000,
        cupoUsado: 0,
        deudaVencida: 0,
        isTrustedCustomer: false,
        estado: 'ACTIVO',
      },
    });

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.success).toBe(true);
    customerId = body.data.id;
  });

  test('should create an order for the customer', async ({ request }) => {
    const createResponse = await request.post(`${BASE}/api/v1/orders`, {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
      data: {
        clienteId: customerId,
        asesorId: adminUserId,
        itemsList: [
          {
            nombre: 'Camiseta E2E',
            precio: 10000,
            cantidad: 2,
          },
        ],
        prioridad: 'Estándar',
        observaciones: 'Pedido de prueba E2E',
      },
    });

    expect(createResponse.status()).toBe(201);
    const createBody = await createResponse.json();
    expect(createBody.success).toBe(true);
    expect(createBody.data.id).toBeDefined();
    orderId = createBody.data.id;
  });

  test('should get orders list', async ({ request }) => {
    const listResponse = await request.get(`${BASE}/api/v1/orders`, {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    });
    expect(listResponse.status()).toBe(200);
    const listBody = await listResponse.json();
    expect(listBody.success).toBe(true);
    expect(listBody.data).toBeDefined();
  });

  test('should update order status', async ({ request }) => {
    const statusResponse = await request.patch(`${BASE}/api/v1/orders/${orderId}/status`, {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
      data: {
        estado: 'En producción',
      },
    });

    expect(statusResponse.status()).toBe(200);
    const statusBody = await statusResponse.json();
    expect(statusBody.success).toBe(true);
    expect(statusBody.data.estado).toBe('En producción');
  });
});

test.describe('E2E - Stock module', () => {
  test('should list raw materials', async ({ request }) => {
    const response = await request.get(`${BASE}/api/v1/stock/raw-materials?page=1&limit=10`, {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data).toBeDefined();
  });

  test('should list suppliers', async ({ request }) => {
    const response = await request.get(`${BASE}/api/v1/stock/suppliers?page=1&limit=10`, {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data).toBeDefined();
  });

  test('should list movements', async ({ request }) => {
    const response = await request.get(`${BASE}/api/v1/stock/movements?page=1&limit=10`, {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data).toBeDefined();
  });
});

test.describe('E2E - Production module', () => {
  test('should list workshops', async ({ request }) => {
    const response = await request.get(`${BASE}/api/v1/production/workshops?page=1&limit=10`, {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data).toBeDefined();
  });

  test('should list production orders', async ({ request }) => {
    const response = await request.get(`${BASE}/api/v1/production/orders?page=1&limit=10`, {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data).toBeDefined();
  });
});

test.describe('E2E - Notifications', () => {
  test('should list notifications', async ({ request }) => {
    const response = await request.get(`${BASE}/api/v1/notifications?page=1&limit=10`, {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data).toBeDefined();
  });
});
