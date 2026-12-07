import { describe, expect, it } from 'vitest';
import { otherLocale, routeKeyFromPath, routePath } from './i18n';

describe('routePath', () => {
  it('returns the English home route', () => {
    expect(routePath('home', 'en')).toBe('/');
  });

  it('uses a translated slug for Spanish thanks, never /es/thanks', () => {
    expect(routePath('thanks', 'es')).toBe('/es/gracias/');
  });

  it('keeps trailing slashes so canonicals match the sitemap', () => {
    expect(routePath('thanks', 'en')).toBe('/thanks/');
  });
});

describe('otherLocale', () => {
  it('flips en to es', () => {
    expect(otherLocale('en')).toBe('es');
  });

  it('flips es to en', () => {
    expect(otherLocale('es')).toBe('en');
  });
});

describe('routeKeyFromPath', () => {
  it('finds a key from either locale', () => {
    expect(routeKeyFromPath('/es/gracias/')).toBe('thanks');
    expect(routeKeyFromPath('/thanks/')).toBe('thanks');
  });

  it('tolerates a missing trailing slash', () => {
    expect(routeKeyFromPath('/thanks')).toBe('thanks');
  });

  it('tolerates a missing trailing slash on the Spanish home route', () => {
    expect(routeKeyFromPath('/es')).toBe('home');
  });

  it('returns null for an unknown path', () => {
    expect(routeKeyFromPath('/nope/')).toBeNull();
  });
});
