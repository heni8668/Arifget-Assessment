import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../test/renderWithProviders';
import { Navbar } from './Navbar';

describe('Navbar', () => {
  it('shows the demo wordmark linking home', () => {
    renderWithProviders(<Navbar />);
    expect(screen.getByRole('link', { name: 'Arifget · Demo' })).toHaveAttribute('href', '/');
  });

  it('offers talent, how it works and freelancer sign-up, but no categories link', () => {
    renderWithProviders(<Navbar />);
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Find talent' })).toHaveAttribute('href', '/freelancers');
    expect(within(nav).getByRole('link', { name: 'How it works' })).toHaveAttribute('href', '/#how-it-works');
    expect(within(nav).getByRole('link', { name: 'For freelancers' })).toHaveAttribute('href', '/register?role=freelancer');
    expect(within(nav).queryByRole('link', { name: /categories/i })).not.toBeInTheDocument();
  });

  it('never marks a section link as the current page', () => {
    renderWithProviders(<Navbar />, { route: '/' });
    expect(screen.getByRole('link', { name: 'How it works' })).not.toHaveAttribute('aria-current');
  });

  it('toggles the mobile menu', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Navbar />);
    const toggle = screen.getByRole('button', { name: /menu/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('navigation', { name: /mobile/i })).toBeInTheDocument();
  });
});
