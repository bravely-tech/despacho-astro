import { describe, expect, it } from 'vitest';
import { assertPairedFields, pairByLocale } from './pairs';

interface Service {
  key: string;
  title: string;
  order: number;
}

const entry = (id: string, data: Service) => ({ id, data });

describe('pairByLocale', () => {
  it('pairs an EN file with its .es sibling', () => {
    const pairs = pairByLocale(
      [
        entry('family-petitions', { key: 'family-petitions', title: 'Family petitions', order: 1 }),
        entry('family-petitions.es', { key: 'family-petitions', title: 'Peticiones familiares', order: 1 }),
      ],
      'services',
    );
    expect(pairs).toHaveLength(1);
    expect(pairs[0].key).toBe('family-petitions');
    expect(pairs[0].es.title).toBe('Peticiones familiares');
  });

  it('names the missing file when Spanish is absent', () => {
    expect(() =>
      pairByLocale([entry('removal', { key: 'removal', title: 'Removal defense', order: 2 })], 'services'),
    ).toThrow('src/content/services/removal.es.md');
  });

  it('names the missing file when English is absent', () => {
    expect(() =>
      pairByLocale([entry('removal.es', { key: 'removal', title: 'Defensa', order: 2 })], 'services'),
    ).toThrow('src/content/services/removal.md');
  });
});

describe('assertPairedFields', () => {
  const pair = (enOrder: number, esOrder: number) => [
    {
      key: 'removal',
      en: { key: 'removal', title: 'Removal defense', order: enOrder },
      es: { key: 'removal', title: 'Defensa', order: esOrder },
    },
  ];

  it('accepts pairs that agree on the guarded field', () => {
    expect(() => assertPairedFields(pair(2, 2), ['order'], 'services')).not.toThrow();
  });

  it('rejects a field that differs across locales', () => {
    expect(() => assertPairedFields(pair(2, 5), ['order'], 'services')).toThrow('differs across locales');
  });

  it('ignores fields it was not asked to guard, and catches the ones it was', () => {
    // The fixture's titles are deliberately different translations of each other.
    expect(() => assertPairedFields(pair(2, 2), ['order'], 'services')).not.toThrow();
    expect(() => assertPairedFields(pair(2, 2), ['title'], 'services')).toThrow('differs across locales');
  });
});
