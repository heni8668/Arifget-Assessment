import { screen } from '@testing-library/react';
import { savedService } from '../services/saved.service';
import { freelancersFixture, signedInAs } from '../test/fixtures';
import { renderRoute } from '../test/renderWithProviders';

describe('SavedPage', () => {
  it('lists saved freelancers', async () => {
    vi.spyOn(savedService, 'list').mockResolvedValue(freelancersFixture.slice(0, 2));
    renderRoute('/saved', { preloadedState: signedInAs('client') });
    expect(await screen.findAllByRole('article')).toHaveLength(2);
  });

  it('shows an empty state that leads to search', async () => {
    vi.spyOn(savedService, 'list').mockResolvedValue([]);
    renderRoute('/saved', { preloadedState: signedInAs('client') });
    expect(await screen.findByText(/no saved freelancers yet/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /browse freelancers/i })).toHaveAttribute('href', '/freelancers');
  });

  it('is only for clients', async () => {
    renderRoute('/saved', { preloadedState: signedInAs('admin') });
    expect(await screen.findByRole('heading', { name: /you do not have access/i })).toBeInTheDocument();
  });
});
