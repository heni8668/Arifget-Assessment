import type { Knex } from 'knex';

export interface RefreshTokenRecord {
  id: string;
  userId: string;
  familyId: string;
  expiresAt: Date;
  revokedAt: Date | null;
}

export function createRefreshTokenRepository(db: Knex) {
  return {
    async create(input: { userId: string; familyId: string; tokenHash: string; expiresAt: Date }): Promise<string> {
      const [row] = await db('refresh_tokens')
        .insert({
          user_id: input.userId,
          family_id: input.familyId,
          token_hash: input.tokenHash,
          expires_at: input.expiresAt,
        })
        .returning('id');
      return row.id;
    },

    /** Locks the row so two concurrent refreshes of the same token cannot both succeed. */
    async findByHashForUpdate(tokenHash: string): Promise<RefreshTokenRecord | undefined> {
      return db('refresh_tokens')
        .where({ token_hash: tokenHash })
        .forUpdate()
        .first('id', 'user_id as userId', 'family_id as familyId', 'expires_at as expiresAt', 'revoked_at as revokedAt');
    },

    async markRotated(id: string, replacedBy: string): Promise<void> {
      await db('refresh_tokens').where({ id }).update({ revoked_at: db.fn.now(), replaced_by: replacedBy });
    },

    async revokeFamily(familyId: string): Promise<void> {
      await db('refresh_tokens').where({ family_id: familyId }).whereNull('revoked_at').update({ revoked_at: db.fn.now() });
    },
  };
}

export type RefreshTokenRepository = ReturnType<typeof createRefreshTokenRepository>;
