# Deploying

Before anything else, set your real domain in `astro.config.mjs`:

```js
site: 'https://despacho.bravelytech.com',
```

Change `site` to your own domain before you deploy. Canonical URLs, the
hreflang alternates `SEO.astro` renders, and the sitemap `@astrojs/sitemap`
generates are all derived from this one value at build time. Leave it as the
placeholder and every canonical, every alternate link, and every `<loc>` in
`sitemap-index.xml` points at a domain that isn't yours.

The same value builds the absolute `og:image` and `twitter:image` URLs
`SEO.astro` renders, so leaving `site` unset has a second, easy-to-miss
consequence: every social share card — the 1200×630 placeholder at
`public/og.png` — is served from `despacho.bravelytech.com` until you
change it. Replace `public/og.png` with your own card (same dimensions)
and set `site` together; doing one without the other leaves a broken or
misattributed preview on links your own visitors share.

The build is fully static (`output: 'static'`, the default), so any host
that serves plain files works — there's nothing Cloudflare-specific in the
repo itself, no adapter, no config file it depends on. Cloudflare Pages is
documented here because that's what the storefront listing promises, not
because the build needs it; the settings below are just what a static Astro
build expects from any host that asks for a build command and an output
directory.

## Cloudflare Pages

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Node version:** pinned to 24 by `.node-version` at the repo root, which
  Cloudflare reads on its own (`engines.node` in `package.json` requires
  `>=22.12.0`). Leave the file in place: Cloudflare's default runtime is
  older, and newer Astro releases raise the minimum. A `NODE_VERSION`
  environment variable in the Cloudflare project overrides the file, so
  don't set one.

Connect the repo, set the build command and output directory, and push. No environment
variables are required unless your intake provider needs one — see
`docs/integrations.md`.

## Trailing slashes, and why no redirect rules are needed

Every route in this template ends in a trailing slash — `/`, `/es/`,
`/thanks/`, `/es/gracias/`. That's not an accident of Astro's default
output format; it's load-bearing. Astro's static build emits directory-style
files (`dist/thanks/index.html`, not `dist/thanks.html`), and `routePath()`
in `src/lib/i18n.ts` returns the trailing-slash form to match. Because the
route table, the canonical `<link>` tags `SEO.astro` renders, and the URLs
`@astrojs/sitemap` writes into `sitemap-index.xml` are all built from the
same source of truth, they agree by construction — a canonical never points
at a slash-less URL that then needs a redirect to reach the file that
actually exists.

Cloudflare Pages serves the directory-style output correctly with no
redirect rules of its own: a request for `/thanks` resolves to
`dist/thanks/index.html` the same way a request for `/thanks/` does. The
guarantee here isn't about avoiding a 404 — it's about avoiding a needless
redirect hop and, more importantly, a mismatch between what a page's own
canonical tag claims and what the sitemap advertises, which is the kind of
inconsistency crawlers penalize quietly rather than erroring on.

## Any other static host

Netlify, Vercel, GitHub Pages, or a plain object-storage bucket behind a CDN
all work the same way: run `npm run build`, upload the contents of `dist/`,
done. The only host-specific settings are the build command and output
directory above — there's no server runtime to configure because there
isn't one.
