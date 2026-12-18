import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { authService } from '../services/auth.service';
import { apiError, makeUser } from '../test/fixtures';
import { renderRoute } from '../test/renderWithProviders';
import { DEMO_PASSWORD } from '../utils/constants';

describe('LoginPage', () => {
  it('lists the three demo accounts and fills the form on click', async () => {
    renderRoute('/login');
    expect(await screen.findByRole('button', { name: /use client demo/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /use freelancer demo/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /use admin demo/i })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /use client demo/i }));
    expect(screen.getByLabelText('Email')).toHaveValue('client@demo.example.com');
    expect(screen.getByLabelText('Password')).toHaveValue(DEMO_PASSWORD);
  });

  it('logs in and returns to the page in ?next', async () => {
    vi.spyOn(authService, 'login').mockResolvedValue({ user: makeUser('client'), accessToken: 't' });
    const { router, store } = renderRoute('/login?next=%2Ffreelancers');
    await userEvent.type(await screen.findByLabelText('Email'), 'client@demo.example.com');
    await userEvent.type(screen.getByLabelText('Password'), DEMO_PASSWORD);
    await userEvent.click(screen.getByRole('button', { name: /^log in$/i }));
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/freelancers'));
    expect(store.getState().auth.status).toBe('authenticated');
  });

  it('ignores an off-site ?next to prevent open redirects', async () => {
    vi.spyOn(authService, 'login').mockResolvedValue({ user: makeUser('client'), accessToken: 't' });
    const { router } = renderRoute('/login?next=%2F%2Fevil.test');
    await userEvent.type(await screen.findByLabelText('Email'), 'client@demo.example.com');
    await userEvent.type(screen.getByLabelText('Password'), DEMO_PASSWORD);
    await userEvent.click(screen.getByRole('button', { name: /^log in$/i }));
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/'));
  });

  it('shows the server message for bad credentials', async () => {
    vi.spyOn(authService, 'login').mockRejectedValue(apiError(401, 'UNAUTHENTICATED', 'Invalid email or password'));
    renderRoute('/login');
    await userEvent.type(await screen.findByLabelText('Email'), 'client@demo.example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'wrong-pass1');
    await userEvent.click(screen.getByRole('button', { name: /^log in$/i }));
    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument();
  });
});
