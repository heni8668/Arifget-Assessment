import type { Knex } from 'knex';
import type { ServiceDTO } from '../types/dto';
import type { CreateServiceInput, UpdateServiceInput } from '../validators/profile.validators';

const columns = ['id', 'title', 'description', 'price', 'delivery_days as deliveryDays'];

const toDTO = (row: Record<string, unknown>): ServiceDTO => ({
  id: row.id as string,
  title: row.title as string,
  description: row.description as string,
  price: Number(row.price),
  deliveryDays: Number(row.deliveryDays),
});

const toColumns = (input: UpdateServiceInput) => ({
  title: input.title,
  description: input.description,
  price: input.price,
  delivery_days: input.deliveryDays,
});

/** Every write is scoped by freelancer id, so one freelancer can never touch another's services. */
export function createServiceRepository(db: Knex) {
  return {
    async countForFreelancer(freelancerId: string): Promise<number> {
      const row = await db('services').where({ freelancer_id: freelancerId }).count<{ n: string }>('id as n').first();
      return Number(row?.n ?? 0);
    },

    async create(freelancerId: string, input: CreateServiceInput): Promise<ServiceDTO> {
      const [row] = await db('services')
        .insert({ freelancer_id: freelancerId, ...toColumns(input) })
        .returning(columns);
      return toDTO(row);
    },

    async updateOwned(freelancerId: string, id: string, input: UpdateServiceInput): Promise<ServiceDTO | null> {
      const [row] = await db('services')
        .where({ id, freelancer_id: freelancerId })
        .update(toColumns(input))
        .returning(columns);
      return row ? toDTO(row) : null;
    },

    async deleteOwned(freelancerId: string, id: string): Promise<boolean> {
      return (await db('services').where({ id, freelancer_id: freelancerId }).delete()) > 0;
    },
  };
}

export type ServiceRepository = ReturnType<typeof createServiceRepository>;
