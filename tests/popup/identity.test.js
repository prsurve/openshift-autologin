// Tests for findClusterIndex — locating a cluster by stable identity instead of
// a captured array index (guards against lost-update / wrong-cluster bugs).
const { findClusterIndex } = require('../../popup.js');

const list = [
  { name: 'a', url: 'https://a', user: 'u1' },
  { name: 'b', url: 'https://b', user: 'u1' },
  { name: 'b2', url: 'https://b', user: 'u2' },
];

describe('findClusterIndex', () => {
  it('matches exact url+user+name', () => {
    expect(findClusterIndex(list, { name: 'b2', url: 'https://b', user: 'u2' })).toBe(2);
  });

  it('distinguishes two accounts on the same url by user', () => {
    expect(findClusterIndex(list, { url: 'https://b', user: 'u1' })).toBe(1);
    expect(findClusterIndex(list, { url: 'https://b', user: 'u2' })).toBe(2);
  });

  it('falls back to url-only when user/name differ', () => {
    expect(findClusterIndex(list, { url: 'https://a', user: 'changed', name: 'changed' })).toBe(0);
  });

  it('returns -1 when not found', () => {
    expect(findClusterIndex(list, { url: 'https://zzz', user: 'x' })).toBe(-1);
  });

  it('returns -1 for a null reference', () => {
    expect(findClusterIndex(list, null)).toBe(-1);
  });
});
