# Bilingual Care Signaling Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Signal and demonstrate that Stephanie Alvarez delivers full psychiatric care in Spanish, so a Spanish-speaking visitor knows within one screen they can be seen in their language.

**Architecture:** Five hand edits to a single static file, `index.html`. Every change lands in structure that already exists — no new CSS, no new components, no build step. The one JavaScript change adds optional language tagging to the existing Front Desk answer renderer.

**Tech Stack:** Static HTML5, inline CSS in `<style>`, vanilla JS in `<script>`. No framework, no package manager. Deployed by Netlify from GitHub `main`.

## Global Constraints

- **No new dependencies.** No `package.json`, no `netlify.toml`, no build step, no test runner. The repo stays static HTML + images.
- **No Spanish page, no page-level translation, no `hreflang`.** Declined twice. `hreflang` marks alternate-language versions of a page; with no Spanish page there is nothing to point at.
- **No `aggregateRating` in the JSON-LD.** The reviews were collected on WebMD and Google, not on this site. Google restricts self-serving review markup and this risks a manual action against the domain.
- **`@type` is `MedicalBusiness`, never `Physician`.** Stephanie is a PMHNP, not a physician.
- **Never publish "La Dra." / "Dra. Alvarez"** in any visible copy. The Spanish review is quoted from its second sentence for exactly this reason. Do not restore the first sentence.
- **Do not alter any review wording.** All quotes are verbatim from live profiles.
- **Never link `zocdoc.com/doctor/...`** (costs $75 per patient). The `zocdoc.com/booking-link/...` in the booking modal must survive untouched.
- **The document stays `<html lang="en">`.** Only individual Spanish elements get `lang="es"`.
- **Do not modify `privacy.html`.**
- **Commit authorship must be `jtur671`** or Netlify blocks the build. Repo default; never pass `--author`.
- **Spanish text uses literal UTF-8 characters** (`í`, `ñ`, `¿`, `ü`), not HTML entities. The file declares `<meta charset="UTF-8">`.

## Testing approach

This repo has no test runner, and adding one would violate the no-dependencies constraint. Each task uses `grep` assertions that fail before the edit and pass after, plus a browser render check. Run all commands from the repo root, `/Users/jason/tonySite/bettermindstherapy`.

```bash
python3 -m http.server 8899 >/dev/null 2>&1 &
# open http://localhost:8899/index.html
# stop with: pkill -f "http.server 8899"
```

`file://` URLs are blocked by the browser extension — the local server is required for visual checks.

**A limit this plan cannot engineer around:** no automated check can confirm the Spanish reads naturally or that the review is quoted faithfully. That requires a human who reads Spanish. See Task 5 — it is a gate, not a suggestion.

---

### Task 1: Review card 2 → Spanish

**Files:**
- Modify: `index.html:710-714` (the second `.review-card` figure)
- Test: inline `grep` assertions

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: the first `lang="es"` element on the page. Task 3 adds more; Task 5 asserts the total count.

- [ ] **Step 1: Write the failing assertion**

```bash
test "$(grep -c 'Desde la primera cita me sentí escuchada y comprendida' index.html)" = "1" \
  && test "$(grep -c 'lang="es"' index.html)" = "1" \
  && test "$(grep -c 'From my very first appointment I felt heard' index.html)" = "0" \
  && test "$(grep -c 'La Dra' index.html)" = "0" \
  && echo PASS || echo FAIL
```

- [ ] **Step 2: Run it to verify it fails**

Run the command from Step 1.
Expected: `FAIL` — the Spanish text is absent and the English version it replaces is still present.

- [ ] **Step 3: Replace the second review card**

Replace `index.html:710-714` in full:

```html
      <figure class="review-card reveal">
        <span class="rc-badge"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg> Verified patient</span>
        <!-- Verbatim WebMD review, quoted from its second sentence. The original opens by
             addressing Stephanie with a physician title, which Spanish-speaking patients use
             for any clinician. She is a PMHNP, so that sentence is left out rather than
             republished as our own marketing. No words within the quote are altered. -->
        <blockquote lang="es">&ldquo;Desde la primera cita me sentí escuchada y comprendida, sin juicios. Me ayudó a entender lo que estaba pasando con mi salud mental y encontramos un plan de tratamiento que realmente ha funcionado. Es muy profesional pero también muy humana.&rdquo;</blockquote>
        <figcaption><b>WebMD</b> &middot; Jun 2026</figcaption>
      </figure>
```

The `rc-badge` "Verified patient" label and the `WebMD · Jun 2026` caption are unchanged and remain accurate. Cards 1 and 3 are not touched — the grid stays at three.

- [ ] **Step 4: Run the assertion to verify it passes**

Run the command from Step 1.
Expected: `PASS`

Then confirm the grid did not change size:

```bash
grep -c 'class="review-card reveal"' index.html    # expect 3
```

- [ ] **Step 5: Visual check**

Serve locally and open `http://localhost:8899/index.html#reviews`. Confirm the middle card renders the Spanish quote with accents displaying correctly (`sentí`, `Ayudó`, `también` — no mojibake such as `sentÃ­`), that the grid still shows three cards, and that the card heights remain visually balanced.

- [ ] **Step 6: Commit**

```bash
git add index.html
git commit -m "Swap review card 2 to the Spanish version

The Spanish WebMD review duplicates the English one already in this
slot: same date, same three beats. Showing both would present one
patient's testimonial as two independent reviews. Swapping instead
keeps the count honest and lets a Spanish-speaking visitor see their
language in a patient's own words.

Quoted from the second sentence: the original opens 'La Dra. Alvarez'
and Stephanie is a PMHNP, not a physician."
```

---

### Task 2: Hero trust line and bio sentence

**Files:**
- Modify: `index.html:546-548` (the `.mini-trust` block in the hero)
- Modify: `index.html:603` (second paragraph of `.about-copy`)
- Test: inline `grep` assertions

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: the hero `lang="es"` span, raising the page's `lang="es"` count from 1 to 2.

- [ ] **Step 1: Write the failing assertion**

```bash
test "$(grep -c 'Se habla español' index.html)" = "1" \
  && test "$(grep -c 'both English and Spanish' index.html)" = "1" \
  && test "$(grep -c 'lang="es"' index.html)" = "2" \
  && echo PASS || echo FAIL
```

- [ ] **Step 2: Run it to verify it fails**

Run the command from Step 1.
Expected: `FAIL` — neither string exists and the `lang="es"` count is still 1 from Task 1.

- [ ] **Step 3: Add the hero trust line**

Append a third `<span>` inside `.mini-trust`, immediately after the existing insurance span at `index.html:548`:

```html
        <span><svg viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span lang="es">Se habla español &middot; Consultas completas en español</span></span>
```

The outer `<span>` matches its two siblings exactly (checkmark SVG + text). The inner `<span lang="es">` scopes the language to the Spanish text only, so a screen reader switches voice for it and back afterward. `.mini-trust` is `display:flex; flex-direction:column` at `index.html:175` — a third item needs no CSS change.

- [ ] **Step 4: Add the bio sentence**

Append to the end of the second `.about-copy` paragraph (`index.html:603`), inside the existing `</p>`:

```html
 I see patients in both English and Spanish &mdash; being able to describe what you&rsquo;re feeling in your own language is often the difference between being treated and being understood.
```

This stays in English because the surrounding paragraph is English and the voice is continuous. Do not add `lang="es"` here — there is no Spanish text in this sentence.

- [ ] **Step 5: Run the assertion to verify it passes**

Run the command from Step 1.
Expected: `PASS`

- [ ] **Step 6: Visual check**

Reload `http://localhost:8899/index.html`. Confirm the hero shows three checkmark lines with the third reading `Se habla español · Consultas completas en español`, aligned with its siblings. Narrow the window to 400px and confirm it wraps within `max-width:46ch` rather than overflowing. Scroll to the About section and confirm the new sentence reads as part of the paragraph, not appended after the closing tag.

- [ ] **Step 7: Commit**

```bash
git add index.html
git commit -m "State bilingual capability in the hero and bio

'Se habla español' alone is boilerplate that often means someone at the
front desk speaks Spanish. 'Consultas completas en español' says the
visit itself happens in Spanish, which is the accurate and
differentiating claim here."
```

---

### Task 3: Front Desk Spanish chip

**Files:**
- Modify: `index.html:983` (the `.fd-chip` button list)
- Modify: `index.html:1060` (the `FD_QA` object)
- Modify: `index.html:1062-1068` (the `fdAsk` function)
- Test: inline `grep` assertions

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: an optional `lang` field on `FD_QA` entries, read by `fdAsk`. Entries without it behave exactly as before.

- [ ] **Step 1: Write the failing assertion**

```bash
test "$(grep -c 'data-q="espanol"' index.html)" = "1" \
  && test "$(grep -c 'espanol: {q:' index.html)" = "1" \
  && test "$(grep -c 'if (item.lang)' index.html)" = "1" \
  && echo PASS || echo FAIL
```

- [ ] **Step 2: Run it to verify it fails**

Run the command from Step 1.
Expected: `FAIL` — none of the three exist.

- [ ] **Step 3: Add the chip button**

Insert after the `location` chip at `index.html:983`:

```html
    <button class="fd-chip" data-q="espanol" lang="es">¿Hablan español?</button>
```

Use literal `¿` and `ñ`, not HTML entities.

- [ ] **Step 4: Add the FD_QA entry**

Add a `espanol` key to `FD_QA`, after the `location` entry at `index.html:1060`. Note the comma added to the end of the `location` line:

```js
    location: {q:'Where are you located?', a:'100% telehealth &mdash; Stephanie sees patients anywhere in Florida.'},
    espanol: {q:'¿Hablan español?', lang:'es', a:'Sí. Stephanie es bilingüe y atiende consultas completas en español &mdash; evaluación psiquiátrica, manejo de medicamentos y terapia. No necesita intérprete ni traer a un familiar para traducir.'}
```

**The `q` field must use literal characters.** `fdAsk` assigns it via `textContent`, so an entity like `&mdash;` would display as the literal seven-character string. The `a` field is assigned via `innerHTML`, so entities there render correctly — which is why `&mdash;` is correct in `a` and would be wrong in `q`.

- [ ] **Step 5: Teach `fdAsk` to apply the language**

The chat messages are built in JavaScript, so there is no static element to carry `lang="es"`. Replace the two element-construction lines in `fdAsk` (`index.html:1065-1066`):

```js
    const u = document.createElement('div'); u.className = 'fd-msg user'; u.textContent = item.q;
    const b = document.createElement('div'); b.className = 'fd-msg bot'; b.innerHTML = item.a;
    if (item.lang) { u.lang = item.lang; b.lang = item.lang; }
```

Entries without a `lang` field are unaffected — the guard simply does not fire.

- [ ] **Step 6: Run the assertion to verify it passes**

Run the command from Step 1.
Expected: `PASS`

Then confirm the chip count grew by exactly one:

```bash
grep -c 'class="fd-chip" data-q=' index.html    # expect 9
```

- [ ] **Step 7: Visual and behavioural check**

Reload the page, open the Front Desk widget via the "Questions?" launcher, and click the `¿Hablan español?` chip. Confirm the question echoes with real punctuation (`¿Hablan español?`, not `&iquest;...`), the Spanish answer renders with its em dash as a dash rather than the literal `&mdash;`, and accents display correctly. Then click any other chip (e.g. "Do I need a referral?") and confirm it still works — this verifies the `item.lang` guard did not break entries lacking the field.

Confirm the language attribute actually landed, via the browser console:

```js
document.querySelectorAll('.fd-msg[lang="es"]').length   // expect 2 after clicking the Spanish chip
```

- [ ] **Step 8: Commit**

```bash
git add index.html
git commit -m "Add Spanish Front Desk chip answered in Spanish

Answering a 'do you speak Spanish' question in English would undercut
the answer. The reply names that no interpreter or family translator is
needed, which is the thing a patient is actually weighing.

fdAsk builds messages in JS, so an optional lang field on the entry is
how the language reaches the DOM. Entries without it are unaffected."
```

---

### Task 4: Language metadata and structured data

**Files:**
- Modify: `index.html:13-15` (the Open Graph block)
- Modify: `index.html` `<head>` (add a JSON-LD `<script>`)
- Test: inline `grep` and JSON validation

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: nothing consumed downstream.

- [ ] **Step 1: Write the failing assertion**

```bash
test "$(grep -c 'application/ld+json' index.html)" = "1" \
  && test "$(grep -c 'og:locale:alternate' index.html)" = "1" \
  && test "$(grep -c 'aggregateRating' index.html)" = "0" \
  && echo PASS || echo FAIL
```

- [ ] **Step 2: Run it to verify it fails**

Run the command from Step 1.
Expected: `FAIL` — the file currently has no JSON-LD at all.

- [ ] **Step 3: Add the Open Graph locale tags**

Insert after `index.html:15` (`og:type`):

```html
<meta property="og:locale" content="en_US">
<meta property="og:locale:alternate" content="es_ES">
```

- [ ] **Step 4: Add the JSON-LD block**

Insert immediately after the Open Graph block:

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "MedicalBusiness",
  "name": "Better Minds Therapy & Wellness",
  "url": "https://bettermindsfl.com/",
  "telephone": "+1-786-380-5836",
  "medicalSpecialty": "Psychiatric",
  "knowsLanguage": ["en", "es"],
  "areaServed": {
    "@type": "State",
    "name": "Florida"
  },
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "customer service",
    "telephone": "+1-786-380-5836",
    "availableLanguage": ["English", "Spanish"]
  },
  "founder": {
    "@type": "Person",
    "name": "Stephanie Alvarez",
    "honorificSuffix": "MSN, ARNP, PMHNP-BC",
    "jobTitle": "Psychiatric Mental Health Nurse Practitioner",
    "knowsLanguage": ["en", "es"]
  }
}
</script>
```

Three placements are deliberate and verified against schema.org, not assumed:

- `knowsLanguage` sits on the business. Its `domainIncludes` is `Organization` and `Person`; `MedicalBusiness` inherits from `LocalBusiness` → `Organization`, so this is valid.
- `availableLanguage` sits on `contactPoint`, **not** on the business. Its `domainIncludes` is `ContactPoint`, `Course`, `LodgingBusiness`, `ServiceChannel`, and `TouristAttraction` only. Placing it on `MedicalBusiness` — the intuitive guess — produces invalid markup that is silently ignored.
- `@type` is `MedicalBusiness`, not `Physician`, because Stephanie is a PMHNP.

Write `&` in `"Better Minds Therapy & Wellness"` as a raw ampersand. HTML entities are not parsed inside `<script>`, so `&amp;` would appear literally in the business name.

- [ ] **Step 5: Validate the JSON parses**

```bash
python3 - <<'PY'
import json, re, sys
html = open('index.html', encoding='utf-8').read()
m = re.search(r'<script type="application/ld\+json">(.*?)</script>', html, re.S)
if not m:
    sys.exit("FAIL: no JSON-LD block found")
data = json.loads(m.group(1))
assert data["@type"] == "MedicalBusiness", data["@type"]
assert data["knowsLanguage"] == ["en", "es"]
assert data["contactPoint"]["availableLanguage"] == ["English", "Spanish"]
assert "aggregateRating" not in json.dumps(data)
assert "&amp;" not in data["name"], "entity leaked into the business name"
print("PASS: JSON-LD valid,", data["name"])
PY
```

Expected: `PASS: JSON-LD valid, Better Minds Therapy & Wellness`

A malformed block is worse than none — it can suppress understanding of the whole page — so this check must pass before committing.

- [ ] **Step 6: Run the grep assertion to verify it passes**

Run the command from Step 1.
Expected: `PASS`

- [ ] **Step 7: Commit**

```bash
git add index.html
git commit -m "Add language metadata and structured data

The site had no JSON-LD at all, so this closes a site-wide gap as well
as a language one. knowsLanguage goes on the business; availableLanguage
goes on contactPoint because schema.org does not allow it on
MedicalBusiness. aggregateRating is deliberately excluded: the reviews
were collected on third-party platforms and self-serving review markup
risks a manual action.

This helps Google understand the practice serves Spanish speakers. It
does not make the site rank for Spanish queries -- that needs a Spanish
page, which was declined."
```

---

### Task 5: Human Spanish review gate, then deploy

**Files:** none. Verification and deployment only.

**Interfaces:**
- Consumes: the committed work of Tasks 1-4.
- Produces: the change live on bettermindsfl.com.

- [ ] **Step 1: Full-page assertion sweep**

```bash
echo "lang=es elements (expect 3):     $(grep -c 'lang="es"' index.html)"
echo "document lang=en (expect 1):     $(grep -c '<html lang="en">' index.html)"
echo "review cards (expect 3):         $(grep -c 'class="review-card reveal"' index.html)"
echo "fd chips (expect 9):             $(grep -c 'class="fd-chip" data-q=' index.html)"
echo "La Dra (expect 0):               $(grep -c 'La Dra' index.html)"
echo "aggregateRating (expect 0):      $(grep -c 'aggregateRating' index.html)"
echo "hreflang (expect 0):             $(grep -c 'hreflang' index.html)"
echo "zocdoc /doctor (expect 0):       $(grep -c 'zocdoc.com/doctor' index.html)"
echo "booking-link (expect 1):         $(grep -c 'booking-link/practice' index.html)"
echo "mojibake check (expect 0):       $(grep -c 'Ã\|â€' index.html)"
```

The mojibake check catches UTF-8 that was written as Latin-1 — the most likely silent failure when adding accented text to a file that previously had none.

- [ ] **Step 2: Validate structured data externally**

Paste the deployed page URL, or the JSON-LD block itself, into Google's Rich Results Test (https://search.google.com/test/rich-results) or the Schema Markup Validator (https://validator.schema.org/). Confirm zero errors. Warnings about optional missing fields are acceptable; type or property errors are not.

- [ ] **Step 3: HUMAN GATE — Spanish copy review**

**Do not proceed past this step without a human who reads Spanish signing off.** No automated check in this plan verifies that the Spanish reads naturally, that the register is right for a healthcare context, or that the review is quoted faithfully against the live WebMD profile.

Stephanie should read, at minimum:

1. The hero line: `Se habla español · Consultas completas en español`
2. The Front Desk answer, in full
3. The review card, compared against her live WebMD profile

She is the practice's voice and it is her patient's words. If she wants different phrasing, change it — this plan's Spanish is a proposal, not a requirement.

Record the sign-off in the commit message or PR description of the deploy.

- [ ] **Step 4: Push and open the PR**

```bash
git push -u origin bilingual-care
gh pr create --title "Add bilingual (Spanish) care signaling" \
  --body "Hero trust line, Spanish review card, Front Desk chip, bio sentence, and language structured data. Spanish copy reviewed and approved by Stephanie. See docs/superpowers/specs/2026-07-20-bilingual-care-design.md."
```

- [ ] **Step 5: Merge**

```bash
gh pr merge --squash --delete-branch
git checkout main && git pull
```

- [ ] **Step 6: Verify against live production HTML**

A green merge proves GitHub accepted the commit, not that Netlify built it.

```bash
for i in $(seq 1 10); do
  body=$(curl -s -L --max-time 20 https://bettermindsfl.com/)
  if echo "$body" | grep -q "Se habla español"; then
    echo "DEPLOYED"
    echo "$body" | grep -c 'lang="es"'            | xargs echo "lang=es (expect 3):"
    echo "$body" | grep -c 'application/ld+json'  | xargs echo "json-ld (expect 1):"
    echo "$body" | grep -c 'La Dra'               | xargs echo "La Dra (expect 0):"
    echo "$body" | grep -c 'zocdoc.com/doctor'    | xargs echo "zocdoc profile (expect 0):"
    break
  fi
  echo "attempt $i: not live yet"; sleep 20
done
```

- [ ] **Step 7: Report**

Report the live counts. If `La Dra` is anything but 0, or `zocdoc.com/doctor` is anything but 0, treat it as a regression and stop.

---

## Out of scope

No Spanish landing page, no `hreflang`, no page-level translation, no `aggregateRating` markup. See the spec's Non-goals, including the recorded consequence: without a Spanish page the site will not rank for Spanish-language searches, and everything here reaches people already on the site.

## Known follow-up

The Spanish review is hand-placed like every other quote. If the patient edits or removes it from WebMD, the site keeps showing it with no signal. Re-check it whenever the review counts are re-verified — `docs/superpowers/specs/2026-07-20-google-reviews-design.md` carries the same caveat for the rating figures, and both should be checked in one pass.
