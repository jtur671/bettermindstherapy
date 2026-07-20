# Bilingual (Spanish) care signaling — design

**Date:** 2026-07-20
**Status:** Approved, not yet implemented

## Background

bettermindsfl.com currently carries **zero** language signals. Neither `index.html` nor `privacy.html`
contains the word "Spanish", "español", or "bilingual"; both are `<html lang="en">`; and none of the
Front Desk widget's eight FAQ chips touches language. This is notable for a practice serving the
West Park / Miami–Fort Lauderdale area.

The practice owner has confirmed that **Stephanie Alvarez is fluent and conducts full psychiatric
visits in Spanish** — not merely conversational. Every claim in this design rests on that confirmation.
If it ever stops being true, every change here must be reverted, because a Spanish-speaking patient who
books expecting to be understood during a psychiatric evaluation and hits a language barrier has lost
the visit they paid for.

Note that the Google Business Profile's "Identifies as Latino-owned" attribute is about **ownership**,
not language capability. It is not evidence for any claim made here and must not be cited as such.

### The Spanish review is a duplicate

WebMD review #10 (Spanish) and review #9 (English) are dated the same day (June 15 2026) and share the
same three beats in the same order — first appointment / felt heard without judgment, treatment plan
that worked, professional but warm. They are almost certainly one patient's review in two languages.

**The English version is already card 2 on the homepage.** Adding the Spanish version as a fourth card
would display one testimonial twice as two apparently independent reviews, inflating apparent volume.
This design therefore *replaces* card 2 rather than adding to the grid.

### The "Dra." problem

The Spanish review opens `La Dra. Alvarez es increíble.` Spanish-speaking patients colloquially address
any clinician as "doctor/doctora," so this is innocent patient usage. But Stephanie is a PMHNP, not a
physician, and republishing "Dra." as marketing copy on her own site is a different act from that text
sitting on a third-party review platform. Florida maintains title-protection rules for healthcare
practitioners.

Resolution: **quote from the second sentence onward.** No words are altered, no ellipsis is needed, the
title never appears, and the resulting pull-quote is stronger — the dropped sentence was a generic
opener.

## Goals

1. A Spanish-speaking visitor learns within one screen that they can be seen in their language.
2. Bilingual capability is *demonstrated* (a patient's own Spanish words) as well as stated.
3. Nothing on the page overstates what the practice delivers.

## Non-goals

- **No full Spanish landing page and no page-level translation.** Explicitly declined, twice — once for
  the full mirror and again for a lean evergreen Spanish page. A half-translated site is worse than an
  honest English one with clear Spanish availability: every future copy edit would need doing twice, and
  the Spanish half silently rots when it isn't.
- **Consequence, accepted knowingly:** without a Spanish page the site will not rank for
  Spanish-language searches. The metadata in §5 improves how Google *understands* the practice; it does
  not make it *findable* to someone searching in Spanish. Everything here reaches people already on the
  site. Revisit if Spanish-search traffic becomes a goal.
- No `hreflang` tags. They mark up alternate-language versions of a page, and there is no Spanish page
  for them to point at. Adding them without one would be meaningless at best and confusing to crawlers
  at worst.
- No new CSS, components, or sections. Every change lands in existing structure.
- No change to `privacy.html`.
- No claim sourced from the Google "Latino-owned" attribute.

---

## Changes

All five are in `index.html`.

### 1. Hero trust line

Add a third `<span>` to `.hero .mini-trust`, matching its two existing siblings (checkmark SVG + text):

> ✓ Se habla español · Consultas completas en español

`.mini-trust` is `display:flex; flex-direction:column` (`index.html:175`), so a third item requires no
CSS change.

**On the wording:** "Se habla español" alone is the standard phrase but is widely used as boilerplate
meaning *someone* at the practice speaks Spanish — often front-desk staff, not the clinician. "Consultas
completas en español" states that the visit itself happens in Spanish, which is the differentiating and
accurate claim here.

### 2. Review card 2 → Spanish

Replace the English testimonial in the second `.review-card` with the Spanish review, quoted from its
second sentence:

```
Desde la primera cita me sentí escuchada y comprendida, sin juicios. Me ayudó a entender lo que
estaba pasando con mi salud mental y encontramos un plan de tratamiento que realmente ha funcionado.
Es muy profesional pero también muy humana.
```

Verbatim from WebMD with no words altered. The `<blockquote>` carries `lang="es"`. The `<figcaption>`
stays `<b>WebMD</b> · Jun 2026` and the `rc-badge` "Verified patient" label is unchanged — both remain
accurate, and WebMD does not publish reviewer names.

Grid stays at three cards. Cards 1 and 3 are untouched.

### 3. Front Desk chip

Add a ninth entry to the `FD_QA` object (`index.html:1052`) keyed `espanol`, plus a matching
`.fd-chip` button with `data-q="espanol"`.

- Chip label: `¿Hablan español?`
- Answer: `Sí. Stephanie es bilingüe y atiende consultas completas en español — evaluación
  psiquiátrica, manejo de medicamentos y terapia. No necesita intérprete ni traer a un familiar
  para traducir.`

Answering a "do you speak Spanish" question in English would undercut the answer. The chip button and
the answer element both carry `lang="es"`.

The final sentence is deliberate. Spanish-speaking patients routinely bring an adult child or relative
to interpret at medical appointments — which in psychiatry means discussing depression, trauma, or
suicidal thoughts in front of family. Naming that explicitly tells a patient something the generic
phrase "se habla español" does not.

### 4. Bio sentence

One sentence appended to the about section's second paragraph (`index.html:603`), which already speaks
to bringing care "to the Miami–Fort Lauderdale community and beyond." Bilingual capability belongs
beside that claim, in Stephanie's own first-person voice:

> I see patients in both English and Spanish — being able to describe what you're feeling in your own
> language is often the difference between being treated and being understood.

This stays in English because the surrounding paragraph is English and the voice is continuous; the
Spanish-language proof points are the hero line, the Front Desk answer, and the review card.

---

### 5. Language metadata and structured data

**What this achieves, stated plainly:** it helps Google understand that the practice serves Spanish
speakers, which can affect local-pack and knowledge-panel presentation. **It will not make the site rank
for Spanish-language queries.** Google ranks pages, and an English page does not rank for
"psiquiatra en español Miami" regardless of attached markup. Ranking for Spanish searches requires a
Spanish page, which was considered and explicitly declined in favour of avoiding maintenance debt. This
section must not be described anywhere as "fixing Spanish SEO" — it is a partial measure, chosen
knowingly.

`index.html` currently has **no JSON-LD at all** (`grep -c 'application/ld+json'` returns 0), so this
also closes a site-wide structured-data gap, not just a language one.

Add one `<script type="application/ld+json">` block to `<head>`:

- `@type: MedicalBusiness` — the correct type. `Physician` is wrong: Stephanie is a PMHNP, not a
  physician, and the same title-accuracy reasoning that governs the review quote applies to markup.
- `knowsLanguage: ["en", "es"]` on the business. **Verified against schema.org:** `knowsLanguage` is
  valid on `Organization`, and `MedicalBusiness` inherits from `LocalBusiness` → `Organization`.
- `contactPoint` (a `ContactPoint`) carrying `availableLanguage: ["English", "Spanish"]`.
  **`availableLanguage` must go here, not on the business.** Verified against schema.org: its
  `domainIncludes` is `ContactPoint`, `Course`, `LodgingBusiness`, `ServiceChannel`, and
  `TouristAttraction` only. Placing it directly on `MedicalBusiness` — the obvious guess — is invalid.
- `founder`: a `Person` for Stephanie Alvarez with `knowsLanguage: ["en", "es"]` and her credentials.
- Plus `name`, `url`, `telephone`, `areaServed` (Florida), and `medicalSpecialty: Psychiatric`.

**Explicitly excluded: `aggregateRating`.** The 5.0/27 figure is tempting to mark up, but Google's
structured-data policy restricts self-serving review markup, and these reviews were collected on
third-party platforms (WebMD, Google) rather than on this site. Marking them up here risks a manual
action against the whole domain — a large downside for a rich-result star that may not render anyway.

Also add to the existing Open Graph block (`index.html:13-15`):

```html
<meta property="og:locale" content="en_US">
<meta property="og:locale:alternate" content="es_ES">
```

**Not doing:** adding Spanish keywords to the existing English `<meta name="description">`. Google
displays that text in results, so mixing languages degrades it for English searchers while doing
little for Spanish ones. `<meta name="keywords">` is likewise not used — Google has ignored it for
years.

## Accessibility

Every Spanish-language element gets `lang="es"`. Without it a screen reader pronounces Spanish words
using English phonetics, which is unintelligible to a blind Spanish-speaking visitor. It is also the
signal search engines use to recognize Spanish-language content, so the attribute does SEO work too.

The document stays `<html lang="en">`. English remains the primary language, and per-element `lang` is
precisely the mechanism HTML provides for inline foreign-language content. Changing the document
language would be wrong and would mis-announce the entire page.

## Verification

Automated checks are weaker here than on previous work, and the plan must say so rather than imply
false confidence:

- `grep` can confirm the Spanish strings shipped, that `lang="es"` is present on each Spanish element,
  that the document remains `lang="en"`, that the review grid still holds exactly three cards, and that
  `La Dra.` appears nowhere.
- The JSON-LD must be validated, not eyeballed. Two checks: `python3 -c "import json,sys; ..."` to
  confirm the block parses as JSON at all, and Google's Rich Results Test or the Schema.org validator
  for type/property correctness. A silently malformed block is worse than none — it can suppress
  understanding of the whole page.
- Confirm `aggregateRating` appears nowhere in the JSON-LD. This is a policy check, not a syntax one,
  and a grep for it should return 0.
- **No automated check can confirm the Spanish reads naturally, or that the review is quoted
  faithfully.** That requires a human who reads Spanish. Stephanie should review the Spanish copy before
  this goes live — it is her voice and her patient's words.

This human review is a required gate, not a suggestion. The implementation plan must not treat the
change as verified until it has happened.

## Maintenance note

The Spanish review is hand-placed, like every other quote on the page. If the patient edits or removes
it from WebMD, the site keeps showing it with no signal. Re-check it whenever the review counts are
re-verified — `docs/superpowers/specs/2026-07-20-google-reviews-design.md` carries the same staleness
caveat for the rating figures, and both should be checked in one pass.
