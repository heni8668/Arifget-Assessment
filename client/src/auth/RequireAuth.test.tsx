import { screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { makeStore } from '../app/store';
import { guestState, signedInAs } from '../test/fixtures';
import { RequireAuth } from './RequireAuth';

function renderGuarded(state: Parameters<typeof makeStore>[0]) {
  const router = createMemoryRouter(
    [
      { path: '/saved', element: <RequireAuth permission="saved:read"><p>Saved list</p></RequireAuth> },
      { path: '/login', element: <p>Login page</p> },
      { path: '/403', element: <p>Forbidden page</p> },
    ],
    { initialEntries: ['/saved'] },
  );
  render(
    <Provider store={makeStore(state)}>
      <RouterProvider router={router} />
    </Provider>,
  );
  return router;
}

describe('RequireAuth', () => {
  it('sends guests to login with a return path', () => {
    const router = renderGuarded(guestState);
    expect(screen.getByText('Login page')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?next=%2Fsaved');
  });

  it('sends users without the permission to 403', () => {
    renderGuarded(signedInAs('freelancer'));
    expect(screen.getByText('Forbidden page')).toBeInTheDocument();
  });

  it('renders the page for permitted users', () => {
    renderGuarded(signedInAs('client'));
    expect(screen.getByText('Saved list')).toBeInTheDocument();
  });

  it('waits while the session is being restored', () => {
    renderGuarded({ auth: { user: null, accessToken: null, status: 'restoring' } });
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByText('Login page')).not.toBeInTheDocument();
  });
});
