# Google reviews on bettermindsfl.com — design

**Date:** 2026-07-20
**Status:** Approved, not yet implemented

## Background

The homepage reviews section was migrated from Zocdoc to WebMD on 2026-07-20 (commit `db12d60`). That
change was made because linking the Zocdoc marketplace profile (`/doctor/...`) exposed the practice to
Zocdoc's $75 new-patient booking fee, and because WebMD carries more and better reviews.

A Google Business Profile also exists — `kgmid=/g/11z5rcjx5m`, 5.0 from 7 reviews, listed as "Mental
health clinic". An earlier project note claimed no such profile existed; that was wrong. Google reviews
are the highest-leverage of the three platforms because they drive local search ranking and appear in
the knowledge panel when someone searches the practice by name.

### Review platforms as of 2026-07-20

| Platform | Rating | Count | Role |
|---|---|---|---|
| WebMD | 5.0 | 20 | Featured quotes and primary "read reviews" link |
| Google | 5.0 | 7 | Second verified source; growth target |
| Zocdoc | 4.65 | 17 | Booking only, never linked (see fee note below) |
| Healthgrades | — | 0 | Listing exists, no reviews |

Because both featured platforms are exactly 5.0, a combined figure of **5.0 across 27 reviews** is
arithmetically honest. This would not be true if the ratings differed, and must be re-checked whenever
the numbers are updated.

## Goals

1. Grow Google reviews from 7 by giving patients a one-tap path to leave one.
2. Present Google alongside WebMD so the site shows 27 reviews rather than 20.
3. Eventually display live Google reviews that refresh without manual editing.

## Non-goals

- Replacing the hand-picked WebMD quotes. Editorial control over which patient stories lead is
  deliberate and is retained in both phases.
- Linking the Zocdoc marketplace profile under any circumstances. Only `/booking-link/...` is fee-free.
- Any change to `privacy.html`. Its line crediting Google with a business profile and patient reviews
  is accurate.

---

## Phase 1 — static, ship now

Pure HTML/CSS edits to `index.html`. No build step, no API key, no dependencies. The repository stays
as static as it is today (HTML, images, no `package.json`).

### 1.1 Rating panel — combined headline

Headline becomes `5.0` over `27 reviews across WebMD and Google`. The tile count stays at three; only
their content changes:

```
   5.0  ★★★★★         20            7           100%
   27 REVIEWS ACROSS  WEBMD       GOOGLE      WEBMD: ANSWERED
   WEBMD AND GOOGLE   reviews     reviews      MY QUESTIONS
```

Two of the three existing tiles are replaced. `WebMD — Verified source` goes, since source attribution
now lives in the two count tiles. `100% Gave clear instructions` goes to make room for the Google
count. The remaining `100%` tile is retained so the panel keeps one qualitative signal rather than
becoming three bare numbers, but its label is scoped to `WebMD: answered my questions` — the figure is
WebMD's 13-of-13 "Did Well" tally, and reading as 100% of all 27 would overstate it. Google collects no
comparable metric.

**The word "verified" is deliberately absent from the combined count.** WebMD verifies that a reviewer
was a patient; Google does not — anyone with a Google account can post to the listing. Claiming all 27
are verified is not substantiable, and for a healthcare advertiser that touches FTC endorsement
guidance. The three `rc-badge` "Verified patient" labels on the quote cards stay, because all three
quotes are WebMD's, where the term is accurate.

`.rp-metrics` is already `display:flex; flex-wrap:wrap; justify-content:space-between`, so the swap
requires no CSS change and continues to wrap on mobile. The `--fill` variable on `.starbar` stays at
`100%`, since the combined rating is still 5.0.

### 1.2 Call-to-action layout

The reviews section serves prospective patients; a review request targets existing ones. Mixing them
into three competing buttons would dilute both. Therefore:

- **Reviews section** (`.reviews-cta`, already a wrap-enabled flex row): two buttons —
  `Read all 20 on WebMD` and `Read 7 on Google` — with the review ask as a **small text link beneath**,
  not a third button.
- **Footer contact list**: `Leave a Google review`, alongside phone, email, and Book online.

### 1.3 Links

| Purpose | URL | Status |
|---|---|---|
| Read Google reviews | `https://www.google.com/maps?cid=3359164360873052471` | Verified working |
| Leave a review | `https://g.page/r/<id>/review` | **Must be supplied by the owner** |

The CID was derived from the Maps feature ID `0xa6aec29e4eaf5883:0x2e9e263047fd8937` and confirmed to
resolve to the correct listing. The one-tap review link is generated inside the Google Business Profile
dashboard (**Ask for reviews** → copy link) and cannot be derived from public data. Until it is
supplied, the review ask points at the CID URL, which lands on the listing with "Write a review" one
tap away.

### 1.4 Verification

Render locally, confirm the panel reads 5.0 / 27 with four tiles, all links resolve, and the layout
wraps correctly at mobile width. After deploy, confirm against the live production HTML — a successful
merge proves only that GitHub accepted the commit, not that Netlify built it.

---

## Phase 2 — daily Google reviews refresh

Deferred. Specified here so it is ready when the owner sets up Google Cloud.

### 2.1 Prerequisites (owner-supplied)

- Google Cloud project with the Places API enabled and billing active.
- An API key restricted to the Places API, stored as the Netlify environment variable
  `GOOGLE_PLACES_API_KEY`. The key value is entered directly into Netlify by the owner and is never
  handled in chat or committed to the repository.
- The ChIJ-format Place ID, resolved once via Find Place and committed as config. The CID in Phase 1
  is not a format the Places API accepts.

### 2.2 Repository additions

Three files: `package.json`, `netlify.toml` (build command), `scripts/fetch-google-reviews.mjs`.
No framework, no template engine.

### 2.3 Data flow

```
daily cron ──▶ Netlify build hook ──▶ npm run build
                                          │
                       fetch Place Details (reviews field)
                                          │
                    inject between HTML comment markers:
                    <!-- GOOGLE_REVIEWS:START --> … <!-- END -->
                                          │
                              deploy static HTML to CDN
```

Freshness is bounded by the cron interval, not by deploy frequency. This is the reason for the
scheduled build: a build-time fetch alone would only refresh when the site happens to be deployed,
which for a rarely-changed site is barely better than editing by hand.

### 2.4 Error handling

**A Google outage must never fail the build or take the site down.** The script exits 0 on any fetch
error and leaves `index.html` untouched, so the last-known-good markup ships.

This falls out of the design at no cost: the build runs against an ephemeral checkout, so the committed
`index.html` *is* the fallback. No separate cache file is needed.

**30-day compliance guard.** Google's terms cap caching of Places data at 30 days. The injected block
carries a `data-fetched` date. If that date is more than 30 days old — meaning fetches have been
failing for a month — the script empties the block rather than serving stale data. The failure mode is
quiet *and* compliant rather than quiet and non-compliant.

### 2.5 Constraints imposed by the Places API

- Returns **at most 5 reviews**, with no control over which. This is why Phase 2 supplements the
  WebMD quotes rather than replacing them.
- Attribution is required when displaying Places reviews: reviewer name, profile photo, and relative
  time. This constrains card design, so Google reviews render as a distinct Google-styled row rather
  than matching the existing quote cards.
- Reviews sit in a higher-priced Places SKU than basic fields. At roughly 30 calls per month the cost
  is negligible, but billing must be enabled on the project.

### 2.6 Testing

- The fetch script accepts a recorded API fixture, so response parsing and HTML injection are testable
  without network access.
- The failure path is exercised by simulating a rejected fetch and asserting that `index.html` is
  byte-identical afterward and the process exit code is 0.
- The 30-day guard is exercised by supplying a fixture with a `data-fetched` date older than 30 days
  and asserting the block renders empty.

---

## Maintenance note

All Phase 1 figures are hand-entered and will go stale silently as reviews accumulate. Neither WebMD
nor Zocdoc offers a public reviews API or embed, so only the Google figures can ever become automatic,
and only after Phase 2. Re-verify the counts against the live profiles periodically, and re-check that
both platforms are still exactly 5.0 before trusting the combined 27-review headline.
