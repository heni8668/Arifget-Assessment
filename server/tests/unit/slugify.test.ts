import { nextFreeSlug, slugify } from '../../src/utils/slugify';

describe('slugify', () => {
  it.each([
    ['Abebe Kebede', 'abebe-kebede'],
    ['  Selamawit   Girma! ', 'selamawit-girma'],
    ['José Ñúñez', 'jose-nunez'],
    ['ሰላም', 'item'],
  ])('%p -> %p', (input, expected) => {
    expect(slugify(input)).toBe(expected);
  });
});

describe('nextFreeSlug', () => {
  it('returns the base when free', () => expect(nextFreeSlug('a', [])).toBe('a'));
  it('adds the first free numeric suffix', () => expect(nextFreeSlug('a', ['a', 'a-2'])).toBe('a-3'));
});
