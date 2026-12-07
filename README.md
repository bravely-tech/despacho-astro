# Despacho

A bilingual (EN/ES) professional-services site template, built on Astro 7 and
Tailwind 4. It's for law firms, clinics, and consultancies that need a
trust-first site — credentials up front, a services grid, team bios, client
trust signals — and where Spanish isn't a nice-to-have translation but half
the practice. The demo is an immigration firm: the client often reads only
Spanish while the filing happens in English, which is the whole reason real
i18n is the product here, not a checkbox.

## What you got

- The full Astro 7 + Tailwind 4 source for a bilingual EN/ES professional
  site: hero with credential line, services grid, team bios, trust signals
  (testimonials and recognition logos), and an intake form — plus a
  translated thanks page and a bilingual 404.
- Two themes — Chambers (warm, editorial, serif display) and Consulta
  (calm, clinical, single sans) — both contrast-audited to WCAG AA. No dark
  mode; see "why it's built this way" below.
- The 66-test suite that guards EN/ES parity, service-content pairing,
  theme completeness, and intake-config validity, so drift and placeholder
  values fail the build instead of reaching your visitors.
- `docs/deploy.md` for going live, `docs/integrations.md` for wiring the
  intake form to a provider, and `docs/compliance.md` for what this form is
  and isn't safe to collect.

## Quick start

```bash
npm install
npm run dev
```

Before you commit anything, run the gates:

```bash
npm run check && npm run build && npm test
```

`check` catches EN/ES copy drift through TypeScript's `satisfies`. `build`
throws on service pair-integrity violations and on a placeholder or
non-https intake endpoint. `test` covers the pairing, theme, and intake
logic in isolation. All three must pass before you deploy.

## Customize this

Six files plus images cover everything you'll typically touch.

**`astro.config.mjs`** — the `site` value. Every canonical URL, hreflang
alternate, sitemap entry, and the `Sitemap:` line in `robots.txt` are all
derived from it; leave it as `https://despacho.bravelytech.com` and your
live site's SEO metadata all points at the template's demo domain. The build
prints a warning if you don't change it — see `docs/deploy.md` for the full
picture.

**`src/config/site.ts`** — brand name, nav keys, which theme is active
(`'chambers'` or `'consulta'`), the recognition-logo paths, and the intake
endpoint (see `docs/integrations.md` for provider-specific values). The
same block's `redirectField` names the hidden field your provider reads for
its own post-submit redirect (`_next` on Formspree, `redirect` on
Web3Forms); leave it empty and visitors land on the provider's own
confirmation page instead of the template's translated thanks pages — both
are documented, valid choices. Start here; most of the rest follows from
what you set.

**`src/content/copy.en.ts`** — every English word on the site: nav labels,
hero, services intro, team bios, testimonials, contact copy including the
compliance disclaimer, and meta text. It's typed as `SiteCopy`, so deleting
a key here fails `npm run check` rather than leaving a blank spot on the
page.

**`src/content/copy.es.ts`** — the Spanish counterpart, `satisfies SiteCopy`. Every key in the English file must exist here with the same
shape; the compiler enforces it.

**`src/content/services/*.md`** — your practice areas, as EN/ES file pairs
(`family-petitions.md` + `family-petitions.es.md`). `key`, `order`, and
`icon` must match across the pair; `title` and `summary` are the translated
parts.

**`src/styles/tokens.css`** — both themes' token values: surface, ink,
accent, rule, and the three font-family tokens, scoped to
`[data-theme="chambers"]` and `[data-theme="consulta"]`. Change a color or
swap a typeface here; no component hardcodes a hex value. Headshots and
recognition logos live under `public/` and are yours to replace.

**`public/og.png`** — the 1200×630 share card `SEO.astro` wires into
`og:image` and `twitter:image` on both locales, so a link posted to
WhatsApp, LinkedIn, iMessage, or Slack renders a preview instead of a bare
URL. It's a placeholder built from the Chambers theme tokens and the demo
firm's name — replace it with your own before launch, same as the
headshots and trust logos. The URL it's served from is built from `site`
in `astro.config.mjs`, so until you set your own domain, shared links
preview from `despacho.bravelytech.com` — see "Site domain" under
"Where the build-time guards live" below.

### One place people look first and shouldn't

`src/pages/index.astro` is three lines — it renders `<Landing locale="en" />` and nothing else. If you go looking for "the homepage" in `src/pages/`,
you'll find almost nothing there. Section order and composition — hero,
services, team, trust, intake — live in `src/components/Landing.astro`.
That's also where you'd reorder sections or drop one; `src/pages/index.astro`
and `src/pages/es/index.astro` just pick the locale and hand off.

## Switching themes

Set `theme: 'chambers'` or `theme: 'consulta'` in `SITE` (`src/config/site.ts`). That's the whole switch — one config value, no build flag, no
file swapping. Both token sets ship in `tokens.css` at all times; the active
one is selected by a `data-theme` attribute Astro sets on `<html>`, and
every component reads semantic tokens (`--surface`, `--ink`, `--accent`, …)
rather than literal colors, so nothing else in the codebase needs to change
when you switch.

## Where the build-time guards live

Three things fail the build on purpose, each with a message that names the
exact problem rather than just "something's wrong."

**Service pairing** (`src/lib/pairs.ts`, run through `getServicePairs()` in
`src/lib/content.ts`). Delete `family-petitions.es.md` and keep the English
file, and `npm run build` fails with:

```
Error: services: "family-petitions" has no Spanish counterpart — expected
src/content/services/family-petitions.es.md to exist.
```

Drift `order` or `icon` between the pair and you get:

```
Error: services: "family-petitions" field "order" differs across locales —
EN=1, ES=2. Only translated copy may differ.
```

**Copy parity** (`src/lib/copy-parity.ts`, `assertCopyParity()`). Runs at
module load from `src/content/copy.ts`, so it fires on every build
regardless of which page imports `copyFor` first — unlike the service-pair
guard, this one isn't opt-in per page. `satisfies SiteCopy` catches a
missing key but not a mismatched array length — one English team member and
one Spanish one both satisfy the same type shape. Drop a Spanish testimonial
and keep two in English, and you get:

```
Error: copy: "trust.quotes" has 2 entries in English but 1 in Spanish —
arrays must have the same length in both locales.
```

**Intake config validity** (`src/lib/intake.ts`, `assertIntakeConfig()`, run
from `IntakeForm.astro`). Leave `action` as a placeholder string, an empty
value, or a non-https URL, and the build fails rather than shipping a form
that silently drops every enquiry:

```
Error: intake.action is still a placeholder: "YOUR_ENDPOINT_HERE".
```

```
Error: intake.action must use https — "http://example.com/f" would send
enquiries in the clear.
```

`'demo'` is exempt from all three checks — it's the shipped default, not a
placeholder you forgot to replace. It still gets a build-time warning
though (`warnIfDemoIntake()`, same file, same call site), for the same
reason the site domain below only warns: a fresh extract has to build and
show a working site before any config is touched, so this can't be a
build failure either — but leaving it in demo mode is exactly the mistake
covered above, so stderr prints:

```
warning: intake.action in src/config/site.ts is still "demo" — the contact
form submits nowhere. Visitors land on the thanks page like it worked, but
nothing is sent and no enquiry reaches you. Set intake.action to a
provider endpoint before deploying — see docs/integrations.md.
```

**Site domain** (`src/lib/site.ts`, `isDemoSiteUrl()` / `warnIfDemoSiteUrl()`,
run from `SEO.astro`, which every page renders through `Base.astro`) is a
warning, not a build failure — deliberately. `despacho.bravelytech.com` is
the *correct* value when this repo builds its own demo, and the wrong one
only once it's your unconfigured copy; the hostname alone can't tell
those two cases apart, so this can never be more than a warning without
also breaking the demo's own build. Leave `site` unset in
`astro.config.mjs` and the build still succeeds — your first
`npm install && npm run build` has to work before they've touched any
config — but stderr prints:

```
warning: site in astro.config.mjs is still "despacho.bravelytech.com" —
canonical URLs, hreflang alternates, and the sitemap will all point at
the template author's demo domain until you change it.
```

The same `site` value builds the absolute `og:image` and `twitter:image`
URLs in `SEO.astro`, so an unconfigured copy doesn't just mislink its
canonicals — every social share card a visitor generates points back at
`public/og.png` on the template author's domain, not yours.

The same `isDemoSiteUrl()` check also drives `DemoBanner.astro`, rendered
from `Base.astro` above every page: a one-line notice that this is a
template demo and Alvarez & Roure is a fictional firm, linking to the
storefront. The demo stays indexable — an indexed demo is a template
shop's only free acquisition channel — but a searcher who lands on it from
Google should not mistake it for a real law firm, and the banner is what
makes that impossible rather than `noindex` making the demo unfindable.
It self-removes the moment `site` points at your own domain, the same way
the `noindex` it replaced would have.

`robots.txt` (`src/pages/robots.txt.ts`) is generated at build time rather
than shipped as a static file, so its `Sitemap:` line always names the
configured `site` instead of the domain this repo shipped with. It allows
crawling by default on both the demo and your own deploy, so the demo is
findable rather than accidentally hidden from the people it exists to reach.

**Theme completeness** (`src/lib/theme.ts` and `src/lib/theme.test.ts`) is
a vitest suite rather than a build-time throw: it reads `tokens.css`
directly and fails if either theme is missing a token, defines one outside
the canonical list, or falls below WCAG AA contrast on either background it
renders text on (`--surface` and `--accent-wash`). This one only runs under
`npm test`, so it's part of the gates above, not the `build` step.

## Why it's built this way

**No JavaScript.** There's no client-side script anywhere in this template
— no theme toggle logic, no form handler, nothing. The theme is chosen by a
build-time config value, not a runtime switch, so there's nothing to toggle
client-side in the first place. The intake form is a plain `<form method="POST">`; validation is whatever the browser gives you for free from
`required`, `type="email"`, and `maxlength`. That has real costs, covered
honestly:

- Validation messages appear in the browser's own UI language, not the
  page's — a Spanish-reading visitor on an English-language browser sees an
  English "Please fill out this field," and there's no way to override that
  without JavaScript.
- The browser surfaces one invalid field at a time, not a full list.
- `required` rejects an empty value but not a whitespace-only one — typing
  a single space into the name field satisfies `required` and submits.

The trade-off is deliberate: no framework to keep in lockstep with Astro,
nothing that breaks when a visitor has JavaScript disabled or blocked, and
one less dependency surface for a template that's meant to be read and
modified, not just run. If you need stricter validation, that's an addition
you make, not a constraint you're fighting.

**The EN/ES guards exist because "check both files" doesn't scale.** A
two-file `copy.en.ts` / `copy.es.ts` pair is easy to keep in sync by eye.
Six months in, after you've added a testimonial, renamed a nav key, and
split a service into two, it isn't. `satisfies SiteCopy` and
`assertCopyParity()` turn "did I forget the Spanish side" from a review
question into a build failure with a file name and a field name attached.
The same logic covers the services collection, which can't use `satisfies`
because it's markdown files on disk, not a TypeScript object — hence the
separate `pairs.ts` guard for that case.

**One honest caveat:** the service-pair guard runs through
`getServicePairs()`, not on its own. Delete the services section from
`Landing.astro` — including its call to that function — and the guard for
that collection goes with it. The copy-parity guard doesn't have this gap;
it runs from `src/content/copy.ts` itself, so it fires regardless of what a
page imports.

**No dark mode.** Chambers is a warm-paper aesthetic — cream surfaces, a deep
red accent, a serif display face. Inverting that to dark isn't a palette
swap; a dark version of a warm-paper design is a second design, one that
would need its own contrast audit and its own opinions about what "warm"
means on a dark surface. Doing that properly for both themes was more design
work than a template built around a six-file customization path budgets
for, so it ships two light themes done properly rather than four that look
generated. This is
a design decision, not a technical one: nothing in the no-JavaScript
constraint above rules out a `prefers-color-scheme` dark variant — CSS alone
can do that — so if you want one, add a `@media (prefers-color-scheme: dark)` block to `tokens.css` the same way the existing themes are scoped by
`data-theme`. Nothing here stops you; it just isn't done for you.

## Things you'll trip over

A few behaviors that look like bugs on first read but are deliberate — or
are real limitations that aren't worth hiding.

**The shipped form doesn't send anything.** `intake.action` in
`src/config/site.ts` starts as `'demo'`, and in that mode the form doesn't
submit to anyone — it navigates straight to the thanks page. That page says
"Thank you — we have your message," and it looks exactly like a working
form, but nothing was sent and nobody received it. This is correct for
trying the template out, but if you deploy without setting a real provider
endpoint, every enquiry a visitor submits vanishes silently — no error,
because demo mode is intentionally exempt from `assertIntakeConfig()`'s
checks (the build prints a one-time warning at build time instead; see
below). Set `intake.action` to your provider's endpoint before you go live.
`docs/integrations.md` covers all four supported providers.

A build warning only reaches someone who reads build output, and a
Cloudflare Pages deploy doesn't ask you to. So both thanks pages
(`src/pages/thanks.astro` and `src/pages/es/gracias.astro`) also render a
notice, right next to the "message received" copy, saying the form is in
demo mode and nothing was sent. It's styled as a template notice — boxed,
secondary, unmistakably not part of the firm's own message — rather than
anything that reads as an error, since a publicly deployed demo shows it to
real visitors too. The condition is `isDemoIntake(SITE.intake)`, the same
check `IntakeForm.astro` already uses, so there's no separate flag to
remember: the moment you set `intake.action` to a real endpoint, the notice
stops rendering on both pages, no further action needed.

**The footer year is frozen at build time.** `Footer.astro` computes `new Date().getFullYear()` when the site builds, not when a visitor loads the
page. On a static site with no server, that's the only time it *can* run.
The number is correct as of your last deploy and goes stale the moment the
calendar rolls over a year without a rebuild. If your site gets rebuilt at
least once a year — most do, for content or dependency updates — this is
invisible. If it might sit untouched across New Year's, know that the © line
will say last year's date until the next deploy.

**The intake form submits the service key, not its translated label.**
`IntakeForm.astro` renders `<option value={service.key}>`, where `key` is
the stable slug (`family-petitions`), not `data.title` (which is "Family
petitions" in English or "Peticiones familiares" in Spanish). That's
deliberate: the key is identical across locales and safe to route on, while
the label isn't — building an intake pipeline that branches on "Peticiones
familiares" in one language and "Family petitions" in the other is worse
than branching on a slug. The consequence is that whatever email or
dashboard your provider sends you will show `family-petitions`, not a
human-readable phrase, in the topic field. Translate it yourself in
whatever reads the submissions, or add a lookup table if that matters to
your workflow.

## Tests

`src/**/*.test.ts` and the `vitest` dependency are development-only — they
exist to keep the pairing, theme, and intake logic honest while building the
template, and to catch drift in isolation rather than at the end of a full
`astro build`. Deleting them doesn't reopen the gaps above: `assertCopyParity()`
runs from `src/content/copy.ts` and `assertIntakeConfig()` runs from
`IntakeForm.astro`, neither from a test, so both survive even if you drop
`vitest` entirely. The one exception is theme completeness — that check
lives only in `theme.test.ts`, so deleting the test suite does remove that
particular guard. Delete all of it if you don't want tests shipping in your
project.

## License

Despacho is free and open source under the MIT license (see `LICENSE.md`).
Need a custom bilingual site instead? [Bravely Tech](https://bravelytech.com)
builds them.
