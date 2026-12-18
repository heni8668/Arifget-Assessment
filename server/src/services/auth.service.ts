import { randomUUID } from 'node:crypto';
import { hashPassword, verifyAgainstDummy, verifyPassword } from '../auth/password';
import { permissionsFor, type Permission } from '../auth/permissions';
import { generateRefreshToken, hashRefreshToken, REFRESH_TOKEN_TTL_MS, signAccessToken } from '../auth/tokens';
import type { Repositories, TransactionRunner } from '../container';
import type { UserRecord } from '../repositories/user.repository';
import type { Role } from '../types/auth';
import { ApiError } from '../utils/ApiError';
import { nextFreeSlug, slugify } from '../utils/slugify';
import type { LoginInput, RegisterInput } from '../validators/auth.validators';

export interface AuthUserDTO {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  permissions: Permission[];
  freelancerSlug: string | null;
}

export interface AuthResultDTO {
  user: AuthUserDTO;
  accessToken: string;
}

/** What controllers receive: the public result plus the refresh token destined for the cookie. */
export interface SessionResult {
  result: AuthResultDTO;
  refreshToken: string;
}

const INVALID_CREDENTIALS = 'Invalid email or password';
const DEFAULT_LOCATION = 'Ethiopia';
const DEFAULT_HOURLY_RATE = 500;
const PG_UNIQUE_VIOLATION = '23505';

const defaultAvatar = (seed: string) =>
  `https://randomuser.me/api/portraits/lego/${[...seed].reduce((n, c) => n + c.charCodeAt(0), 0) % 10}.jpg`;

class SessionRevokedError extends Error {}

export function createAuthService({ repos, transaction }: { repos: Repositories; transaction: TransactionRunner }) {
  function toAuthUser(user: UserRecord, freelancerSlug: string | null): AuthUserDTO {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      permissions: permissionsFor(user.role),
      freelancerSlug,
    };
  }

  /** Issues an access token and stores a new refresh token (a new family unless one is given). */
  async function issueSession(
    r: Repositories,
    user: UserRecord,
    freelancerSlug: string | null,
    familyId: string = randomUUID(),
  ): Promise<SessionResult & { refreshTokenId: string }> {
    const { token, hash } = generateRefreshToken();
    const refreshTokenId = await r.refreshTokens.create({
      userId: user.id,
      familyId,
      tokenHash: hash,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
    });
    return {
      refreshToken: token,
      refreshTokenId,
      result: { user: toAuthUser(user, freelancerSlug), accessToken: signAccessToken({ sub: user.id, role: user.role }) },
    };
  }

  async function register(input: RegisterInput): Promise<SessionResult> {
    const passwordHash = await hashPassword(input.password);
    try {
      return await transaction(async (r) => {
        if (await r.users.findByEmail(input.email)) throw ApiError.conflict('An account with this email already exists');

        let freelancerSlug: string | null = null;
        if (input.role === 'freelancer') {
          if (!(await r.categories.exists(input.categoryId!))) {
            throw ApiError.badRequest('Invalid request', { 'body.categoryId': ['Category does not exist'] });
          }
        }

        const user = await r.users.create({ email: input.email, passwordHash, role: input.role, fullName: input.fullName });

        if (input.role === 'freelancer') {
          const base = slugify(input.fullName, 'freelancer');
          const profile = await r.freelancers.createProfile({
            userId: user.id,
            slug: nextFreeSlug(base, await r.freelancers.slugsLike(base)),
            title: input.title!,
            categoryId: input.categoryId!,
            avatarUrl: defaultAvatar(user.id),
            location: DEFAULT_LOCATION,
            hourlyRate: DEFAULT_HOURLY_RATE,
          });
          freelancerSlug = profile.slug;
        }

        const { result, refreshToken } = await issueSession(r, user, freelancerSlug);
        return { result, refreshToken };
      });
    } catch (err) {
      // Two simultaneous sign-ups with the same email: the unique index decides.
      if ((err as { code?: string }).code === PG_UNIQUE_VIOLATION) {
        throw ApiError.conflict('An account with this email already exists');
      }
      throw err;
    }
  }

  async function login({ email, password }: LoginInput): Promise<SessionResult> {
    const user = await repos.users.findByEmail(email);
    if (!user) {
      await verifyAgainstDummy(password);
      throw ApiError.unauthenticated(INVALID_CREDENTIALS);
    }
    const valid = await verifyPassword(user.passwordHash, password);
    if (!valid || !user.isActive) throw ApiError.unauthenticated(INVALID_CREDENTIALS);

    const slug = user.role === 'freelancer' ? await repos.freelancers.findSlugByUserId(user.id) : null;
    const { result, refreshToken } = await issueSession(repos, user, slug);
    return { result, refreshToken };
  }

  async function refresh(rawToken: string): Promise<SessionResult> {
    try {
      return await transaction(async (r) => {
        const stored = await r.refreshTokens.findByHashForUpdate(hashRefreshToken(rawToken));
        if (!stored || stored.expiresAt.getTime() <= Date.now()) {
          throw ApiError.unauthenticated('Session expired');
        }
        const user = await r.users.findById(stored.userId);
        if (stored.revokedAt || !user?.isActive) {
          // A rotated token being replayed means it leaked: end every session in its family.
          await r.refreshTokens.revokeFamily(stored.familyId);
          throw new SessionRevokedError();
        }

        const slug = user.role === 'freelancer' ? await r.freelancers.findSlugByUserId(user.id) : null;
        const session = await issueSession(r, user, slug, stored.familyId);
        await r.refreshTokens.markRotated(stored.id, session.refreshTokenId);
        return { result: session.result, refreshToken: session.refreshToken };
      }, { commitOn: SessionRevokedError });
    } catch (err) {
      if (err instanceof SessionRevokedError) throw ApiError.unauthenticated('Session expired');
      throw err;
    }
  }

  async function logout(rawToken: string | undefined): Promise<void> {
    if (!rawToken) return;
    await transaction(async (r) => {
      const stored = await r.refreshTokens.findByHashForUpdate(hashRefreshToken(rawToken));
      if (stored) await r.refreshTokens.revokeFamily(stored.familyId);
    });
  }

  async function me(userId: string): Promise<AuthUserDTO> {
    const user = await repos.users.findById(userId);
    if (!user || !user.isActive) throw ApiError.unauthenticated();
    const slug = user.role === 'freelancer' ? await repos.freelancers.findSlugByUserId(user.id) : null;
    return toAuthUser(user, slug);
  }

  return { register, login, refresh, logout, me };
}

export type AuthService = ReturnType<typeof createAuthService>;
