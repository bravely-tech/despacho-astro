import type { ThemeName } from '../lib/theme';
import type { IntakeConfig } from '../lib/intake';

export const SITE = {
  name: 'Alvarez & Roure',
  // 'chambers' is the editorial default. 'consulta' is the calm clinical
  // alternate — see docs/deploy.md. Nothing else needs to change.
  theme: 'chambers' as ThemeName,
  nav: ['services', 'team', 'trust', 'contact'] as const,
  // Headshots and logos are yours to replace; paths are locale-invariant,
  // the alt text lives in copy.
  images: {
    logos: ['/trust/aila.svg', '/trust/fl-bar.svg', '/trust/superlawyers.svg'],
  },
  intake: {
    // Point this at your form provider. See docs/integrations.md for the exact
    // action, field names, and hidden fields each provider expects.
    // 'demo' sends no request and lands on the thanks page, so the flow can be
    // tried before wiring anything. Replace it before launch.
    action: 'demo',
    method: 'POST',
    fields: { name: 'name', email: 'email', phone: 'phone', topic: 'topic', message: 'message' },
    // Annotated rather than left to inference: an empty literal infers as `{}`,
    // which makes Object.entries yield `unknown` values. The form renders these
    // into hidden inputs, so they need to stay `string`.
    hidden: {} as Record<string, string>,
    // Field name your provider reads for its own redirect (Web3Forms:
    // 'redirect', Formspree: '_next'). Empty means no redirect field is
    // sent and visitors land on the provider's own confirmation page — see
    // docs/integrations.md for the per-provider field name and why the URL
    // is computed per locale rather than set here.
    redirectField: '',
    // Name of the off-screen honeypot input. '_gotcha' is Formspree's own
    // convention and also the default Basin and Getform ship with (both
    // let you rename it in their dashboard) — one name covers three of the
    // four providers documented in docs/integrations.md. Web3Forms is the
    // exception: its convention is a checkbox named 'botcheck', a different
    // shape a text input can't reproduce — see docs/integrations.md.
    honeypotField: '_gotcha',
  } satisfies IntakeConfig,
};

export type NavKey = (typeof SITE.nav)[number];
