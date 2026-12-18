import request from 'supertest';
import { createApp } from '../../src/app';
import { DEMO, login } from '../helpers/auth';
import { closeTestDb, db, resetTestDb } from '../helpers/db';

/**
 * Every protected endpoint × every role. One table makes the access policy reviewable at a glance;
 * any drift between routes and ROLE_PERMISSIONS fails here.
 */
type Who = 'guest' | 'client' | 'freelancer' | 'admin';
type Method = 'get' | 'post' | 'put' | 'patch' | 'delete';
interface Ids {
  abebe: string;
  selamService: string;
  designCategory: number;
  devCategory: number;
  review: string;
  unreviewedSlug: string;
}
interface Row {
  method: Method;
  path: (ids: Ids) => string;
  body?: (who: Who) => object;
  expect: Record<Who, number>;
}

const forbiddenFor = (allowed: Exclude<Who, 'guest'>, okStatus: number): Record<Who, number> => ({
  guest: 401,
  client: allowed === 'client' ? okStatus : 403,
  freelancer: allowed === 'freelancer' ? okStatus : 403,
  admin: allowed === 'admin' ? okStatus : 403,
});

const service = { title: 'Matrix service', description: 'Created by the RBAC matrix test.', price: 1000, deliveryDays: 2 };

const rows: Row[] = [
  { method: 'get', path: () => '/auth/me', expect: { guest: 401, client: 200, freelancer: 200, admin: 200 } },
  // client
  { method: 'get', path: () => '/me/saved', expect: forbiddenFor('client', 200) },
  { method: 'put', path: (i) => `/me/saved/${i.abebe}`, expect: forbiddenFor('client', 204) },
  { method: 'delete', path: (i) => `/me/saved/${i.abebe}`, expect: forbiddenFor('client', 204) },
  {
    method: 'post',
    path: (i) => `/freelancers/${i.unreviewedSlug}/reviews`,
    body: () => ({ rating: 5, comment: 'Matrix review comment.' }),
    expect: forbiddenFor('client', 201),
  },
  // freelancer
  { method: 'get', path: () => '/me/profile', expect: forbiddenFor('freelancer', 200) },
  { method: 'patch', path: () => '/me/profile', body: () => ({ bio: 'Updated by matrix' }), expect: forbiddenFor('freelancer', 200) },
  { method: 'put', path: () => '/me/profile/skills', body: () => ({ skills: ['React'] }), expect: forbiddenFor('freelancer', 200) },
  { method: 'post', path: () => '/me/services', body: () => service, expect: forbiddenFor('freelancer', 201) },
  // ownership: the demo freelancer does not own Selamawit's service
  { method: 'patch', path: (i) => `/me/services/${i.selamService}`, body: () => ({ price: 2000 }), expect: forbiddenFor('freelancer', 404) },
  { method: 'delete', path: (i) => `/me/services/${i.selamService}`, expect: forbiddenFor('freelancer', 404) },
  // admin
  {
    method: 'post',
    path: () => '/admin/categories',
    body: (who) => ({ name: `Matrix ${who}`, description: 'Matrix category', icon: 'box' }),
    expect: forbiddenFor('admin', 201),
  },
  { method: 'patch', path: (i) => `/admin/categories/${i.designCategory}`, body: () => ({ description: 'Design work' }), expect: forbiddenFor('admin', 200) },
  { method: 'delete', path: (i) => `/admin/categories/${i.devCategory}`, expect: forbiddenFor('admin', 409) },
  { method: 'get', path: () => '/admin/freelancers', expect: forbiddenFor('admin', 200) },
  { method: 'patch', path: (i) => `/admin/freelancers/${i.abebe}`, body: () => ({ isHidden: false }), expect: forbiddenFor('admin', 200) },
  { method: 'delete', path: (i) => `/admin/reviews/${i.review}`, expect: forbiddenFor('admin', 204) },
];

const app = createApp();
const tokens: Partial<Record<Who, string>> = {};
let ids: Ids;

beforeAll(async () => {
  await resetTestDb();
  tokens.client = (await login(app, DEMO.client)).token;
  tokens.freelancer = (await login(app, DEMO.freelancer)).token;
  tokens.admin = (await login(app, DEMO.admin)).token;
  const abebe = await db('freelancers').where({ slug: 'abebe-kebede' }).first();
  const selam = await db('freelancers').where({ slug: 'selamawit-girma' }).first();
  ids = {
    abebe: abebe.id,
    selamService: (await db('services').where({ freelancer_id: selam.id }).first()).id,
    designCategory: (await db('categories').where({ slug: 'design' }).first()).id,
    devCategory: (await db('categories').where({ slug: 'development' }).first()).id,
    review: (await db('reviews').where({ freelancer_id: abebe.id }).first()).id,
    unreviewedSlug: (
      await db('freelancers as f')
        .whereNotExists(
          db('reviews as r')
            .join('users as u', 'u.id', 'r.client_id')
            .whereRaw('r.freelancer_id = f.id')
            .where('u.email', DEMO.client),
        )
        .first('f.slug')
    ).slug,
  };
});
afterAll(closeTestDb);

const cases = rows.flatMap((row) =>
  (['guest', 'client', 'freelancer', 'admin'] as const).map((who) => [row, who] as const),
);

describe('RBAC matrix', () => {
  it.each(cases.map(([row, who]) => [`${row.method.toUpperCase()} ${row.path.toString().match(/[`'](.+)[`']/)?.[1]}`, who, row] as const))(
    '%s as %s',
    async (_label, who, row) => {
      let req = request(app)[row.method](`/api/v1${row.path(ids)}`);
      if (who !== 'guest') req = req.set('Authorization', `Bearer ${tokens[who]}`);
      const res = row.body ? await req.send(row.body(who)) : await req;
      expect({ status: res.status, code: res.body?.error?.code }).toMatchObject({ status: row.expect[who] });
    },
  );
});
