import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { THEMES, THEME_TOKENS } from './theme';

const css = readFileSync(fileURLToPath(new URL('../styles/tokens.css', import.meta.url)), 'utf8');

function tokensDefinedFor(theme: string): string[] {
  const block = css.match(new RegExp(`\\[data-theme=['"]${theme}['"]\\]\\s*\\{([^}]*)\\}`));
  if (!block) return [];
  return [...block[1].matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]);
}

describe('theme tokens', () => {
  it.each(THEMES)('%s defines every token', (theme) => {
    const defined = tokensDefinedFor(theme);
    expect(defined.length).toBeGreaterThan(0);
    const missing = THEME_TOKENS.filter((token) => !defined.includes(token));
    expect(missing).toEqual([]);
  });

  it('defines no token outside the canonical list', () => {
    for (const theme of THEMES) {
      const extra = tokensDefinedFor(theme).filter((token) => !THEME_TOKENS.includes(token));
      expect(extra).toEqual([]);
    }
  });
});

// WCAG 2.1 relative luminance and contrast ratio, implemented directly rather
// than pulled in as a dependency — it's fifteen lines of arithmetic and this
// is the only place that needs it.
function relativeLuminance(hex: string): number {
  const channel = (byte: number) => {
    const srgb = byte / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = [hex.slice(1, 3), hex.slice(3, 5), hex.slice(5, 7)].map((part) =>
    channel(parseInt(part, 16)),
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a: string, b: string): number {
  const [lighter, darker] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

function tokenValue(theme: string, token: string): string {
  const block = css.match(new RegExp(`\\[data-theme=['"]${theme}['"]\\]\\s*\\{([^}]*)\\}`));
  const value = block?.[1].match(new RegExp(`${token}:\\s*(#[0-9a-fA-F]{6})`))?.[1];
  if (!value) throw new Error(`token ${token} not found for theme "${theme}"`);
  return value;
}

const AA_TEXT_MINIMUM = 4.5;

// Regression coverage for the Consulta wash-background failure: the audited
// palette table only ever checked text against --surface, so a token could
// pass review there and still fail against --accent-wash, which TrustSignals
// uses as a section background.
describe('theme contrast', () => {
  it.each(THEMES)('%s text tokens clear AA on surface and accent-wash', (theme) => {
    const surface = tokenValue(theme, '--surface');
    const wash = tokenValue(theme, '--accent-wash');
    for (const token of ['--ink', '--ink-muted', '--accent']) {
      const value = tokenValue(theme, token);
      expect(contrastRatio(value, surface)).toBeGreaterThanOrEqual(AA_TEXT_MINIMUM);
      expect(contrastRatio(value, wash)).toBeGreaterThanOrEqual(AA_TEXT_MINIMUM);
    }
  });

  it.each(THEMES)('%s accent-ink clears AA on accent', (theme) => {
    const accentInk = tokenValue(theme, '--accent-ink');
    const accent = tokenValue(theme, '--accent');
    expect(contrastRatio(accentInk, accent)).toBeGreaterThanOrEqual(AA_TEXT_MINIMUM);
  });
});
