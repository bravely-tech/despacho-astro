# Compliance

This is not legal advice, and it isn't trying to be. It's four points, stated
plainly, about what the intake form on this template is safe to collect and
what it isn't — because the people buying a professional-services template
are disproportionately likely to be the people this matters most for: a law
firm, a clinic, a consultancy handling something sensitive.

## What the form is

**This is a contact form, not an intake system.** It collects a name, a way
to reach someone, and a one-line topic, and it hands that to whichever
provider you've wired it to (`docs/integrations.md`). It does not encrypt
anything beyond whatever transport security your provider gives you, it
does not have an audit log, and it is not built to any regulatory standard.
Treat it as the front door, not the file room.

**Generic form relays do not sign BAAs. This template is not
HIPAA-eligible.** Formspree, Web3Forms, Basin, and Getform are general-
purpose form backends. None of the four sign a Business Associate Agreement
as a matter of course, and without one, routing protected health information
through them is a HIPAA problem regardless of how careful your copy is. A
clinic using this template to let visitors describe symptoms, diagnoses, or
treatment history in the message field has a compliance problem, not a
theoretical risk.

**For a firm, unsolicited case detail before an engagement letter is its own
issue.** A prospective client who types the specifics of their matter into a
web form before you've run a conflicts check and before representation is
confirmed can create a confidentiality obligation and a conflict-of-interest
exposure you didn't ask for and can't fully undo by declining the case. The
safest posture is to not invite that detail in the first place.

**What the form should collect: name, contact, and topic.** That's what the
five fields are — name, email, phone, a topic drawn from your services list,
and a message field short enough to discourage an essay. Anything beyond
that — medical history, financial specifics, the full story of the matter —
belongs in a compliant channel you control after the relationship is
established: a secure client portal, a phone call, an encrypted email
thread, whatever your practice already uses for privileged or protected
information. This form's job is to start that conversation, not to hold it.

## The disclaimer

Both locales ship a disclaimer string, enabled by default, rendered directly
above the submit button:

- `src/content/copy.en.ts` → `contact.disclaimer`
- `src/content/copy.es.ts` → `contact.disclaimer`

In the demo copy it reads: "Submitting this form does not create an
attorney-client relationship. Please do not send confidential or
time-sensitive information until we have confirmed representation." Adapt
the wording to your practice — a clinic's equivalent is about not sending
symptoms or records before a provider relationship exists — but the
function is the same: it tells a visitor, at the point of submission, that
this isn't yet a protected or confidential channel.

It's read by assistive technology as part of the submit button's accessible
description, not just placed visually nearby — a screen-reader user tabbing
to the submit button hears it too, not only a sighted visitor who sees it
sitting above the button.

You can delete it. The build itself doesn't enforce that this string stays
non-empty — but `src/content/copy.test.ts` does: it asserts both locales'
disclaimers are non-empty, so deleting the wording and leaving that test in
place gets you a red test, not a silent gap. But removing it is a choice
with consequences, not a cosmetic edit — it's the one thing in this
template standing between a visitor and the assumption that a web form is a
confidential or protected channel the moment they hit submit. If you remove
it, you're taking on that gap yourself.

The `message` field's `maxlength="600"` and its helper text ("please do not
include case details, documents, or medical information here") exist for
the same reason, in the same direction: a short field with a text hint
steering away from case detail is a small, consistent nudge against the
exact failure mode described above. Loosening the limit or dropping the
hint reopens that gap the same way removing the disclaimer does.

## The trust logos

`public/trust/aila.svg`, `fl-bar.svg`, and `superlawyers.svg` are generic
placeholder marks — a circle, a rounded rectangle, a diamond, none of them
an actual organization's logo artwork. They exist to show where recognition
logos go and how they lay out, not to imply membership or endorsement from
any real body. Before launch, either replace them with real logos you are
genuinely entitled to display — because you hold the membership, bar
admission, or award being cited — or remove the section (`src/components/TrustSignals.astro`) entirely. Do not substitute a real organization's logo
artwork you aren't entitled to use; that's a trademark problem independent
of anything else in this document.

## The last word

This document reflects the design intent behind the template's defaults —
it is not legal advice, and I'm not your lawyer or your compliance officer.
Requirements vary by jurisdiction, by practice area, and by what "the
matter" actually is. Your own bar association, licensing board, or
regulator has the final word on what you can collect through a web form and
how, not this file.
