import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

interface HealthResponse {
  status: string;
  uptime: number;
  timestamp: string;
}

interface ErrorResponse {
  error: {
    code: string;
    message: string;
  };
}

describe('Express app baseline', () => {
  const app = createApp();

  describe('GET /health', () => {
    it('returns 200 with status ok, uptime, and ISO timestamp', async () => {
      const response = await request(app).get('/health');
      const body = response.body as HealthResponse;

      expect(response.status).toBe(200);
      expect(body.status).toBe('ok');
      expect(typeof body.uptime).toBe('number');
      expect(body.uptime).toBeGreaterThanOrEqual(0);
      expect(typeof body.timestamp).toBe('string');
      expect(Number.isNaN(Date.parse(body.timestamp))).toBe(false);
    });
  });

  describe('404 handler', () => {
    it('returns 404 with structured JSON error for unknown routes', async () => {
      const response = await request(app).get('/unknown-route');
      const body = response.body as ErrorResponse;

      expect(response.status).toBe(404);
      expect(body).toEqual({
        error: {
          code: 'NOT_FOUND',
          message: 'Route GET /unknown-route not found',
        },
      });
    });
  });

  describe('Central error handler', () => {
    it('returns 400 INVALID_JSON when request body contains malformed JSON', async () => {
      const response = await request(app)
        .post('/health')
        .set('Content-Type', 'application/json')
        .send('{"broken":');
      const body = response.body as ErrorResponse;

      expect(response.status).toBe(400);
      expect(body).toEqual({
        error: {
          code: 'INVALID_JSON',
          message: 'Malformed JSON request body',
        },
      });
    });
  });
});
