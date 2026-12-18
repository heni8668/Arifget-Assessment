import { screen } from '@testing-library/react';
import { categoryService } from '../../services/category.service';
import { categoriesFixture, makeProfile } from '../../test/fixtures';
import { renderWithProviders } from '../../test/renderWithProviders';
import { ProfileForm } from './ProfileForm';

describe('ProfileForm', () => {
  it('keeps the freelancer’s own category selected once the category list arrives', async () => {
    // Categories resolve after the form mounts, as on a real network.
    vi.spyOn(categoryService, 'list').mockResolvedValue(categoriesFixture);
    renderWithProviders(<ProfileForm profile={makeProfile()} />);
    const select = await screen.findByRole('combobox', { name: 'Category' });
    await screen.findByRole('option', { name: 'Admin Support' });
    expect(select).toHaveValue('4');
    expect(screen.getByRole('option', { name: 'Development & IT' })).toHaveProperty('selected', true);
  });
});
