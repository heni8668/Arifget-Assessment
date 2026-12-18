import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { categoryService } from '../services/category.service';
import { freelancerService } from '../services/freelancer.service';
import { categoriesFixture, freelancersFixture, page } from '../test/fixtures';
import { renderRoute } from '../test/renderWithProviders';

beforeEach(() => {
  vi.spyOn(categoryService, 'list').mockResolvedValue(categoriesFixture);
  vi.spyOn(freelancerService, 'list').mockResolvedValue(page(freelancersFixture));
});

describe('HomePage', () => {
  it('welcomes visitors and shows categories and top-rated freelancers', async () => {
    renderRoute('/');
    expect(await screen.findByRole('heading', { level: 1, name: 'Hire skilled Ethiopian freelancers, fast.' })).toBeInTheDocument();
    expect(await screen.findAllByTestId('category-card')).toHaveLength(8);
    expect(await screen.findAllByRole('article')).toHaveLength(6);
    expect(freelancerService.list).toHaveBeenCalledWith({ sort: 'rating', limit: 6 });
  });

  it('shows live marketplace numbers in the hero', async () => {
    renderRoute('/');
    const glance = await screen.findByRole('region', { name: 'Marketplace at a glance' });
    expect(await within(glance).findByText('12')).toBeInTheDocument();
    expect(within(glance).getByText('Freelancers')).toBeInTheDocument();
    expect(within(glance).getByText('4.7')).toBeInTheDocument();
    expect(within(glance).getByText('30')).toBeInTheDocument();
  });

  it('links each category to a filtered search', async () => {
    renderRoute('/');
    const design = await screen.findByRole('link', { name: /design & creative/i });
    expect(design).toHaveAttribute('href', '/freelancers?category=design');
  });

  it('sends a search to the freelancers page', async () => {
    const { router } = renderRoute('/');
    await userEvent.type(await screen.findByRole('searchbox'), 'react{Enter}');
    expect(router.state.location.pathname).toBe('/freelancers');
    expect(router.state.location.search).toBe('?q=react');
  });
});
