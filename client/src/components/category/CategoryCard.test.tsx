import { screen, within } from '@testing-library/react';
import { categoriesFixture } from '../../test/fixtures';
import { renderWithProviders } from '../../test/renderWithProviders';
import { CategoryCard } from './CategoryCard';

const bySlug = (slug: string) => categoriesFixture.find((c) => c.slug === slug)!;

describe('CategoryCard', () => {
  it('shows the insights a client compares categories by', () => {
    renderWithProviders(<CategoryCard category={bySlug('development')} />);
    const card = screen.getByTestId('category-card');
    expect(within(card).getByText('3 freelancers')).toBeInTheDocument();
    expect(within(card).getByRole('img', { name: 'Rated 4.8 out of 5 from 10 reviews' })).toBeInTheDocument();
    expect(within(card).getByText('From ETB 1,400/hr')).toBeInTheDocument();
    const skills = within(card).getByRole('list', { name: 'Top skills' });
    expect(within(skills).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['Node.js', 'PostgreSQL', 'AWS']);
  });

  it('says so when a category has no reviews yet', () => {
    renderWithProviders(<CategoryCard category={bySlug('translation')} />);
    expect(screen.getByText('No reviews yet')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Top skills' })).not.toBeInTheDocument();
  });

  it('links to the filtered search', () => {
    renderWithProviders(<CategoryCard category={bySlug('development')} />);
    expect(screen.getByTestId('category-card')).toHaveAttribute('href', '/freelancers?category=development');
  });
});
