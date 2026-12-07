import { describe, expect, it } from 'vitest';
import { COPY_EN } from './copy.en';
import { COPY_ES } from './copy.es';
import { copyFor } from './copy';

describe('copy', () => {
  it('returns Spanish for es', () => {
    expect(copyFor('es').hero.title).toBe(COPY_ES.hero.title);
  });

  it('returns English for en', () => {
    expect(copyFor('en').hero.title).toBe(COPY_EN.hero.title);
  });

  it('has the same number of team members in both locales', () => {
    expect(COPY_ES.team.members).toHaveLength(COPY_EN.team.members.length);
  });

  it('has the same number of testimonials in both locales', () => {
    expect(COPY_ES.trust.quotes).toHaveLength(COPY_EN.trust.quotes.length);
  });

  it('keeps headshot paths locale-invariant', () => {
    expect(COPY_ES.team.members.map((m) => m.image)).toEqual(COPY_EN.team.members.map((m) => m.image));
  });

  it('ships the contact disclaimer in both locales', () => {
    expect(COPY_EN.contact.disclaimer.length).toBeGreaterThan(0);
    expect(COPY_ES.contact.disclaimer.length).toBeGreaterThan(0);
  });

  it('ships the demo notice in both locales', () => {
    expect(COPY_EN.thanks.demoNotice.label.length).toBeGreaterThan(0);
    expect(COPY_EN.thanks.demoNotice.body.length).toBeGreaterThan(0);
    expect(COPY_ES.thanks.demoNotice.label.length).toBeGreaterThan(0);
    expect(COPY_ES.thanks.demoNotice.body.length).toBeGreaterThan(0);
  });

  it('ships the demo banner in both locales', () => {
    expect(COPY_EN.demoBanner.body.length).toBeGreaterThan(0);
    expect(COPY_EN.demoBanner.cta.length).toBeGreaterThan(0);
    expect(COPY_ES.demoBanner.body.length).toBeGreaterThan(0);
    expect(COPY_ES.demoBanner.cta.length).toBeGreaterThan(0);
  });

  // A keyword tripwire, not a register checker: it only catches literal "tú"
  // and "tu" before three specific nouns. It misses "tus", "te", "ti",
  // "contigo", and any informal conjugation ("tienes" vs "tiene", "envía"
  // vs "envíe"). Treat a pass here as "no obvious tuteo slipped in", not as
  // proof the copy is formal throughout.
  it('flags the literal "tú"/"tu" keywords, as a lightweight tripwire', () => {
    const flat = JSON.stringify(COPY_ES);
    expect(flat).not.toMatch(/\btú\b|\btu\s+(caso|correo|nombre)\b/i);
  });
});
