import type { AppStore } from '../app/store';
import { api, refreshSession, setupAuthInterceptors } from '../services/apiClient';
import { authenticated, loggedOut } from '../store/slices/authSlice';

/** Connects the shared axios instance to the Redux auth state. Call once at start-up. */
export function installAuth(store: AppStore): () => void {
  return setupAuthInterceptors(api, {
    getAccessToken: () => store.getState().auth.accessToken,
    refresh: async () => {
      const result = await refreshSession();
      store.dispatch(authenticated(result));
      return result.accessToken;
    },
    onAuthFailure: () => store.dispatch(loggedOut()),
  });
}
