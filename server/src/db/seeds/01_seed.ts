import type { Knex } from 'knex';
import { hashPassword } from '../../auth/password';
import { categories } from './data/categories';
import { admin, clients, DEMO_PASSWORD } from './data/clients';
import { freelancers } from './data/freelancers';
import { reviewPool } from './data/reviews';

/**
 * Demo seed. Safe to run on every deploy:
 * - rows are inserted only when missing (matched by email, slug or name);
 * - nothing that already exists is overwritten, so edits made in the live demo survive;
 * - a freelancer's skills, services and reviews are created only together with the freelancer.
 */
export async function seed(knex: Knex): Promise<void> {
  const passwordHash = await hashPassword(DEMO_PASSWORD);

  await knex.transaction(async (trx) => {
    await trx('categories').insert(categories).onConflict('slug').ignore();
    const categoryIds = new Map<string, number>(
      (await trx('categories').select('id', 'slug')).map((c) => [c.slug, c.id]),
    );

    const userRows = [
      { email: admin.email, full_name: admin.fullName, role: 'admin' },
      ...clients.map((c) => ({ email: c.email, full_name: c.fullName, role: 'client' })),
      ...freelancers.map((f) => ({ email: f.email, full_name: f.fullName, role: 'freelancer' })),
    ].map((u) => ({ ...u, password_hash: passwordHash }));
    await trx('users').insert(userRows).onConflict('email').ignore();

    const userIds = new Map<string, string>(
      (await trx('users').select('id', 'email')).map((u) => [String(u.email).toLowerCase(), u.id]),
    );
    const clientIds = clients.map((c) => userIds.get(c.email)!);

    const allSkills = [...new Set(freelancers.flatMap((f) => f.skills))].map((name) => ({ name }));
    await trx('skills').insert(allSkills).onConflict('name').ignore();
    const skillIds = new Map<string, number>(
      (await trx('skills').select('id', 'name')).map((s) => [String(s.name).toLowerCase(), s.id]),
    );

    let reviewCursor = 0;
    for (const f of freelancers) {
      const [created] = await trx('freelancers')
        .insert({
          user_id: userIds.get(f.email),
          slug: f.slug,
          title: f.title,
          bio: f.bio,
          avatar_url: f.avatarUrl,
          location: f.location,
          hourly_rate: f.hourlyRate,
          is_available: f.isAvailable,
          languages: f.languages,
          category_id: categoryIds.get(f.categorySlug),
        })
        .onConflict('slug')
        .ignore()
        .returning('id');
      if (!created) continue; // already seeded earlier: leave it untouched

      await trx('freelancer_skills').insert(
        f.skills.map((name) => ({ freelancer_id: created.id, skill_id: skillIds.get(name.toLowerCase()) })),
      );
      await trx('services').insert(
        f.services.map((s) => ({
          freelancer_id: created.id,
          title: s.title,
          description: s.description,
          price: s.price,
          delivery_days: s.deliveryDays,
        })),
      );

      const reviews = Array.from({ length: f.reviewCount }, (_, i) => {
        const text = reviewPool[(reviewCursor + i) % reviewPool.length]!;
        return {
          freelancer_id: created.id,
          client_id: clientIds[(reviewCursor + i) % clientIds.length],
          rating: text.rating,
          comment: text.comment,
          // Spread review dates over the past months so they look natural.
          created_at: trx.raw(`now() - interval '${(reviewCursor + i) * 9 + 3} days'`),
        };
      });
      reviewCursor += f.reviewCount;
      await trx('reviews').insert(reviews);
    }
  });
}
