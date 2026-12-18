import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { makeStore } from '../app/store';
import { authService } from '../services/auth.service';
import { useSessionRestore } from './useSessionRestore';

const result = {
  accessToken: 'tok',
  user: { id: 'u1', email: 'a@b.co', fullName: 'A', role: 'client' as const, permissions: [], freelancerSlug: null },
};

function renderWithStore() {
  const store = makeStore();
  const wrapper = ({ children }: { children: ReactNode }) => <Provider store={store}>{children}</Provider>;
  renderHook(() => useSessionRestore(), { wrapper });
  return store;
}

describe('useSessionRestore', () => {
  it('restores the session from the refresh cookie', async () => {
    const refresh = vi.spyOn(authService, 'refresh').mockResolvedValue(result);
    const store = renderWithStore();
    await waitFor(() => expect(store.getState().auth.status).toBe('authenticated'));
    expect(store.getState().auth.accessToken).toBe('tok');
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('becomes a guest when there is no session', async () => {
    vi.spyOn(authService, 'refresh').mockRejectedValue(new Error('401'));
    const store = renderWithStore();
    await waitFor(() => expect(store.getState().auth.status).toBe('guest'));
  });
});
