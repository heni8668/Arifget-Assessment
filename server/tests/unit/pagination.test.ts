import { offsetFor, toPageMeta } from '../../src/utils/pagination';

describe('pagination', () => {
  it('computes total pages', () => {
    expect(toPageMeta(2, 12, 25)).toEqual({ page: 2, limit: 12, total: 25, totalPages: 3 });
  });

  it('reports zero pages for an empty result', () => {
    expect(toPageMeta(1, 12, 0).totalPages).toBe(0);
  });

  it('computes the row offset', () => {
    expect(offsetFor(3, 10)).toBe(20);
  });
});
