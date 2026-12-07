import { beforeEach, describe, expect, it, vi } from 'vitest';
import { isDemoSiteUrl } from './site';

describe('isDemoSiteUrl', () => {
  it('is true for the shipped demo domain', () => {
    expect(isDemoSiteUrl(new URL('https://despacho.bravelytech.com'))).toBe(true);
  });

  it('is false for a buyer domain', () => {
    expect(isDemoSiteUrl(new URL('https://alvarezroure.com'))).toBe(false);
  });

  it('is not fooled by the demo hostname appearing as a subdomain', () => {
    expect(isDemoSiteUrl(new URL('https://despacho.bravelytech.com.evil.example'))).toBe(false);
  });
});

// warnIfDemoSiteUrl tracks "have I already warned" in module-scope state, so
// each test needs a fresh module instance rather than the shared import above.
describe('warnIfDemoSiteUrl', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('warns on the demo domain, naming the file', async () => {
    const { warnIfDemoSiteUrl } = await import('./site');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    warnIfDemoSiteUrl(new URL('https://despacho.bravelytech.com'));
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('astro.config.mjs'));
    warn.mockRestore();
  });

  it('warns only once across multiple calls in the same build', async () => {
    const { warnIfDemoSiteUrl } = await import('./site');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    warnIfDemoSiteUrl(new URL('https://despacho.bravelytech.com'));
    warnIfDemoSiteUrl(new URL('https://despacho.bravelytech.com'));
    warnIfDemoSiteUrl(new URL('https://despacho.bravelytech.com'));
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  it('stays silent for a buyer domain', async () => {
    const { warnIfDemoSiteUrl } = await import('./site');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    warnIfDemoSiteUrl(new URL('https://alvarezroure.com'));
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });
});
