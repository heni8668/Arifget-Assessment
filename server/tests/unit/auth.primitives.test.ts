import jwt from 'jsonwebtoken';
import { hashPassword, verifyAgainstDummy, verifyPassword } from '../../src/auth/password';
import { ALL_PERMISSIONS, hasPermission, ROLE_PERMISSIONS } from '../../src/auth/permissions';
import {
  generateRefreshToken,
  hashRefreshToken,
  signAccessToken,
  verifyAccessToken,
} from '../../src/auth/tokens';

describe('password', () => {
  it('verifies the right password and rejects a wrong one', async () => {
    const hash = await hashPassword('Secret123');
    expect(hash).toMatch(/^\$argon2id\$/);
    expect(await verifyPassword(hash, 'Secret123')).toBe(true);
    expect(await verifyPassword(hash, 'secret123')).toBe(false);
  });

  it('returns false instead of throwing for a malformed hash', async () => {
    expect(await verifyPassword('not-a-hash', 'x')).toBe(false);
  });

  it('dummy verification always fails', async () => {
    expect(await verifyAgainstDummy('anything')).toBe(false);
  });
});

describe('access tokens', () => {
  it('round-trips sub and role', () => {
    const token = signAccessToken({ sub: 'user-1', role: 'client' });
    expect(verifyAccessToken(token)).toEqual({ sub: 'user-1', role: 'client' });
  });

  it('rejects a tampered token', () => {
    const token = signAccessToken({ sub: 'user-1', role: 'client' });
    const [h, , s] = token.split('.');
    const forged = Buffer.from(JSON.stringify({ sub: 'user-1', role: 'admin' })).toString('base64url');
    expect(() => verifyAccessToken(`${h}.${forged}.${s}`)).toThrow(expect.objectContaining({ code: 'UNAUTHENTICATED' }));
  });

  it('rejects an expired token', () => {
    const expired = jwt.sign({ sub: 'u', role: 'client' }, process.env.JWT_SECRET!, { expiresIn: -10 });
    expect(() => verifyAccessToken(expired)).toThrow(expect.objectContaining({ code: 'UNAUTHENTICATED' }));
  });

  it('rejects a token signed with "none"', () => {
    const unsigned = jwt.sign({ sub: 'u', role: 'admin' }, '', { algorithm: 'none' });
    expect(() => verifyAccessToken(unsigned)).toThrow(expect.objectContaining({ code: 'UNAUTHENTICATED' }));
  });
});

describe('refresh tokens', () => {
  it('are 256-bit base64url values with a matching sha256 hash', () => {
    const a = generateRefreshToken();
    const b = generateRefreshToken();
    expect(a.token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(a.token).not.toBe(b.token);
    expect(hashRefreshToken(a.token)).toBe(a.hash);
    expect(a.hash).not.toBe(a.token);
  });
});

describe('permissions', () => {
  it.each([
    ['client', 'review:create', true],
    ['client', 'saved:write', true],
    ['admin', 'review:create', false],
    ['freelancer', 'category:manage', false],
    ['freelancer', 'service:manage:own', true],
    ['admin', 'freelancer:moderate', true],
  ] as const)('%s has %s: %s', (role, permission, expected) => {
    expect(hasPermission(role, permission)).toBe(expected);
  });

  it('assigns every permission to exactly one role', () => {
    const assigned = Object.values(ROLE_PERMISSIONS).flat();
    expect([...assigned].sort()).toEqual([...ALL_PERMISSIONS].sort());
  });
});
