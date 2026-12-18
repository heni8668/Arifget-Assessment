import type { Category } from '../types/api';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { adminService } from '../services/admin.service';
import { categoryService } from '../services/category.service';
import { freelancerService } from '../services/freelancer.service';
import { apiError, categoriesFixture, makeFreelancer, makeProfile, page, signedInAs } from '../test/fixtures';
import { renderRoute } from '../test/renderWithProviders';

const music: Category = { id: 99, name: 'Music & Audio', slug: 'music-audio', description: 'Mixing', icon: 'music', freelancerCount: 0, reviewCount: 0, avgRating: null, startingRate: null, topSkills: [] };

describe('AdminPage — categories', () => {
  it('lists categories with freelancer counts', async () => {
    vi.spyOn(categoryService, 'list').mockResolvedValue(categoriesFixture);
    renderRoute('/admin', { preloadedState: signedInAs('admin') });
    const row = await screen.findByRole('row', { name: /development & it/i });
    expect(within(row).getByText('3')).toBeInTheDocument();
  });

  it('creates a category in a modal', async () => {
    vi.spyOn(categoryService, 'list').mockResolvedValueOnce(categoriesFixture).mockResolvedValue([...categoriesFixture, music]);
    const create = vi.spyOn(adminService, 'createCategory').mockResolvedValue(music);
    renderRoute('/admin', { preloadedState: signedInAs('admin') });
    await userEvent.click(await screen.findByRole('button', { name: /new category/i }));
    const dialog = screen.getByRole('dialog', { name: 'New category' });
    await userEvent.type(within(dialog).getByLabelText('Name'), 'Music & Audio');
    await userEvent.type(within(dialog).getByLabelText('Description'), 'Mixing');
    await userEvent.click(within(dialog).getByRole('radio', { name: 'Music' }));
    await userEvent.click(within(dialog).getByRole('button', { name: /create category/i }));
    expect(create).toHaveBeenCalledWith({ name: 'Music & Audio', description: 'Mixing', icon: 'music' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(await screen.findByRole('row', { name: /music & audio/i })).toBeInTheDocument();
  });

  it('edits a category in a modal that starts filled in', async () => {
    vi.spyOn(categoryService, 'list').mockResolvedValue(categoriesFixture);
    const update = vi.spyOn(adminService, 'updateCategory').mockResolvedValue({ ...categoriesFixture[3]!, name: 'Software & IT' });
    renderRoute('/admin', { preloadedState: signedInAs('admin') });
    const row = await screen.findByRole('row', { name: /development & it/i });
    await userEvent.click(within(row).getByRole('button', { name: 'Edit Development & IT' }));
    const dialog = screen.getByRole('dialog', { name: 'Edit category' });
    expect(within(dialog).getByLabelText('Name')).toHaveValue('Development & IT');
    expect(within(dialog).getByLabelText('Name')).toHaveFocus();
    expect(within(dialog).getByRole('radio', { name: 'Code' })).toBeChecked();
    await userEvent.clear(within(dialog).getByLabelText('Name'));
    await userEvent.type(within(dialog).getByLabelText('Name'), 'Software & IT');
    await userEvent.click(within(dialog).getByRole('button', { name: /save changes/i }));
    expect(update).toHaveBeenCalledWith(4, { name: 'Software & IT', description: 'Code', icon: 'code' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('closes the category modal with Escape without saving', async () => {
    vi.spyOn(categoryService, 'list').mockResolvedValue(categoriesFixture);
    const update = vi.spyOn(adminService, 'updateCategory');
    renderRoute('/admin', { preloadedState: signedInAs('admin') });
    const row = await screen.findByRole('row', { name: /writing/i });
    await userEvent.click(within(row).getByRole('button', { name: 'Edit Writing' }));
    expect(screen.getByRole('dialog', { name: 'Edit category' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(update).not.toHaveBeenCalled();
  });

  it('shows the server reason when a category cannot be deleted', async () => {
    vi.spyOn(categoryService, 'list').mockResolvedValue(categoriesFixture);
    vi.spyOn(adminService, 'deleteCategory').mockRejectedValue(
      apiError(409, 'CONFLICT', 'Category has freelancers; move them to another category first'),
    );
    const { store } = renderRoute('/admin', { preloadedState: signedInAs('admin') });
    const row = await screen.findByRole('row', { name: /development & it/i });
    await userEvent.click(within(row).getByRole('button', { name: /delete/i }));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /^delete$/i }));
    await waitFor(() =>
      expect(store.getState().ui.toasts[0]).toMatchObject({ kind: 'error', message: expect.stringMatching(/has freelancers/) }),
    );
  });
});

describe('AdminPage — freelancers', () => {
  it('hides and unhides a freelancer', async () => {
    vi.spyOn(categoryService, 'list').mockResolvedValue(categoriesFixture);
    const visible = { ...makeFreelancer(), isHidden: false };
    vi.spyOn(adminService, 'listFreelancers')
      .mockResolvedValueOnce(page([visible]))
      .mockResolvedValue(page([{ ...visible, isHidden: true }]));
    const setHidden = vi.spyOn(adminService, 'setHidden').mockResolvedValue({ id: visible.id, isHidden: true });

    renderRoute('/admin', { preloadedState: signedInAs('admin') });
    await userEvent.click(await screen.findByRole('tab', { name: /freelancers/i }));
    const row = await screen.findByRole('row', { name: /abebe kebede/i });
    await userEvent.click(within(row).getByRole('button', { name: /^hide/i }));
    expect(setHidden).toHaveBeenCalledWith(visible.id, true);
    expect(await within(await screen.findByRole('row', { name: /abebe kebede/i })).findByText('Hidden')).toBeInTheDocument();
  });

  it('is only for admins', async () => {
    renderRoute('/admin', { preloadedState: signedInAs('client') });
    expect(await screen.findByRole('heading', { name: /you do not have access/i })).toBeInTheDocument();
  });
});

describe('review moderation on profiles', () => {
  it('lets an admin remove a review after confirming', async () => {
    vi.spyOn(freelancerService, 'get').mockResolvedValueOnce(makeProfile()).mockResolvedValue(makeProfile({ reviews: [], reviewCount: 0 }));
    const remove = vi.spyOn(adminService, 'deleteReview').mockResolvedValue();
    renderRoute('/freelancers/abebe-kebede', { preloadedState: signedInAs('admin') });
    await userEvent.click(await screen.findByRole('button', { name: /remove review by hana desta/i }));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /^remove$/i }));
    expect(remove).toHaveBeenCalledWith('r-1');
    expect(await screen.findByText(/no reviews yet/i)).toBeInTheDocument();
  });

  it('does not offer removal to clients', async () => {
    vi.spyOn(freelancerService, 'get').mockResolvedValue(makeProfile());
    renderRoute('/freelancers/abebe-kebede', { preloadedState: signedInAs('client') });
    await screen.findByText('Delivered ahead of schedule.');
    expect(screen.queryByRole('button', { name: /remove review/i })).not.toBeInTheDocument();
  });
});
