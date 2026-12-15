import { describe, expect, it } from 'vitest';
import { parseEnv } from '../src/config/env.js';

describe('Environment validation (parseEnv)', () => {
  it('parses valid environment variables and applies defaults', () => {
    const parsed = parseEnv({});

    expect(parsed.NODE_ENV).toBe('development');
    expect(parsed.PORT).toBe(3000);
    expect(parsed.LOG_LEVEL).toBe('info');
    expect(parsed.CORS_ORIGIN).toBe('http://localhost:5173');
  });

  it('fails fast with a clear message when PORT is invalid', () => {
    expect(() => parseEnv({ PORT: 'not-a-number' })).toThrowError(
      /Invalid environment variables:[\s\S]*PORT/,
    );
  });

  it('fails fast when PORT is out of valid range or empty', () => {
    expect(() => parseEnv({ PORT: '' })).toThrowError(/Invalid environment variables:[\s\S]*PORT/);
    expect(() => parseEnv({ PORT: '70000' })).toThrowError(
      /Invalid environment variables:[\s\S]*PORT/,
    );
  });

  it('fails fast when NODE_ENV or CORS_ORIGIN is invalid', () => {
    expect(() => parseEnv({ NODE_ENV: 'staging' })).toThrowError(
      /Invalid environment variables:[\s\S]*NODE_ENV/,
    );
    expect(() => parseEnv({ CORS_ORIGIN: 'not-a-url' })).toThrowError(
      /Invalid environment variables:[\s\S]*CORS_ORIGIN/,
    );
  });

  it('fails fast when optional DATABASE_URL is provided with an invalid URL', () => {
    expect(() => parseEnv({ DATABASE_URL: 'invalid-db-url' })).toThrowError(
      /Invalid environment variables:[\s\S]*DATABASE_URL/,
    );
  });
});
