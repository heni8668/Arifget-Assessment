import { closeTestDb, db, resetTestDb } from '../helpers/db';

beforeAll(async () => {
  await resetTestDb({ seed: false });
});

afterAll(closeTestDb);

async function insertFixture() {
  const [user] = await db('users')
    .insert({ email: 'Tigist@Example.com', password_hash: 'x', role: 'freelancer', full_name: 'Tigist Alemu' })
    .returning('*');
  const [client] = await db('users')
    .insert({ email: 'client@example.com', password_hash: 'x', role: 'client', full_name: 'Client One' })
    .returning('*');
  const [category] = await db('categories')
    .insert({ name: 'Development', slug: 'development', description: 'Code', icon: 'code' })
    .returning('*');
  const [freelancer] = await db('freelancers')
    .insert({
      user_id: user.id,
      slug: 'tigist-alemu',
      title: 'Frontend Developer',
      bio: 'I build accessible interfaces',
      avatar_url: 'https://example.com/a.jpg',
      location: 'Addis Ababa, Ethiopia',
      hourly_rate: 900,
      category_id: category.id,
    })
    .returning('*');
  const [skill] = await db('skills').insert({ name: 'React' }).returning('*');
  await db('freelancer_skills').insert({ freelancer_id: freelancer.id, skill_id: skill.id });
  return { user, client, freelancer };
}

async function matches(freelancerId: string, query: string): Promise<boolean> {
  const row = await db('freelancers')
    .where({ id: freelancerId })
    .whereRaw("search_vector @@ to_tsquery('simple', ?)", [query])
    .first();
  return Boolean(row);
}

describe('database schema', () => {
  let fixture: Awaited<ReturnType<typeof insertFixture>>;

  beforeAll(async () => {
    fixture = await insertFixture();
  });

  it('indexes skills, title and name into the search vector with prefix matching', async () => {
    expect(await matches(fixture.freelancer.id, 'reac:*')).toBe(true);
    expect(await matches(fixture.freelancer.id, 'frontend:*')).toBe(true);
    expect(await matches(fixture.freelancer.id, 'tigist:*')).toBe(true);
  });

  it('rebuilds the vector when the owner renames themselves', async () => {
    await db('users').where({ id: fixture.user.id }).update({ full_name: 'Selam Bekele' });
    expect(await matches(fixture.freelancer.id, 'selam:*')).toBe(true);
    expect(await matches(fixture.freelancer.id, 'tigist:*')).toBe(false);
  });

  it('treats emails case-insensitively', async () => {
    await expect(
      db('users').insert({ email: 'tigist@example.com', password_hash: 'x', role: 'client', full_name: 'Dup' }),
    ).rejects.toThrow(/unique/i);
  });

  it('allows only one review per client per freelancer', async () => {
    const review = { freelancer_id: fixture.freelancer.id, client_id: fixture.client.id, rating: 5, comment: 'Great work overall' };
    await db('reviews').insert(review);
    await expect(db('reviews').insert(review)).rejects.toThrow(/unique/i);
  });

  it('rejects ratings outside 1..5', async () => {
    await expect(
      db('reviews').insert({ freelancer_id: fixture.freelancer.id, client_id: fixture.user.id, rating: 6, comment: 'Too good to be true' }),
    ).rejects.toThrow(/check/i);
  });
});
