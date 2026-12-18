import { screen } from '@testing-library/react';
import { renderRoute } from '../test/renderWithProviders';

describe('router', () => {
  it('shows a friendly 404 with a way home for unknown routes', async () => {
    renderRoute('/definitely/not/here');
    expect(await screen.findByRole('heading', { name: /page not found/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to home/i })).toHaveAttribute('href', '/');
  });
});
