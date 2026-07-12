import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/config/app';

describe('Integration Tests', () => {
  const app = createApp();

  describe('Health Check', () => {
    it('should return healthy status', async () => {
      const response = await request(app).get('/health');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('healthy');
      expect(response.body.data.timestamp).toBeDefined();
      expect(response.body.data.uptime).toBeDefined();
    });
  });

  describe('Catalog - Public endpoints', () => {
    it('should list products with pagination format', async () => {
      const response = await request(app)
        .get('/api/v1/catalog/products')
        .query({ page: 1, limit: 10 });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.data).toBeDefined();
      expect(Array.isArray(response.body.data.data)).toBe(true);
      expect(response.body.data.meta).toBeDefined();
    });

    it('should list categories', async () => {
      const response = await request(app).get('/api/v1/catalog/categories');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('Auth - Public endpoints', () => {
    it('should return 401 for protected endpoints without token', async () => {
      const response = await request(app).get('/api/v1/auth/me');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should return 401 for /orders without token', async () => {
      const response = await request(app).get('/api/v1/orders');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('Swagger docs', () => {
    it('should serve swagger UI or redirect', async () => {
      const response = await request(app).get('/api/docs');

      expect([200, 301]).toContain(response.status);
    });
  });

  describe('404 handling', () => {
    it('should return 404 for unknown routes', async () => {
      const response = await request(app).get('/api/v1/nonexistent');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('not_found');
    });
  });
});
