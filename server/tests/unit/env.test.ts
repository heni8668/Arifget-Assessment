import { parseEnv } from '../../src/config/env';

const base = {
  DATABASE_URL: 'postgres://u:p@localhost:5432/db',
  JWT_SECRET: 'x'.repeat(32),
};

describe('parseEnv', () => {
  it('rejects a JWT_SECRET shorter than 32 characters', () => {
    expect(() => parseEnv({ ...base, JWT_SECRET: 'short' })).toThrow(/JWT_SECRET/);
  });

  it('splits CORS_ORIGINS into a trimmed list', () => {
    expect(parseEnv({ ...base, CORS_ORIGINS: 'a, b' }).CORS_ORIGINS).toEqual(['a', 'b']);
  });

  it('defaults PORT to 4000', () => {
    expect(parseEnv(base).PORT).toBe(4000);
  });

  it('parses COOKIE_SECURE as a boolean', () => {
    expect(parseEnv({ ...base, COOKIE_SECURE: 'true' }).COOKIE_SECURE).toBe(true);
    expect(parseEnv({ ...base, COOKIE_SECURE: 'false' }).COOKIE_SECURE).toBe(false);
  });
});
