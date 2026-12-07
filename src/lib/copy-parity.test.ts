import { describe, expect, it } from 'vitest';
import { assertCopyParity } from './copy-parity';

describe('assertCopyParity', () => {
  it('accepts trees with matching array lengths', () => {
    expect(() =>
      assertCopyParity({ team: [{ bio: 'a' }, { bio: 'b' }] }, { team: [{ bio: 'x' }, { bio: 'y' }] }),
    ).not.toThrow();
  });

  it('names the path when an array length differs', () => {
    expect(() =>
      assertCopyParity({ team: [{ bio: 'a' }, { bio: 'b' }] }, { team: [{ bio: 'x' }] }),
    ).toThrow('"team" has 2 entries in English but 1 in Spanish');
  });

  it('reports nested paths with indices', () => {
    expect(() =>
      assertCopyParity(
        { trust: { quotes: [{ lines: ['a', 'b'] }] } },
        { trust: { quotes: [{ lines: ['x'] }] } },
      ),
    ).toThrow('trust.quotes[0].lines');
  });

  it('ignores differing string values, which are translations', () => {
    expect(() => assertCopyParity({ title: 'Hello' }, { title: 'Hola' })).not.toThrow();
  });

  // assertCopyParity only guards array-length parity. `satisfies SiteCopy`
  // already guarantees, at compile time, that COPY_ES has every COPY_EN key
  // with a compatible type — so a key missing from Spanish, a Spanish-only
  // key, or an object/primitive mismatch can't occur in real copy files.
  // These no-ops are the deliberate other half of that division of labour,
  // not gaps to "fix" by making the runtime walk stricter.
  it('stays silent on shape drift that satisfies SiteCopy already rules out', () => {
    expect(() => assertCopyParity({ a: 'x', b: { c: 1 } }, {})).not.toThrow();
    expect(() => assertCopyParity({}, { onlyInEs: 'y' })).not.toThrow();
    expect(() => assertCopyParity({ a: { b: 1 } }, { a: 'not an object' })).not.toThrow();
    expect(() => assertCopyParity({ a: null }, { a: { b: 1 } })).not.toThrow();
  });
});
