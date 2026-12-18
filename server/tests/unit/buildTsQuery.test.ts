import { buildTsQuery } from '../../src/utils/buildTsQuery';

describe('buildTsQuery', () => {
  it.each([
    ['React  dev', 'react:* & dev:*'],
    ['c++', 'c:*'],
    ["'; drop table", 'drop:* & table:*'],
    ['ሰላም design', 'ሰላም:* & design:*'],
  ])('turns %p into the prefix query %p', (input, expected) => {
    expect(buildTsQuery(input)).toBe(expected);
  });

  it.each([['&|!  '], ['   '], [''], [undefined]])('returns null for %p', (input) => {
    expect(buildTsQuery(input)).toBeNull();
  });

  it('keeps at most 8 tokens', () => {
    const q = 'a b c d e f g h i j';
    expect(buildTsQuery(q)?.split(' & ')).toHaveLength(8);
  });
});
