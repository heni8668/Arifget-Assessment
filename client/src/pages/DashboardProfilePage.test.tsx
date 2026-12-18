import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { categoryService } from '../services/category.service';
import { profileService } from '../services/profile.service';
import { categoriesFixture, makeProfile, signedInAs } from '../test/fixtures';
import { renderRoute } from '../test/renderWithProviders';

beforeEach(() => {
  vi.spyOn(categoryService, 'list').mockResolvedValue(categoriesFixture);
});

describe('DashboardProfilePage', () => {
  it('loads the profile and saves only changed fields', async () => {
    vi.spyOn(profileService, 'get').mockResolvedValue(makeProfile());
    const update = vi.spyOn(profileService, 'update').mockResolvedValue(makeProfile({ title: 'Senior Developer' }));
    const { store } = renderRoute('/dashboard/profile', { preloadedState: signedInAs('freelancer') });

    const title = await screen.findByLabelText('Professional title');
    expect(title).toHaveValue('Full-Stack Developer');
    await userEvent.clear(title);
    await userEvent.type(title, 'Senior Developer');
    await userEvent.click(screen.getByRole('button', { name: /save profile/i }));

    await vi.waitFor(() => expect(update).toHaveBeenCalledWith({ title: 'Senior Developer' }));
    await vi.waitFor(() => expect(store.getState().ui.toasts[0]).toMatchObject({ kind: 'success', message: 'Profile updated' }));
  });

  it('links to the public profile', async () => {
    vi.spyOn(profileService, 'get').mockResolvedValue(makeProfile());
    renderRoute('/dashboard/profile', { preloadedState: signedInAs('freelancer') });
    expect(await screen.findByRole('link', { name: /view public profile/i })).toHaveAttribute('href', '/freelancers/abebe-kebede');
  });

  it('warns when an admin has hidden the profile', async () => {
    vi.spyOn(profileService, 'get').mockResolvedValue(makeProfile({ isHidden: true }));
    renderRoute('/dashboard/profile', { preloadedState: signedInAs('freelancer') });
    expect(await screen.findByText(/hidden by an admin/i)).toBeInTheDocument();
  });

  it('is only for freelancers', async () => {
    renderRoute('/dashboard/profile', { preloadedState: signedInAs('client') });
    expect(await screen.findByRole('heading', { name: /you do not have access/i })).toBeInTheDocument();
  });
});
