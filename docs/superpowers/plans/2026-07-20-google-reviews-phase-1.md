# Google Reviews Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Present Google's 5.0/7 alongside WebMD's 5.0/20 as a combined 5.0 / 27-review headline, and give patients a one-tap path to leave a Google review.

**Architecture:** Hand edits to a single static file, `index.html`. No build step, no dependencies, no API calls. Three regions change: the rating panel, the reviews-section CTA row, and the footer contact list.

**Tech Stack:** Static HTML5 + inline CSS in `<style>`. No framework, no package manager. Deployed by Netlify from GitHub `main`.

## Global Constraints

- **No new dependencies.** No `package.json`, no `netlify.toml`, no build step. The repo stays static HTML + images.
- **Phase 2 is out of scope.** No Places API, no API key, no scheduled builds.
- **Never link the Zocdoc marketplace profile** (`zocdoc.com/doctor/...`). It exposes a $75 per-new-patient fee. Only `zocdoc.com/booking-link/...` is permitted, and it already exists in the booking modal — do not touch it.
- **Do not modify `privacy.html`.** Its Google line is accurate.
- **Do not alter the three WebMD review quotes or their `<figcaption>` credits.** They are verbatim from the live profile.
- **Combined-rating precondition:** the 27-review headline is only honest while WebMD and Google are *both* exactly 5.0. Verified 2026-07-20. If either has drifted at implementation time, stop and report instead of publishing an averaged figure.
- **Google read URL (verified working):** `https://www.google.com/maps?cid=3359164360873052471`
- **Review-ask URL:** use the same CID URL above as the specified fallback. If the owner has since supplied a `https://g.page/r/<id>/review` short link, use that instead — it saves the patient a tap.
- **Commit authorship must be `jtur671`** or Netlify blocks the build. Already the repo default; do not override with `--author`.

## Testing approach

This repo has no test runner, and adding one would violate the no-dependencies constraint. Each task's test cycle therefore uses `grep` assertions that genuinely fail before the edit and pass after, plus a browser render check. Run every command from the repo root, `/Users/jason/tonySite/bettermindstherapy`.

To render locally at any point:

```bash
python3 -m http.server 8899 >/dev/null 2>&1 &
# open http://localhost:8899/index.html#reviews
# stop with: pkill -f "http.server 8899"
```

Note that `file://` URLs are blocked by the browser extension — the local server is required for visual checks.

---

### Task 1: Rating panel — combined 27-review headline

**Files:**
- Modify: `index.html:672` (section intro copy)
- Modify: `index.html:683` (review count)
- Modify: `index.html:686-692` (metric tiles and their explanatory comment)
- Test: inline `grep` assertions (no test file)

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: the `.rp-metrics` block now names both sources, which Task 2 relies on — Task 2's CTA labels (`Read all 20 on WebMD`, `Read 7 on Google`) must stay numerically consistent with the `20` and `7` tiles written here.

- [ ] **Step 1: Write the failing assertion**

```bash
test "$(grep -c '27 reviews across WebMD and Google' index.html)" = "1" \
  && test "$(grep -c 'rp-mval">20</span><span class="rp-mlabel">WebMD reviews' index.html)" = "1" \
  && test "$(grep -c 'rp-mval">7</span><span class="rp-mlabel">Google reviews' index.html)" = "1" \
  && echo PASS || echo FAIL
```

Each pattern pins the count *and* its label together in one match, so a drifted
numeral (e.g. `25` shipping under a `WebMD reviews` label) fails the assertion
instead of silently passing a label-only check.

- [ ] **Step 2: Run it to verify it fails**

Run the command from Step 1.
Expected: `FAIL` — none of those three strings exist yet.

- [ ] **Step 3: Make the edits**

Replace `index.html:672`:

```html
      <p>Reviews from people I&rsquo;ve had the privilege to care for, collected through WebMD and Google.</p>
```

Replace `index.html:683`:

```html
          <span class="rp-count">27 reviews across WebMD and Google</span>
```

Replace `index.html:686-692` (the comment and the whole `.rp-metrics` block):

```html
      <!-- 27 = 20 WebMD + 7 Google, both platforms at exactly 5.0 as of Jul 2026, so the
           combined 5.0 is exact rather than rounded. Re-check both before changing these.
           The 100% is WebMD's "Did Well / Needs Improvement" tally: 13 of 13 respondents
           answered "Did Well", with 0 marking needs improvement. -->
      <div class="rp-metrics">
        <div class="rp-metric"><span class="rp-mval">20</span><span class="rp-mlabel">WebMD reviews</span></div>
        <div class="rp-metric"><span class="rp-mval">7</span><span class="rp-mlabel">Google reviews</span></div>
        <div class="rp-metric"><span class="rp-mval">100%</span><span class="rp-mlabel">WebMD: answered my questions</span></div>
      </div>
```

Leave `index.html:677` (`<span class="rp-num">5.0</span>`) and `index.html:679` (the `--fill:100%` starbar) untouched — the combined rating is still exactly 5.0.

- [ ] **Step 4: Run the assertion to verify it passes**

Run the command from Step 1.
Expected: `PASS`

Then confirm nothing else drifted:

```bash
grep -c 'zocdoc.com/doctor' index.html      # expect 0
grep -c 'class="rp-metric"' index.html      # expect 3
```

The `class="rp-metric"` pattern is deliberate — a bare `rp-metric` also matches the
`<div class="rp-metrics">` container and would report 4.

- [ ] **Step 5: Visual check**

Start the local server, open `http://localhost:8899/index.html#reviews`, scroll to the reviews section. Confirm: headline reads `5.0` / `27 REVIEWS ACROSS WEBMD AND GOOGLE`, five filled stars, three tiles reading `20 WEBMD REVIEWS`, `7 GOOGLE REVIEWS`, `100% WEBMD: ANSWERED MY QUESTIONS`. Narrow the window below 560px and confirm the tiles wrap below the score with a top border rather than overflowing.

- [ ] **Step 6: Commit**

```bash
git add index.html
git commit -m "Combine WebMD and Google into a 27-review headline

Both platforms sit at exactly 5.0, so the combined figure is exact
rather than an average that rounds. Source attribution moves from a
standalone 'Verified source' tile into the two count tiles."
```

---

### Task 2: Reviews-section CTAs — Google read button and review ask

**Files:**
- Modify: `index.html:293` (add `.review-ask` CSS beside `.reviews-cta`)
- Modify: `index.html:713-721` (the `.reviews-cta` block)
- Test: inline `grep` assertions

**Interfaces:**
- Consumes: the `20` and `7` counts from Task 1 — button labels must match those tiles.
- Produces: the `.review-ask` CSS class, reused by nothing else in Phase 1. Task 3 uses a plain footer `<li>` and does **not** consume this class.

- [ ] **Step 1: Write the failing assertion**

```bash
test "$(grep -c 'href="https://www.google.com/maps?cid=3359164360873052471"' index.html)" = "2" \
  && test "$(grep -c 'class="review-ask' index.html)" = "1" \
  && test "$(grep -c '\.review-ask{' index.html)" = "1" \
  && echo PASS || echo FAIL
```

The count of `2` is deliberate: one occurrence in the read button, one in the review-ask link.

Note the unterminated `class="review-ask` pattern. The element ships as
`class="review-ask reveal"` — `reveal` drives the scroll fade-in that every other element
on the page uses — so a pattern closing the quote would never match. Do not drop `reveal`
from the markup to satisfy a stricter pattern; that would break the animation.

- [ ] **Step 2: Run it to verify it fails**

Run the command from Step 1.
Expected: `FAIL` — the CID URL appears zero times so far.

- [ ] **Step 3: Add the CSS**

Insert immediately after `index.html:293` (the `.reviews-cta` rule):

```css
  .review-ask{margin-top:14px;font-family:'IBM Plex Mono',monospace;font-size:0.72rem;letter-spacing:0.04em;color:var(--slate);}
  .review-ask a{color:var(--ink);text-decoration:underline;text-underline-offset:3px;}
  .review-ask a:hover{color:var(--red);}
```

- [ ] **Step 4: Replace the CTA block**

Replace the whole `.reviews-cta` div (`index.html:713-721`, the block containing the WebMD button) with:

```html
    <div class="reviews-cta reveal">
      <!-- WebMD profile: 5.0 from 20 ratings, and bookings started here are not billed
           as Zocdoc marketplace referrals. Prefer this over the Zocdoc /doctor/ profile. -->
      <a href="https://doctor.webmd.com/doctor/stephanie-alvarez-c5f31de7-a77f-4622-914b-fb49b6300fb9-overview" target="_blank" rel="noopener" class="btn btn-ink">Read all 20 on WebMD
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </a>
      <!-- Canonical Google listing, derived from Maps feature ID
           0xa6aec29e4eaf5883:0x2e9e263047fd8937 and confirmed to resolve. -->
      <a href="https://www.google.com/maps?cid=3359164360873052471" target="_blank" rel="noopener" class="btn btn-line">Read 7 on Google
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </a>
    </div>
    <!-- Aimed at existing patients, kept as a text link so it does not compete with the
         two read buttons above, which serve prospective patients. Swap the href for the
         g.page/r/<id>/review short link when available — it opens the review box directly. -->
    <p class="review-ask reveal">Been seen at Better Minds? <a href="https://www.google.com/maps?cid=3359164360873052471" target="_blank" rel="noopener">Leave a review on Google</a></p>
```

Note the WebMD button label shortens from `Read all 20 verified reviews on WebMD` to `Read all 20 on WebMD` so the two buttons balance on one row.

- [ ] **Step 5: Run the assertion to verify it passes**

Run the command from Step 1.
Expected: `PASS`

- [ ] **Step 6: Visual check**

Reload `http://localhost:8899/index.html#reviews`. Confirm two buttons sit side by side — dark `Read all 20 on WebMD`, outlined `Read 7 on Google` — with the review-ask sentence in small mono type beneath. Click each and confirm the WebMD profile and the Google listing both load the correct business. Narrow below 840px and confirm the buttons wrap rather than overflow.

- [ ] **Step 7: Commit**

```bash
git add index.html
git commit -m "Add Google read link and patient review ask

Two read buttons for prospective patients; the review ask is a text
link rather than a third button so it does not compete with them or
mix the two audiences."
```

---

### Task 3: Footer review link

**Files:**
- Modify: `index.html:886-890` (the "Get in touch" `<ul>`)
- Test: inline `grep` assertion

**Interfaces:**
- Consumes: nothing. Deliberately a plain `<li>` matching its siblings, not the `.review-ask` class from Task 2.
- Produces: nothing consumed downstream.

- [ ] **Step 1: Write the failing assertion**

```bash
test "$(grep -c 'Leave a Google review' index.html)" = "1" \
  && test "$(grep -c 'href="https://www.google.com/maps?cid=3359164360873052471"' index.html)" = "3" \
  && echo PASS || echo FAIL
```

The count rises to `3`: the read button, the review ask, and now the footer.

- [ ] **Step 2: Run it to verify it fails**

Run the command from Step 1.
Expected: `FAIL` — `Leave a Google review` does not exist and the CID count is still 2.

- [ ] **Step 3: Add the footer item**

In the "Get in touch" list, insert a fourth `<li>` after the `Book online` item:

```html
          <ul>
            <li><a href="tel:7863805836">786-380-5836</a></li>
            <li><a href="mailto:bettermindstherapyandwellness@gmail.com">Email us</a></li>
            <li><a href="https://care.headway.co/providers/stephanie-alvarez-5" target="_blank" rel="noopener">Book online</a></li>
            <li><a href="https://www.google.com/maps?cid=3359164360873052471" target="_blank" rel="noopener">Leave a Google review</a></li>
          </ul>
```

- [ ] **Step 4: Run the assertion to verify it passes**

Run the command from Step 1.
Expected: `PASS`

- [ ] **Step 5: Visual check**

Reload and scroll to the footer. Confirm `Leave a Google review` renders as a fourth item styled identically to its three siblings, and that the link opens the Google listing.

- [ ] **Step 6: Commit**

```bash
git add index.html
git commit -m "Add Leave a Google review link to footer contact list"
```

---

### Task 4: Deploy and verify in production

**Files:**
- No source changes. Branch, PR, merge, and verification only.

**Interfaces:**
- Consumes: the committed work of Tasks 1-3.
- Produces: the change live on bettermindsfl.com.

- [ ] **Step 1: Confirm the working tree is clean and commits are correctly authored**

```bash
git status --short          # expect empty
git log --format='%h %an' -4
```

Expected: every listed commit authored by `jtur671`. If any other author appears, stop — Netlify will block the build.

- [ ] **Step 2: Push and open the PR**

```bash
git push -u origin google-reviews
gh pr create --title "Show Google reviews alongside WebMD" \
  --body "Combines WebMD (5.0/20) and Google (5.0/7) into a 5.0 / 27-review headline, adds a Google read link, and adds a review ask in the reviews section and footer. Static HTML only — no build step, no API key. Phase 2 (Places API) remains deferred; see docs/superpowers/specs/2026-07-20-google-reviews-design.md."
```

- [ ] **Step 3: Merge**

```bash
gh pr merge --squash --delete-branch
git checkout main && git pull
```

- [ ] **Step 4: Verify against live production HTML**

A green merge proves only that GitHub accepted the commit — not that Netlify built it. Poll the live site:

```bash
for i in $(seq 1 10); do
  body=$(curl -s -L --max-time 20 https://bettermindsfl.com/)
  if echo "$body" | grep -q "27 reviews across WebMD and Google"; then
    echo "DEPLOYED"
    echo "$body" | grep -c 'href="https://www.google.com/maps?cid=3359164360873052471"' | xargs echo "google links (expect 3):"
    echo "$body" | grep -c 'zocdoc.com/doctor'            | xargs echo "zocdoc profile links (expect 0):"
    echo "$body" | grep -c 'booking-link/practice'        | xargs echo "fee-free booking link (expect 1):"
    break
  fi
  echo "attempt $i: not live yet"; sleep 20
done
```

Expected: `DEPLOYED`, then `3`, `0`, and `1`. The `0` is the check that matters most — it confirms the $75 Zocdoc door is still shut.

- [ ] **Step 5: Report**

Report the live verification counts. If the Zocdoc profile count is anything other than `0`, treat it as a regression and stop.

---

## Deferred to Phase 2

Not in scope for this plan. See `docs/superpowers/specs/2026-07-20-google-reviews-design.md` §2 for the full design: Places API key setup, `scripts/fetch-google-reviews.mjs`, daily Netlify build hook, the never-fail-the-build fallback, and the 30-day cache compliance guard.

## Known follow-up

Every figure written by this plan is hand-entered and will go stale as reviews accumulate. Only the Google numbers can ever become automatic, and only after Phase 2 — WebMD offers no public reviews API or embed. Re-verify the counts against both live profiles periodically, and re-confirm both are still exactly 5.0 before trusting the combined headline.
