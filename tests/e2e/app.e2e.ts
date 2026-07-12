import { test, expect } from '@playwright/test';

test.describe('E2E - Public endpoints', () => {
  test('should return healthy status', async ({ request }) => {
    const response = await request.get('/health');
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('healthy');
  });

  test('should list catalog products', async ({ request }) => {
    const response = await request.get('/api/v1/catalog/products');
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data).toBeDefined();
  });
});

test.describe('E2E - Auth flow', () => {
  test('should login and get token', async ({ request }) => {
    const response = await request.post('/api/v1/auth/login', {
      data: {
        email: 'admin@surtitelas.com',
        password: 'SurtiTelas2025*',
      },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data.accessToken).toBeDefined();
  });

  test('should return 401 without token', async ({ request }) => {
    const response = await request.get('/api/v1/auth/me');
    expect(response.status()).toBe(401);
  });
});
