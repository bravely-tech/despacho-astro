const DEMO_HOSTNAME = 'despacho.bravelytech.com';

// Detection only, not enforcement. despacho.bravelytech.com is the correct
// site value when this repo builds its own demo, and the wrong one once
// it's a buyer's unconfigured copy — the hostname alone can't tell those two
// cases apart, so this can only ever warn, never fail the build. A buyer's
// first `npm install && npm run build` has to succeed and show a working
// site before they've touched any config; that first run is the promise the
// six-file customization path sells.
export function isDemoSiteUrl(site: URL): boolean {
  return site.hostname === DEMO_HOSTNAME;
}

// SEO.astro calls this once per page, but the message is about the whole
// build, not any one route — five identical warnings interleaved with
// Astro's own route-by-route output reads as a bug, not a notice. This flag
// collapses that to a single, clearly separated warning per build.
let hasWarned = false;

// Runs at build time from SEO.astro, which every page renders through
// Base.astro. Prints to stderr rather than failing the build — see
// isDemoSiteUrl for why the hostname alone can only ever justify a warning.
export function warnIfDemoSiteUrl(site: URL): void {
  if (hasWarned || !isDemoSiteUrl(site)) return;
  hasWarned = true;
  console.warn(
    `\nwarning: site in astro.config.mjs is still "${DEMO_HOSTNAME}" — canonical URLs, ` +
      `hreflang alternates, and the sitemap will all point at the template author's demo ` +
      `domain until you change it.\n`,
  );
}
