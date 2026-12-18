import { runSeeds } from '../../src/db/migrator';
import { closeTestDb, db, resetTestDb } from '../helpers/db';

beforeAll(async () => {
  await resetTestDb(); // migrate + seed once
  await runSeeds(db); // and a second time, to prove idempotency
});

afterAll(closeTestDb);

const count = async (table: string) => Number((await db(table).count('* as n').first())?.n);

describe('demo seed', () => {
  it('is idempotent: running twice does not duplicate rows', async () => {
    expect(await count('freelancers')).toBe(12);
    expect(await count('categories')).toBe(8);
    expect(await count('users')).toBe(19);
  });

  it.each([
    ['admin@demo.example.com', 'admin'],
    ['client@demo.example.com', 'client'],
    ['freelancer@demo.example.com', 'freelancer'],
  ])('creates the demo account %s with role %s', async (email, role) => {
    const user = await db('users').where({ email }).first();
    expect(user?.role).toBe(role);
  });

  it('gives the demo freelancer the abebe-kebede profile', async () => {
    const row = await db('freelancers as f')
      .join('users as u', 'u.id', 'f.user_id')
      .where('u.email', 'freelancer@demo.example.com')
      .select('f.slug')
      .first();
    expect(row?.slug).toBe('abebe-kebede');
  });

  it('gives every freelancer at least 2 reviews, 1 skill and 2 services', async () => {
    const rows = await db('freelancers as f')
      .select('f.slug')
      .select(db.raw('(select count(*) from reviews r where r.freelancer_id = f.id)::int as reviews'))
      .select(db.raw('(select count(*) from freelancer_skills s where s.freelancer_id = f.id)::int as skills'))
      .select(db.raw('(select count(*) from services s where s.freelancer_id = f.id)::int as services'));
    expect(rows).toHaveLength(12);
    for (const row of rows) {
      expect(row.reviews).toBeGreaterThanOrEqual(2);
      expect(row.skills).toBeGreaterThanOrEqual(1);
      expect(row.services).toBeGreaterThanOrEqual(2);
    }
  });

  it('does not overwrite data edited after the first seed', async () => {
    await db('freelancers').where({ slug: 'abebe-kebede' }).update({ title: 'Edited Title' });
    await runSeeds(db);
    const row = await db('freelancers').where({ slug: 'abebe-kebede' }).first();
    expect(row.title).toBe('Edited Title');
  });
});
