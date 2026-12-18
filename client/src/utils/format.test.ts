import { formatCurrency, formatDate } from './format';

describe('format', () => {
  it('formats ETB amounts with thousands separators', () => {
    expect(formatCurrency(1200)).toBe('ETB 1,200');
    expect(formatCurrency(85000)).toBe('ETB 85,000');
  });

  it('formats dates as month and year', () => {
    expect(formatDate('2025-03-01T00:00:00.000Z')).toBe('March 2025');
  });
});
