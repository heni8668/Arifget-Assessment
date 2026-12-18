import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { setupAuthInterceptors, toApiError } from './apiClient';

function setup(refreshImpl: () => Promise<string>) {
  const instance = axios.create({ baseURL: '/api/v1' });
  const mock = new MockAdapter(instance);
  let token = 'old-token';
  const refresh = vi.fn(refreshImpl);
  const onAuthFailure = vi.fn();
  setupAuthInterceptors(instance, {
    getAccessToken: () => token,
    refresh: async () => {
      token = await refresh();
      return token;
    },
    onAuthFailure,
  });
  return { instance, mock, refresh, onAuthFailure };
}

describe('auth interceptors', () => {
  it('attaches the bearer token', async () => {
    const { instance, mock } = setup(async () => 'new');
    mock.onGet('/ping').reply((config) => [200, { auth: config.headers?.Authorization }]);
    const res = await instance.get('/ping');
    expect(res.data.auth).toBe('Bearer old-token');
  });

  it('refreshes once for concurrent 401s and retries each request with the new token', async () => {
    const { instance, mock, refresh } = setup(async () => 'new-token');
    mock.onGet(/\/data\/\d/).reply((config) =>
      config.headers?.Authorization === 'Bearer new-token' ? [200, { ok: config.url }] : [401, {}],
    );

    const results = await Promise.all([instance.get('/data/1'), instance.get('/data/2'), instance.get('/data/3')]);

    expect(refresh).toHaveBeenCalledTimes(1);
    expect(results.map((r) => r.data.ok)).toEqual(['/data/1', '/data/2', '/data/3']);
  });

  it('gives up and reports auth failure when refresh fails', async () => {
    const { instance, mock, onAuthFailure } = setup(async () => {
      throw new Error('refresh failed');
    });
    mock.onGet('/secret').reply(401, { error: { code: 'UNAUTHENTICATED', message: 'nope' } });
    await expect(instance.get('/secret')).rejects.toBeDefined();
    expect(onAuthFailure).toHaveBeenCalledTimes(1);
  });

  it('does not try to refresh failed auth calls themselves', async () => {
    const { instance, mock, refresh } = setup(async () => 'new');
    mock.onPost('/auth/login').reply(401, { error: { code: 'UNAUTHENTICATED', message: 'Invalid email or password' } });
    await expect(instance.post('/auth/login', {})).rejects.toBeDefined();
    expect(refresh).not.toHaveBeenCalled();
  });
});

describe('toApiError', () => {
  it('normalises the API error envelope', async () => {
    const instance = axios.create();
    new MockAdapter(instance).onGet('/x').reply(409, { error: { code: 'CONFLICT', message: 'Taken', details: { a: ['b'] } } });
    const err = await instance.get('/x').catch((e) => e);
    expect(toApiError(err)).toEqual({ status: 409, code: 'CONFLICT', message: 'Taken', details: { a: ['b'] } });
  });

  it('handles network errors', () => {
    expect(toApiError(new Error('boom'))).toMatchObject({ status: 0, code: 'NETWORK_ERROR' });
  });
});
