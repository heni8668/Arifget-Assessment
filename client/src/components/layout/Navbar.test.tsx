import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../test/renderWithProviders';
import { Navbar } from './Navbar';

describe('Navbar', () => {
  it('shows the demo wordmark linking home', () => {
    renderWithProviders(<Navbar />);
    expect(screen.getByRole('link', { name: 'Arifget · Demo' })).toHaveAttribute('href', '/');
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
