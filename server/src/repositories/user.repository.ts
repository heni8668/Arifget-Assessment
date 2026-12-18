import type { Knex } from 'knex';
import type { Role } from '../types/auth';

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  role: Role;
  fullName: string;
  isActive: boolean;
}

const columns = [
  'id',
  'email',
  'password_hash as passwordHash',
  'role',
  'full_name as fullName',
  'is_active as isActive',
];

export function createUserRepository(db: Knex) {
  return {
    async findByEmail(email: string): Promise<UserRecord | undefined> {
      return db('users').where({ email }).first(columns);
    },

    async findById(id: string): Promise<UserRecord | undefined> {
      return db('users').where({ id }).first(columns);
    },

    async create(input: { email: string; passwordHash: string; role: Role; fullName: string }): Promise<UserRecord> {
      const [row] = await db('users')
        .insert({ email: input.email, password_hash: input.passwordHash, role: input.role, full_name: input.fullName })
        .returning(columns);
      return row;
    },
  };
}

export type UserRepository = ReturnType<typeof createUserRepository>;
