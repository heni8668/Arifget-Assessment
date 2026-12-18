import type { AuthResult } from '../../types/api';
import { authenticated, authReducer, loggedOut, sessionRestoring, tokenRefreshed } from './authSlice';

const result: AuthResult = {
  accessToken: 'tok',
  user: {
    id: 'u1',
    email: 'client@demo.example.com',
    fullName: 'Hana Desta',
    role: 'client',
    permissions: ['saved:read', 'saved:write', 'review:create'],
    freelancerSlug: null,
  },
};

describe('authSlice', () => {
  it('starts idle with no user', () => {
    expect(authReducer(undefined, { type: '@@init' })).toEqual({ user: null, accessToken: null, status: 'idle' });
  });

  it('moves through restoring -> authenticated -> refreshed -> guest', () => {
    let state = authReducer(undefined, sessionRestoring());
    expect(state.status).toBe('restoring');
    state = authReducer(state, authenticated(result));
    expect(state).toEqual({ user: result.user, accessToken: 'tok', status: 'authenticated' });
    state = authReducer(state, tokenRefreshed('tok-2'));
    expect(state.accessToken).toBe('tok-2');
    state = authReducer(state, loggedOut());
    expect(state).toEqual({ user: null, accessToken: null, status: 'guest' });
  });
});
