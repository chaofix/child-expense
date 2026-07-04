import { describe, expect, it } from 'vitest';
import { diffProviders } from './profileSync';

describe('diffProviders', () => {
  it('detects a single new provider added to an existing account', () => {
    expect(diffProviders(['email', 'google'], ['email'])).toEqual(['google']);
  });

  it('returns an empty array when there is no change', () => {
    expect(diffProviders(['email'], ['email'])).toEqual([]);
  });

  it('returns an empty array when current is a subset of stored (order-insensitive)', () => {
    expect(diffProviders(['google'], ['email', 'google'])).toEqual([]);
  });

  it('detects multiple new providers at once', () => {
    expect(diffProviders(['email', 'google', 'github'], ['email'])).toEqual(['google', 'github']);
  });

  it('treats every current provider as new when stored is empty (brand-new profile)', () => {
    expect(diffProviders(['email', 'google'], [])).toEqual(['email', 'google']);
  });

  it('returns an empty array when both lists are empty', () => {
    expect(diffProviders([], [])).toEqual([]);
  });

  it('is order-independent for the stored list', () => {
    expect(diffProviders(['a', 'b'], ['b', 'a'])).toEqual([]);
  });

  it('does not mutate its input arrays', () => {
    const current = ['email', 'google'];
    const stored = ['email'];
    diffProviders(current, stored);
    expect(current).toEqual(['email', 'google']);
    expect(stored).toEqual(['email']);
  });
});
