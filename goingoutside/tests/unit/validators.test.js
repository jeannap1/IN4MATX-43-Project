// Unit tests for routes/_validators.js — clamps, trims, dedupes used to
// sanitize incoming profile data.
const { num, str, tags } = require('../../routes/_validators');

describe('num', () => {
  it('clamps below the minimum', () => {
    expect(num(-5, 1, 10, 3)).toBe(1);
  });
  it('clamps above the maximum', () => {
    expect(num(999, 1, 5, 3)).toBe(5);
  });
  it('returns the value when in range', () => {
    expect(num(4, 1, 5, 3)).toBe(4);
  });
  it('falls back when not finite', () => {
    expect(num(NaN, 1, 5, 3)).toBe(3);
    expect(num('not a number', 1, 5, 3)).toBe(3);
    expect(num(undefined, 1, 5, 3)).toBe(3);
    expect(num(null, 1, 5, 3)).toBe(3);
  });
  it('coerces numeric strings', () => {
    expect(num('4.2', 1, 5, 3)).toBeCloseTo(4.2);
  });
});

describe('str', () => {
  it('trims whitespace', () => {
    expect(str('  hi  ', 10, '')).toBe('hi');
  });
  it('truncates beyond max length', () => {
    expect(str('a'.repeat(50), 10, '')).toBe('a'.repeat(10));
  });
  it('returns fallback for non-strings', () => {
    expect(str(42, 10, 'fb')).toBe('fb');
    expect(str(undefined, 10, 'fb')).toBe('fb');
  });
});

describe('tags', () => {
  it('returns fallback for non-arrays', () => {
    expect(tags('forest', ['old'])).toEqual(['old']);
    expect(tags(null, ['old'])).toEqual(['old']);
  });

  it('dedupes case-insensitively, keeps first casing', () => {
    expect(tags([' Forest ', 'forest', 'FOREST'], [])).toEqual(['Forest']);
  });

  it('truncates entries to 30 chars', () => {
    const long = 'x'.repeat(50);
    expect(tags([long], [])[0].length).toBe(30);
  });

  it('caps the list at 20 items', () => {
    const many = Array.from({ length: 30 }, (_, i) => 'tag' + i);
    expect(tags(many, []).length).toBe(20);
  });

  it('ignores non-string items and empty strings', () => {
    expect(tags(['a', null, 42, '', '   ', 'b'], [])).toEqual(['a', 'b']);
  });

  it('returns an empty array for an empty input array', () => {
    expect(tags([], ['old'])).toEqual([]);
  });
});
