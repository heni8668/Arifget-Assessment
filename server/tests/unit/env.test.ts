import { parseEnv } from '../../src/config/env';

const base = {
  DATABASE_URL: 'postgres://u:p@localhost:5432/db',
  JWT_SECRET: 'x'.repeat(32),
};

describe('parseEnv', () => {
  it('rejects a JWT_SECRET shorter than 32 characters', () => {
    expect(() => parseEnv({ ...base, JWT_SECRET: 'short' })).toThrow(/JWT_SECRET/);
  });

  it('generates a random per-process JWT secret when none is set outside production', () => {
    const { JWT_SECRET, ...noSecret } = base;
    const a = parseEnv({ ...noSecret, NODE_ENV: 'development' }).JWT_SECRET;
    const b = parseEnv({ ...noSecret, NODE_ENV: 'test' }).JWT_SECRET;
    expect(a.length).toBeGreaterThanOrEqual(32);
    expect(a).not.toBe(b);
    expect(a).not.toBe(JWT_SECRET);
  });

  it('requires JWT_SECRET in production', () => {
    const { JWT_SECRET: _omit, ...noSecret } = base;
    expect(() => parseEnv({ ...noSecret, NODE_ENV: 'production' })).toThrow(/JWT_SECRET/);
  });

  it('lets local Docker opt in to a random secret in production mode', () => {
    const { JWT_SECRET: _omit, ...noSecret } = base;
    const env = parseEnv({ ...noSecret, NODE_ENV: 'production', ALLOW_EPHEMERAL_JWT_SECRET: 'true' });
    expect(env.JWT_SECRET.length).toBeGreaterThanOrEqual(32);
  });

  it('treats an empty JWT_SECRET as unset', () => {
    expect(() => parseEnv({ ...base, NODE_ENV: 'production', JWT_SECRET: '' })).toThrow(/JWT_SECRET/);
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
