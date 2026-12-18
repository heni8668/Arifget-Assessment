import type { Knex } from 'knex';

export function createSkillRepository(db: Knex) {
  return {
    /** Replaces a freelancer's skills, creating unknown skill names on the way. */
    async replaceForFreelancer(freelancerId: string, names: string[]): Promise<void> {
      await db('skills')
        .insert(names.map((name) => ({ name })))
        .onConflict('name')
        .ignore();
      const ids: number[] = await db('skills').whereIn('name', names).pluck('id');
      await db('freelancer_skills').where({ freelancer_id: freelancerId }).delete();
      await db('freelancer_skills').insert(ids.map((skillId) => ({ freelancer_id: freelancerId, skill_id: skillId })));
    },
  };
}

export type SkillRepository = ReturnType<typeof createSkillRepository>;
