import { categoriesFixture } from '../test/fixtures';
import { summarizeMarketplace } from './marketplaceStats';

describe('summarizeMarketplace', () => {
  it('totals freelancers, categories and reviews across categories', () => {
    expect(summarizeMarketplace(categoriesFixture)).toMatchObject({ freelancers: 12, categories: 8, reviews: 30 });
  });

  it('weights the average rating by review count and rounds to one decimal', () => {
    // (2*4.5 + 3*5 + 5*4.8 + 10*4.8 + 4*4.5 + 2*4 + 4*5) / 30 = 142 / 30 = 4.73
    expect(summarizeMarketplace(categoriesFixture).avgRating).toBe(4.7);
  });

  it('has no average rating before any review exists', () => {
    expect(summarizeMarketplace([])).toEqual({ freelancers: 0, categories: 0, reviews: 0, avgRating: null });
  });
});
