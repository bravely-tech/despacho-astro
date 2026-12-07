export interface IntakeFields {
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
}

export interface IntakeConfig {
  action: string;
  method: 'POST';
  fields: IntakeFields;
  hidden: Record<string, string>;
  // Name of the hidden field the provider reads for its own post-submit
  // redirect (Web3Forms: 'redirect', Formspree: '_next'). Left empty, no such
  // field is rendered and the visitor lands on the provider's page — a valid,
  // documented choice. IntakeForm.astro computes the value per locale rather
  // than accepting one here, because the destination must differ by locale
  // and this config object doesn't know which locale is rendering.
  redirectField: string;
  // Name of the honeypot input IntakeForm.astro renders off-screen. Bots that
  // fill in every field fill this one too; a human never reaches it (it's
  // tabindex="-1" and aria-hidden). The name only matters to providers that
  // recognize it as a honeypot by convention — see docs/integrations.md for
  // which do, and for Web3Forms, whose convention is a checkbox rather than
  // a text field, which this setting cannot reproduce.
  honeypotField: string;
}

const DEMO = 'demo';

export function isDemoIntake(config: IntakeConfig): boolean {
  return config.action === DEMO;
}

// Runs at build time from IntakeForm.astro. A placeholder endpoint that reaches
// production silently drops every enquiry, which is worse than a build failure.
export function assertIntakeConfig(config: IntakeConfig): void {
  // Unlike the other checks below, this runs even in demo mode: the honeypot
  // renders unconditionally (see IntakeForm.astro), so a blank name would
  // ship a nameless input on the shipped default, not just a real deploy.
  if (!config.honeypotField.trim()) {
    throw new Error(
      'intake.honeypotField is empty — the honeypot input is always rendered, so it always ' +
        'needs a name. Set it to your provider\'s convention or leave the shipped default.',
    );
  }

  // Checked ahead of the demo early-return below: demo mode is otherwise
  // exempt from validation because it's the correct out-of-the-box state,
  // but a redirectField set while action is still 'demo' is neither — demo
  // never reaches a provider, so there is nothing to redirect from, and the
  // buyer most likely wired the field before switching the endpoint.
  if (config.redirectField.trim() && isDemoIntake(config)) {
    throw new Error(
      `intake.redirectField is set to "${config.redirectField}" but intake.action is still ` +
        '"demo" — demo mode never submits to a provider, so there is nothing to redirect from. ' +
        'Set intake.action first, or clear redirectField.',
    );
  }

  if (isDemoIntake(config)) return;

  // A buyer-supplied hidden entry and the auto-generated redirect field
  // would otherwise render two <input type="hidden"> elements with the same
  // name — which value a provider reads then depends on its own parsing,
  // not on anything this template controls.
  if (config.redirectField.trim() && config.redirectField in config.hidden) {
    throw new Error(
      `intake.redirectField ("${config.redirectField}") duplicates a key already in intake.hidden ` +
        '— IntakeForm would render two hidden inputs with the same name. Remove one.',
    );
  }

  // Same failure mode as above, one field wider: the honeypot's name must be
  // unique among every other input IntakeForm renders, or two inputs share a
  // name and the provider decides which value wins, not this template.
  const namedElsewhere = [
    ...Object.keys(config.hidden),
    ...Object.values(config.fields),
    ...(config.redirectField.trim() ? [config.redirectField] : []),
  ];
  if (namedElsewhere.includes(config.honeypotField)) {
    throw new Error(
      `intake.honeypotField ("${config.honeypotField}") duplicates another field name in ` +
        'intake — IntakeForm would render two inputs with the same name. Pick a name that ' +
        "isn't used elsewhere in intake.fields, intake.hidden, or intake.redirectField.",
    );
  }

  if (!config.action.trim()) {
    throw new Error('intake.action is empty — set it to "demo" or your form endpoint.');
  }
  if (/YOUR_|PLACEHOLDER|CHANGEME/i.test(config.action)) {
    throw new Error(`intake.action is still a placeholder: "${config.action}".`);
  }
  if (!config.action.startsWith('https://')) {
    throw new Error(
      `intake.action must use https — "${config.action}" would send enquiries in the clear.`,
    );
  }
}

// IntakeForm.astro calls this once per render, but the message is about the
// whole build, not any one page — see warnIfDemoSiteUrl in site.ts, which this
// mirrors. Demo mode is deliberately exempt from assertIntakeConfig (it's the
// correct out-of-the-box state), so this is the only build-time signal a buyer
// gets before a real deploy ships a form that reaches no one.
let hasWarned = false;

// Prints to stderr rather than failing the build: a fresh extract must
// `npm install && npm run build` and show a working site before any config is
// touched, and demo mode is how that happens.
export function warnIfDemoIntake(config: IntakeConfig): void {
  if (hasWarned || !isDemoIntake(config)) return;
  hasWarned = true;
  console.warn(
    '\nwarning: intake.action in src/config/site.ts is still "demo" — the contact form ' +
      'submits nowhere. Visitors land on the thanks page like it worked, but nothing is sent ' +
      'and no enquiry reaches you. Set intake.action to a provider endpoint before deploying — ' +
      'see docs/integrations.md.\n',
  );
}
