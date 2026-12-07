export type ThemeName = 'chambers' | 'consulta';

export const THEMES = ['chambers', 'consulta'] as const satisfies readonly ThemeName[];

// The contract every theme block in tokens.css must satisfy. theme.test.ts
// fails `npm test` if a theme omits one or invents an extra — the failure mode
// a second theme introduces is a half-filled block that renders broken but
// compiles clean.
// Annotated readonly string[] rather than left as a literal tuple — the test
// calls THEME_TOKENS.includes(token) with a plain string, which a tuple of
// string literals rejects.
export const THEME_TOKENS: readonly string[] = [
  '--surface',
  '--surface-raised',
  '--ink',
  '--ink-muted',
  '--rule',
  '--accent',
  '--accent-ink',
  '--accent-wash',
  '--focus',
  '--font-display',
  '--font-text',
  '--font-label',
];
