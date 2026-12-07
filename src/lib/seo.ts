import { LOCALES, routePath, type Locale, type RouteKey } from './i18n';

export function canonicalFor(site: URL, path: string): string {
  return new URL(path, site).href;
}

export function alternatesFor(key: RouteKey): { locale: Locale; href: string }[] {
  return LOCALES.map((locale) => ({ locale, href: routePath(key, locale) }));
}
