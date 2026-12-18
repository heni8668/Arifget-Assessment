import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { categoryService } from '../services/category.service';
import { freelancerService } from '../services/freelancer.service';
import { categoriesFixture, freelancersFixture, page } from '../test/fixtures';
import { renderRoute } from '../test/renderWithProviders';

beforeEach(() => {
  vi.spyOn(categoryService, 'list').mockResolvedValue(categoriesFixture);
});

const listSpy = () => vi.spyOn(freelancerService, 'list');

describe('FreelancersPage', () => {
  it('reads the query from the URL and shows the result count', async () => {
    listSpy().mockResolvedValue(page(freelancersFixture, { total: 12, totalPages: 2 }));
    renderRoute('/freelancers?q=react');
    expect(await screen.findByText('12 freelancers')).toBeInTheDocument();
    expect(screen.getByRole('searchbox')).toHaveValue('react');
    expect(freelancerService.list).toHaveBeenCalledWith(expect.objectContaining({ q: 'react', page: 1 }));
  });

  it('filters by category chip and resets the page', async () => {
    listSpy().mockResolvedValue(page(freelancersFixture, { total: 30, totalPages: 3 }));
    const { router } = renderRoute('/freelancers?page=2');
    await userEvent.click(await screen.findByRole('button', { name: /design & creative/i }));
    expect(router.state.location.search).toBe('?category=design');
    await waitFor(() => expect(freelancerService.list).toHaveBeenLastCalledWith(expect.objectContaining({ category: 'design', page: 1 })));
  });

  it('changes the sort order', async () => {
    listSpy().mockResolvedValue(page(freelancersFixture));
    const { router } = renderRoute('/freelancers');
    await userEvent.selectOptions(await screen.findByLabelText(/sort by/i), 'rate_asc');
    expect(router.state.location.search).toBe('?sort=rate_asc');
  });

  it('paginates', async () => {
    listSpy().mockResolvedValue(page(freelancersFixture, { total: 30, totalPages: 3 }));
    const { router } = renderRoute('/freelancers');
    await userEvent.click(await screen.findByRole('button', { name: /next page/i }));
    expect(router.state.location.search).toBe('?page=2');
  });

  it('offers to clear filters when nothing matches', async () => {
    listSpy().mockResolvedValue(page([]));
    const { router } = renderRoute('/freelancers?q=zzz&category=design');
    expect(await screen.findByText(/no freelancers match/i)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /clear filters/i }));
    expect(router.state.location.search).toBe('');
  });

  it('shows an error with a retry', async () => {
    const spy = listSpy().mockRejectedValueOnce(new Error('down')).mockResolvedValue(page(freelancersFixture));
    renderRoute('/freelancers');
    const alert = await screen.findByRole('alert');
    await userEvent.click(within(alert).getByRole('button', { name: /try again/i }));
    expect(await screen.findAllByRole('article')).toHaveLength(6);
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('explains a slow first load instead of looking broken', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      listSpy().mockReturnValue(new Promise(() => {}));
      renderRoute('/freelancers');
      await screen.findByRole('searchbox');
      expect(screen.queryByText(/waking up the demo server/i)).not.toBeInTheDocument();
      await act(async () => {
        vi.advanceTimersByTime(5000);
      });
      expect(await screen.findByText(/waking up the demo server/i)).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
