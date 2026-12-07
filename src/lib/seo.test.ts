import { describe, expect, it } from 'vitest';
import { alternatesFor, canonicalFor } from './seo';

describe('canonicalFor', () => {
  it('joins the site origin with the path', () => {
    expect(canonicalFor(new URL('https://example.com'), '/es/')).toBe(
      'https://example.com/es/',
    );
  });

  it('keeps the trailing slash so it matches the sitemap', () => {
    expect(canonicalFor(new URL('https://example.com'), '/gracias/')).toMatch(/\/$/);
  });
});

describe('alternatesFor', () => {
  it('returns one entry per locale', () => {
    expect(alternatesFor('home')).toHaveLength(2);
  });

  it('maps each locale to its translated path', () => {
    expect(alternatesFor('thanks')).toEqual([
      { locale: 'en', href: '/thanks/' },
      { locale: 'es', href: '/es/gracias/' },
    ]);
  });
});
