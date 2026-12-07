import { beforeEach, describe, expect, it, vi } from 'vitest';
import { assertIntakeConfig, isDemoIntake, type IntakeConfig } from './intake';

const config = (
  action: string,
  overrides: Partial<Pick<IntakeConfig, 'hidden' | 'redirectField' | 'honeypotField'>> = {},
): IntakeConfig => ({
  action,
  method: 'POST',
  fields: { name: 'name', email: 'email', phone: 'phone', topic: 'topic', message: 'message' },
  hidden: overrides.hidden ?? {},
  redirectField: overrides.redirectField ?? '',
  honeypotField: overrides.honeypotField ?? '_gotcha',
});

describe('isDemoIntake', () => {
  it('is true for the demo sentinel', () => {
    expect(isDemoIntake(config('demo'))).toBe(true);
  });

  it('is false for a real endpoint', () => {
    expect(isDemoIntake(config('https://formspree.io/f/abc123'))).toBe(false);
  });
});

describe('assertIntakeConfig', () => {
  it('accepts the demo sentinel', () => {
    expect(() => assertIntakeConfig(config('demo'))).not.toThrow();
  });

  it('accepts an https endpoint', () => {
    expect(() => assertIntakeConfig(config('https://api.web3forms.com/submit'))).not.toThrow();
  });

  it('rejects an empty action', () => {
    expect(() => assertIntakeConfig(config(''))).toThrow('intake.action');
  });

  it('rejects a whitespace-only action', () => {
    expect(() => assertIntakeConfig(config('   '))).toThrow('intake.action is empty');
  });

  it('rejects an unresolved placeholder', () => {
    expect(() => assertIntakeConfig(config('YOUR_ENDPOINT_HERE'))).toThrow('placeholder');
  });

  it('rejects a non-https endpoint, which would leak submissions', () => {
    expect(() => assertIntakeConfig(config('http://example.com/f'))).toThrow('https');
  });

  it('accepts a redirectField alongside a real endpoint', () => {
    expect(() =>
      assertIntakeConfig(config('https://api.web3forms.com/submit', { redirectField: 'redirect' })),
    ).not.toThrow();
  });

  it('rejects a redirectField set while action is still demo', () => {
    expect(() => assertIntakeConfig(config('demo', { redirectField: 'redirect' }))).toThrow(
      'intake.redirectField',
    );
  });

  it('rejects a redirectField that duplicates a key already in hidden', () => {
    expect(() =>
      assertIntakeConfig(
        config('https://api.web3forms.com/submit', {
          redirectField: 'redirect',
          hidden: { redirect: 'https://example.com/already-here' },
        }),
      ),
    ).toThrow('duplicates a key already in intake.hidden');
  });

  it('rejects an empty honeypotField, even in demo mode', () => {
    expect(() => assertIntakeConfig(config('demo', { honeypotField: '' }))).toThrow(
      'intake.honeypotField is empty',
    );
  });

  it('rejects a whitespace-only honeypotField', () => {
    expect(() => assertIntakeConfig(config('demo', { honeypotField: '   ' }))).toThrow(
      'intake.honeypotField is empty',
    );
  });

  it('rejects a honeypotField that duplicates a key already in hidden', () => {
    expect(() =>
      assertIntakeConfig(
        config('https://api.web3forms.com/submit', {
          honeypotField: 'access_key',
          hidden: { access_key: 'abc123' },
        }),
      ),
    ).toThrow('duplicates another field name');
  });

  it('rejects a honeypotField that duplicates one of the five intake fields', () => {
    expect(() =>
      assertIntakeConfig(config('https://api.web3forms.com/submit', { honeypotField: 'email' })),
    ).toThrow('duplicates another field name');
  });

  it('rejects a honeypotField that duplicates redirectField', () => {
    expect(() =>
      assertIntakeConfig(
        config('https://api.web3forms.com/submit', {
          honeypotField: 'redirect',
          redirectField: 'redirect',
        }),
      ),
    ).toThrow('duplicates another field name');
  });

  it('accepts the shipped honeypotField default alongside a real endpoint', () => {
    expect(() =>
      assertIntakeConfig(config('https://api.web3forms.com/submit')),
    ).not.toThrow();
  });
});

// warnIfDemoIntake tracks "have I already warned" in module-scope state, so
// each test needs a fresh module instance rather than the shared import above.
describe('warnIfDemoIntake', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('warns on the demo sentinel, naming the file', async () => {
    const { warnIfDemoIntake } = await import('./intake');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    warnIfDemoIntake(config('demo'));
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('src/config/site.ts'));
    warn.mockRestore();
  });

  it('warns only once across multiple calls in the same build', async () => {
    const { warnIfDemoIntake } = await import('./intake');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    warnIfDemoIntake(config('demo'));
    warnIfDemoIntake(config('demo'));
    warnIfDemoIntake(config('demo'));
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  it('stays silent for a real endpoint', async () => {
    const { warnIfDemoIntake } = await import('./intake');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    warnIfDemoIntake(config('https://formspree.io/f/abc123'));
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });
});
