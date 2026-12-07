# Intake form providers

The intake form (`src/components/IntakeForm.astro`) is a plain `<form method="POST">` — there's no JavaScript anywhere in this template, so there's
no `fetch` call and no CORS behavior to work around. The provider's endpoint
receives a normal browser form submission, exactly as if you'd typed the URL
into a form's `action` attribute in 1998. Every provider below accepts that.

`src/config/site.ts` exports a single `SITE.intake` block — `action`,
`method`, `fields` (which of your five inputs maps to which field name the
provider expects), and an optional `hidden` map of extra fields the provider
needs. `IntakeForm.astro` renders `hidden` as real `<input type="hidden">`
elements, so a provider that needs an API key or a form ID gets it on every
submission, JS or no JS — there's no other code path here to keep in sync.

Provider dashboards change their own UI faster than any doc can track. Treat
the shape below — the `action` pattern, the method, the field names — as the
contract, and get the actual form ID or key from your own account rather
than trusting an ID pasted into documentation.

## Demo mode

`action: 'demo'` is what ships. In demo mode `IntakeForm.astro` switches the
form to `method="GET"` and points `action` at `/thanks/` (`/es/gracias/` in
Spanish) instead of a provider — no network request leaves the browser, and
submitting lands you on the thanks page so you can see the whole flow before
you've picked a provider.

Demo mode also **omits the `name` attribute on all five fields**. That's not
an oversight. `GET` serializes named fields into the URL's query string —
and a static host has no way to accept the `POST` this form would otherwise
send to `/thanks/`, so `GET` is the only option available for a page that
stays on your own site. Without stripping the names, every visitor's name,
email, phone, and message would land in the browser's address bar and
history, in your web server's access logs, and in any analytics tool that
records full URLs — on a template you might deploy publicly before
wiring a real provider. Native validation (`required`, `type="email"`,
`maxlength`) still runs against the unnamed fields; only the *value* stops
being submitted anywhere.

Switch `action` to a real provider before launch. `assertIntakeConfig()` in
`src/lib/intake.ts` runs at build time and fails loudly if you don't:

- an **empty** `action` throws `intake.action is empty`
- a value still containing `YOUR_`, `PLACEHOLDER`, or `CHANGEME` throws
  `intake.action is still a placeholder`
- anything that isn't `https://` throws `intake.action must use https`,
  because a plain `http://` endpoint sends every enquiry — name, email,
  case topic — in the clear

`'demo'` itself is exempt from all three checks; it's the shipped default,
not a forgotten placeholder.

## Formspree

```ts
intake: {
  action: 'https://formspree.io/f/YOUR_FORM_ID',
  method: 'POST',
  fields: { name: 'name', email: 'email', phone: 'phone', topic: 'topic', message: 'message' },
  hidden: {},
},
```

Account needed: yes, free — create a form in the Formspree dashboard to get
`YOUR_FORM_ID`. Free tier: yes, with a monthly submission cap (check
Formspree's current pricing page for the number, since it's the kind of
detail a provider changes without notice). Field names are conventional, not
fixed — Formspree accepts whatever names you send and forwards them as
submitted, though it treats a field literally named `email` as the
reply-to address on the notification it sends you. No hidden field is
required for basic operation; Formspree's own docs cover optional ones
(like a custom `_subject`) if you want them.

## Web3Forms

```ts
intake: {
  action: 'https://api.web3forms.com/submit',
  method: 'POST',
  fields: { name: 'name', email: 'email', phone: 'phone', topic: 'topic', message: 'message' },
  hidden: { access_key: 'YOUR_ACCESS_KEY' },
},
```

Account needed: no account/login — you submit your email on web3forms.com
and they email you an access key, which is the `YOUR_ACCESS_KEY` hidden
field above. Free tier: yes; Web3Forms is built around a free tier with a
paid tier for higher volume — check their site for the current submission
limit rather than trusting a number here. The `access_key` hidden field is
not optional: without it Web3Forms rejects the submission outright. Field
names are flexible beyond that; `name`, `email`, and `message` are
conventional but not required literally.

## Basin

```ts
intake: {
  action: 'https://usebasin.com/f/YOUR_FORM_ID',
  method: 'POST',
  fields: { name: 'name', email: 'email', phone: 'phone', topic: 'topic', message: 'message' },
  hidden: {},
},
```

Account needed: yes — create a form in the Basin (usebasin.com) dashboard to
get `YOUR_FORM_ID`. Free tier: yes, with a low monthly submission cap aimed
at trying the service rather than running production traffic on it long
term; confirm the current number on their pricing page before committing to
it for a launch. No hidden field is required for a basic POST; Basin's own
docs cover optional ones (spam filtering, redirect URLs) if you want finer
control. I have not personally re-verified Basin's endpoint shape against a
live account while writing this — the `usebasin.com/f/{id}` pattern is
consistent with their published documentation, but confirm your form's
actual endpoint from your own dashboard before relying on it.

## Getform

```ts
intake: {
  action: 'https://getform.io/f/YOUR_FORM_ID',
  method: 'POST',
  fields: { name: 'name', email: 'email', phone: 'phone', topic: 'topic', message: 'message' },
  hidden: {},
},
```

Account needed: yes — create an endpoint in the Getform dashboard to get
`YOUR_FORM_ID`. Free tier: yes, with a low monthly submission cap; check
their current pricing page for the number. No hidden field is required for
a basic POST. As with Basin, I have not re-verified this endpoint shape
against a live Getform account — the `getform.io/f/{id}` pattern matches
their published docs, but confirm the exact endpoint from your own
dashboard before launch.

## A note on all four

None of these require a hidden field for basic operation except Web3Forms'
`access_key`. All four give you the submitted data as an email notification,
a dashboard, or both — none of them are a mailing list or CRM. If you want
enquiries routed somewhere beyond an inbox (a CRM, a Slack channel), that's
configuration on the provider's side, not something this template needs to
know about; the form only needs a URL, a method, and field names that match
what the provider expects.

## The honeypot field

`IntakeForm.astro` renders an off-screen text input — out of the tab order
(`tabindex="-1"`), `aria-hidden`, `autocomplete="off"` — on the theory that a
bot filling in every input will fill that one too, while a human never
reaches it to fill in by accident. Its name comes from `SITE.intake
.honeypotField` in `src/config/site.ts`, shipped as `_gotcha`.

A honeypot only does something if your provider recognizes its name as one.
Get the name wrong and the field isn't suppressed — it's forwarded like any
other input, arriving in your notification email as a field that's always
blank, because a human never reaches it to fill in. That's a real defect,
not a cosmetic one: it's how this setting was found — a test enquiry
notifications each carried an empty "Company" row because the shipped
default (`company`, before this setting existed) matched no provider's
convention.

`_gotcha` is the shipped default because it's the one name shared by more
than one provider documented above:

- **Formspree** — `_gotcha` (their own convention; documented).
- **Basin** — `_gotcha` by default, renameable under Form → Settings →
  Spam.
- **Getform** — `_gotcha` by default, also renameable in the dashboard.
- **Web3Forms** — does **not** use `_gotcha` or any text-field convention.
  Its honeypot is a *checkbox* named `botcheck`
  (`<input type="checkbox" name="botcheck">`), a different shape entirely —
  a bot fills a text field with content, but a checkbox is either checked
  or not, and Web3Forms' server logic keys off that boolean, not off
  finding a name it recognizes. Setting `honeypotField` to `'botcheck'`
  does not reproduce this: `IntakeForm.astro`'s honeypot stays a text
  input, and Web3Forms doesn't treat a text field named `botcheck` as its
  checkbox honeypot. There is no way to give Web3Forms a working honeypot
  through this setting — the field is filtered out only by upgrading to
  their paid captcha integrations, or by accepting that it's forwarded
  (empty, on every legitimate submission) like any other unrecognized
  field.

If your provider isn't one of the four above, or you're not sure which
convention it follows, check their spam-filtering docs before you rely on
this — a name this file doesn't list is exactly the situation that produced
the empty "Company" row in the first place.

## After you wire a provider

Demo mode's `action` points at `/thanks/` (`/es/gracias/`), so submitting
the form keeps a visitor on your own site. A real provider doesn't work
that way: the browser POSTs to the provider's endpoint, and the provider —
not this template — decides what the visitor sees next. Left unconfigured,
that's the provider's own generic confirmation page, not
`src/pages/thanks.astro` or `src/pages/es/gracias.astro`. Both of those
routes still exist, still build, and still appear in `sitemap-index.xml` —
they just stop being reachable through the form once `action` is a real
endpoint. Nothing breaks;
they simply become pages nobody's flow leads to.

Most providers let you send visitors somewhere of your choosing instead of
their default page, via a hidden field. Set `SITE.intake.redirectField` in
`src/config/site.ts` to the field name your provider expects:

- **Formspree** — `_next`
- **Web3Forms** — `redirect`
- **Basin** and **Getform** — as noted above, I have not personally
  re-verified either provider's endpoint shape against a live account, and
  that caveat extends to their redirect field names too. Don't guess a field
  name for either from this document; confirm the current one in your own
  dashboard before wiring it.

```ts
redirectField: '_next',
```

Unlike the rest of `hidden`, you only supply the field *name* —
`IntakeForm.astro` computes the value itself, at build time, once per
locale. `SITE.intake.hidden` is one config object rendered identically on
both `/` and `/es/`, so a URL set there could only ever be one value for
both locales; naming the field instead lets the template resolve
`/thanks/` for the English form and `/es/gracias/` for the Spanish one
against `astro.config.mjs`'s `site`, so each visitor's confirmation matches
the language they filled the form in. That's the whole reason
`redirectField` exists as a separate setting rather than one more entry in
`hidden` — on a template whose pitch is that Spanish isn't a bolted-on
translation, sending a Spanish submission to an English confirmation page
would undercut it at the one moment that matters most.

This is why getting `site` right in `astro.config.mjs` matters here too,
not just for SEO: the redirect URL is built from it. Leave `site` at
`https://despacho.bravelytech.com` (the shipped default — see
`docs/deploy.md`) and a wired provider will redirect real visitors to the
template author's demo domain instead of your own site.

Leave `redirectField` empty — the shipped default — and nothing changes
from today: no redirect field is sent, and the visitor lands on whatever
confirmation page the provider shows by default. That remains a completely
valid choice if you'd rather not rely on this. A `redirectField` set while
`action` is still `'demo'` fails the build (`assertIntakeConfig` in
`src/lib/intake.ts`): demo mode never reaches a provider, so there's
nothing to redirect from — wire `action` first. A `redirectField` that
names a key already present in `hidden` also fails the build, since
`IntakeForm.astro` would otherwise render two hidden inputs with the same
name and which value a provider reads becomes unpredictable.
