import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { categoryService } from '../../services/category.service';
import { freelancerService } from '../../services/freelancer.service';
import { savedService } from '../../services/saved.service';
import { categoriesFixture, freelancersFixture, guestState, makeFreelancer, page, signedInAs } from '../../test/fixtures';
import { renderRoute, renderWithProviders } from '../../test/renderWithProviders';
import { SaveButton } from './SaveButton';

const freelancer = makeFreelancer();

describe('SaveButton', () => {
  it('flips immediately on click (optimistic) and calls the API', async () => {
    vi.spyOn(savedService, 'list').mockResolvedValue([]);
    let resolveSave!: () => void;
    const save = vi.spyOn(savedService, 'save').mockReturnValue(new Promise<void>((r) => (resolveSave = r)));
    renderWithProviders(<SaveButton freelancer={freelancer} />, { preloadedState: signedInAs('client') });

    const button = await screen.findByRole('button', { name: /save abebe kebede/i });
    await waitFor(() => expect(button).toHaveAttribute('aria-pressed', 'false'));
    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true'); // before the server answered
    expect(save).toHaveBeenCalledWith(freelancer.id);
    resolveSave();
  });

  it('rolls back and explains when saving fails', async () => {
    vi.spyOn(savedService, 'list').mockResolvedValue([]);
    vi.spyOn(savedService, 'save').mockRejectedValue(new Error('down'));
    const { store } = renderWithProviders(<SaveButton freelancer={freelancer} />, { preloadedState: signedInAs('client') });
    const button = await screen.findByRole('button', { name: /save abebe kebede/i });
    await userEvent.click(button);
    await waitFor(() => expect(button).toHaveAttribute('aria-pressed', 'false'));
    expect(store.getState().ui.toasts[0]).toMatchObject({ kind: 'error' });
  });

  it('unsaves a saved freelancer', async () => {
    vi.spyOn(savedService, 'list').mockResolvedValue([freelancer]);
    const unsave = vi.spyOn(savedService, 'unsave').mockResolvedValue();
    renderWithProviders(<SaveButton freelancer={freelancer} />, { preloadedState: signedInAs('client') });
    const button = await screen.findByRole('button', { name: /save abebe kebede/i });
    await waitFor(() => expect(button).toHaveAttribute('aria-pressed', 'true'));
    await userEvent.click(button);
    expect(unsave).toHaveBeenCalledWith(freelancer.id);
  });
});

describe('save buttons on the search page', () => {
  beforeEach(() => {
    vi.spyOn(categoryService, 'list').mockResolvedValue(categoriesFixture);
    vi.spyOn(freelancerService, 'list').mockResolvedValue(page(freelancersFixture));
    vi.spyOn(savedService, 'list').mockResolvedValue([]);
  });

  it('are hidden from guests', async () => {
    renderRoute('/freelancers', { preloadedState: guestState });
    await screen.findAllByRole('article');
    expect(screen.queryByRole('button', { name: /^save /i })).not.toBeInTheDocument();
  });

  it('are shown to clients', async () => {
    renderRoute('/freelancers', { preloadedState: signedInAs('client') });
    expect(await screen.findAllByRole('button', { name: /^save /i })).toHaveLength(6);
  });
});
