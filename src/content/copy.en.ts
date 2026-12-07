import type { NavKey } from '../config/site';

export const COPY_EN = {
  nav: {
    services: 'Services',
    team: 'Attorneys',
    trust: 'Recognition',
    contact: 'Contact',
  } satisfies Record<NavKey, string>,
  localeSwitch: { label: 'Ver en español' },
  skipLink: { label: 'Skip to content' },
  demoBanner: {
    body: 'Template demo. Alvarez & Roure is a fictional firm.',
    cta: 'Bravely Templates',
  },
  hero: {
    credential: 'Bar-admitted · Immigration law · Families and employers since 2009',
    title: 'Immigration counsel, in your language.',
    body: 'Seventeen years representing families and employers before USCIS and the immigration courts.',
    cta: 'Request a consultation',
  },
  services: { title: 'Practice areas', body: 'Focused work in the matters we handle every week.' },
  team: {
    title: 'Attorneys',
    body: 'You will work with one of us directly, not a case manager.',
    members: [
      {
        name: 'Daniela Alvarez',
        role: 'Founding partner',
        bio: 'Represents families in consular processing and adjustment of status.',
        image: '/team/alvarez.jpg',
        alt: 'Daniela Alvarez, founding partner',
      },
      {
        name: 'Tomás Roure',
        role: 'Partner',
        bio: 'Handles employment-based petitions and removal defense.',
        image: '/team/roure.jpg',
        alt: 'Tomás Roure, partner',
      },
    ],
  },
  trust: {
    title: 'Recognition',
    logoAlts: ["Immigration lawyers' association", 'State bar association', 'Peer-recognition award'],
    quotes: [
      { quote: 'They explained every step in Spanish, then filed in English. My mother is here now.', name: 'R. Medina', detail: 'Family petition' },
      { quote: 'Our H-1B transfers have gone through without a single RFE.', name: 'K. Osei', detail: 'Employer client' },
    ],
  },
  contact: {
    title: 'Request a consultation',
    body: 'Tell us how to reach you and what the matter concerns. We reply within one business day.',
    labels: { name: 'Full name', email: 'Email', phone: 'Phone (optional)', topic: 'Matter', message: 'Brief description' },
    messageHint: 'A sentence or two is enough — please do not include case details, documents, or medical information here.',
    // Ships enabled. See docs/compliance.md before removing it.
    disclaimer:
      'Submitting this form does not create an attorney-client relationship. Please do not send confidential or time-sensitive information until we have confirmed representation.',
    submit: 'Send',
    topicPlaceholder: 'Select a matter',
  },
  thanks: {
    title: 'Thank you — we have your message.',
    body: 'We reply within one business day. If your matter is urgent, call the office.',
    back: 'Back to home',
    demoNotice: {
      label: 'Template notice',
      body: "This form is in demo mode: nothing was sent and no message reached anyone. Set intake.action in src/config/site.ts to your provider's endpoint — see docs/integrations.md.",
    },
  },
  notFound: { title: 'Page not found', body: 'That page does not exist.', back: 'Back to home' },
  footer: { rights: 'All rights reserved.', attorneyAdvertising: 'Attorney advertising. Prior results do not guarantee a similar outcome.' },
  meta: {
    title: 'Alvarez & Roure — Immigration counsel in English and Spanish',
    description: 'Florida immigration firm representing families and employers before USCIS and the immigration courts.',
  },
};

export type SiteCopy = typeof COPY_EN;
