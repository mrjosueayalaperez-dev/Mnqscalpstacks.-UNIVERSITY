# M&Q University — QA + SEO Audit (Tasks 4–5)

**Date:** Dec 18, 2026 · **Method:** static text analysis only of `repo/` (25 HTML files) + `browser.open` text fetches of live GitHub Pages (home, platform, newsroom, robots.txt, sitemap.xml, llms.txt — all fetched successfully Dec 18 ~22:46 UTC and matching repo text). **No repo code was executed, run, built, or tested; no git; no files copied.**
**Not done / cannot claim:** screenshots, real-device rendering at 375/390px, console errors, tap behavior, voice/audio playback, ES toggle runtime behavior, Lighthouse/Core Web Vitals, screen-reader pass. Those need a live browser / real phone — flagged as follow-ups, not results.

## Verdict in one line
Content/SEO foundations on the 3 new GEO pages (about/faq/newsroom) are good, but they are **orphaned from home + platform navigation**, and the 18 Phase-1 lesson pages (the actual curriculum, EN+ES) are **missing from sitemap, llms.txt, canonical, hreflang, and structured data** — so search/AI engines are pointed at the brochure, not the lessons.

---

## Defects ranked

### P0 — Fix before calling GEO/QA done

1. **About / Newsroom / FAQ not linked from home or platform (orphan pages).**
   - `index.html`: 0 occurrences of `about.html`, `newsroom.html`, `faq.html` (also 0 for `teacher-studio.html`, `morning-brief.html`). Nav = Meet the Professor / Phase I EN / Fase I ES / Platform only.
   - `platform.html`: 0 for about/newsroom/faq (teacher-studio ×2, morning-brief ×1 present).
   - `teacher-studio.html` and `morning-brief.html`: also 0 for about/newsroom/faq.
   - Only about/faq/newsroom link to each other. A student (or crawler following internal links from home) cannot discover them. This matches the known "prepared nav links await his tap" state — still open in this repo text and on live home/platform text fetched today.

2. **Sitemap incomplete: 7 of 25 pages.** `sitemap.xml` lists home, about, platform, teacher-studio, morning-brief, newsroom, faq — **all 18 Phase-1 pages missing** (phase-1/index + modules 1–8 EN, phase-1/es/index + modules 1–8 ES). Those are the highest-value indexable lesson pages, especially ES (Spanish discoverability was 0/10 in the GEO baseline). No `xhtml:link` hreflang alternates in sitemap either.

3. **llms.txt has the same gap:** canonical-pages list omits Phase-1 EN/ES entirely. AI answer engines reading llms.txt get no lesson URLs. Otherwise llms.txt is well-formed (H1, blockquote summary, honest statuses, 33,699-as-goal, official channels).

### P1 — SEO correctness

4. **Canonical missing on 22/25 pages.** Only about/faq/newsroom have `rel=canonical`. Missing: home, platform, teacher-studio, morning-brief, all 18 Phase-1. Risk: duplicate-URL dilution (e.g. `/` vs `/index.html`, `platform.html?lang=es`).

5. **hreflang essentially absent / one invalid pattern.**
   - Only `about.html` has hreflang, and its `es` alternate is `about.html#es` — a fragment on the same URL. Search engines ignore fragments for hreflang; this does not establish an ES alternate (EN and ES are both on one page, with 2 `<h1>`s: "About M&Q" / "Acerca de M&Q").
   - Phase-1 EN↔ES module pairs (perfect hreflang candidates, separate URLs, correct `lang="en"`/`lang="es"`) have **no hreflang at all**. Same for faq/newsroom (no hreflang; ES is only snippets — see #9).
   - No `x-default` anywhere.

6. **Meta description missing on the 3 most-shared pages:** `platform.html`, `teacher-studio.html`, `morning-brief.html` have none. Home description is thin (96 chars, mission-only, no free/bilingual/MNQ keywords). About description is 266 chars (will truncate; acceptable but long). Phase-1 descriptions are good (136–221 chars, unique per module, EN+ES).

7. **Open Graph / Twitter cards:** only `about.html` has OG (4 tags, no `og:image`); **no page has Twitter card tags**, home/platform/teacher/faq/newsroom have no OG at all. Shared links will render bare. (Note: `gv2-en.jpg` exists as a natural og:image candidate.)

8. **Structured data only on 3/25 pages.** JSON-LD present on about (Organization+Person+WebSite+ItemList `@graph`), faq (FAQPage), newsroom (CollectionPage) — **all 3 parse as valid JSON** (verified by parsing the text). Missing where it matters most: home (WebSite/Organization), Phase-1 modules (Course / LearningResource / Article), teacher-studio, platform. Minor: faq/newsroom declare `"inLanguage":["en","es"]` while visible content is overwhelmingly English (faq: 1 of 8 questions in Spanish; newsroom: ES summary lines only) — mild over-claim to AI/search parsers.

9. **ES parity gaps on GEO pages:** faq.html and newsroom.html are English pages with Spanish fragments, no ES toggle and no separate ES URL, despite `lang="es"` snippet attributes. About is genuinely bilingual on one page (anchor `#es`). For a bilingual-first school, faq/newsroom ES parity is the weak spot; at minimum don't imply full ES in metadata (see #8).

### P2 — QA / accessibility (static evidence)

10. **Duplicate `<h1>`:** `about.html` (EN+ES headings on one page) and `platform.html` ("M&Q University" + "M&Q UNIVERSITY — TRADING SIMULATOR"). All other 23 pages have exactly 1 h1. Platform also has a heading-level skip (h1→h3, chart labels).

11. **No skip-link on any page; landmarks uneven.** `platform.html` and `morning-brief.html` have no `<main>`. About/faq/newsroom/index/teacher/phase-1 have main+nav+header+footer. Keyboard/screen-reader users on platform (the biggest page, 33 buttons, 32 form controls) get no landmark shortcut.

12. **Focus styles missing on most pages.** `:focus` styling present only in platform, teacher-studio, morning-brief. Absent: index, about, faq, newsroom, all 18 Phase-1. Teacher-studio also has one `outline:none` (check it has a replacement indicator — needs live check). `prefers-reduced-motion` handled only in teacher-studio.

13. **Video without captions/transcript track:** home + platform professor greeting `<video controls playsinline preload="metadata">` — good attributes, but 0 `<track>` elements on any page. Spoken greeting is inaccessible to deaf students (ES/EN text summary beside it partially mitigates on home).

14. **Contrast risks (computed from CSS hex pairs, not rendered):**
    - Teacher-studio muted `#67758a` on dark bg ≈ **4.12:1** — below 4.5:1 for normal text (nav uses `.7rem` uppercase muted — small text, highest risk).
    - Platform green `#3f7a3a` on `#0d0d1a` ≈ **3.72:1** — fails normal text (ok only if large/UI-component use).
    - Passing samples: `#93A0B8` ≈7.31, gold `#C9A227` ≈7.97, `#9a9486` ≈6.38, about/faq/newsroom muted `#b9b4a4` on `#0a0a0c` is comfortably high. Overall palette is mostly safe; the two above need a nudge or size check live.

15. **Small tap targets (CSS-inferred):** about/faq/newsroom nav links have no padding/min-height (15px text, margin only) — likely <44px tall on phone. Teacher-studio nav links `padding:8px 0` at `.7rem`; some buttons min-height 36–42px. Platform has some `5px 9px`/`7px 9px` button padding. Home has a 44px min-height somewhere (good). Needs real-device confirmation.

16. **Form labeling mostly ok, two placeholder-only inputs** on platform (`noteMistake`, `noteLesson` — placeholder, no label/aria-label). Platform: 32 controls, 28 `<label>`, 4 aria-labels. Teacher-studio: 6 controls, 5 labels, 0 aria-labels on controls (canvas has aria-label — good).

### P3 — Mobile / overflow risks (CSS text only, 375/390/desktop)

17. **Viewport meta present on all 25 pages** (`width=device-width, initial-scale=1`; teacher adds `viewport-fit=cover`). `box-sizing:border-box` everywhere. No `100vw`, almost no fixed pixel widths — good baseline.
18. **Breakpoints:** index 639/640px; platform only 900px; teacher-studio 540/980px; phase-1 indexes 680px; **about/faq/newsroom/morning-brief and all 16 module pages have no media queries** — but they use fluid `max-width` (760–920px) + 20px padding + `clamp()` h1 + flex-wrap headers, so 375/390 should reflow; risk is low, unverified visually.
19. **Overflow risks to verify live:**
    - Platform: `grid repeat(auto-fill,minmax(300px,1fr))` — at 375px with page padding this can squeeze/overflow if container padding >37px total; canvases are `width:100%` (640 attr overridden — good); 1 table at 12.5px, `width:100%`, no scroll wrapper; `min-width:170px` elements; one `nowrap`.
    - Phase-1 module 1 & 8 (EN+ES) tables: `width:100%`, no `overflow-x:auto` wrapper (module 2 has one) — multi-column tables at 375px may crush rather than scroll.
    - Teacher-studio: `320px 1fr` grid (presumably collapsed ≤980px — verify), `minmax(190px,1fr)` fine at 375.
    - Long uppercase letter-spaced nav (index `.2rem` tracking, teacher `.16em`) wraps via flex-wrap — ok in theory.

### P4 — Performance / hygiene (static)

20. **Page weight:** platform.html 329 KB, teacher-studio.html 205 KB (includes a base64-embedded JPEG — no separate caching), greeting MP4s 2.0 MB EN / 1.6 MB ES (preload=metadata, so not auto-downloaded — good). Phase-1 pages 15–20 KB each — excellent. 19 pages load Google Fonts (Cormorant+Inter) — render-blocking external dependency; about/faq/newsroom use system Georgia (faster, but visually inconsistent with the rest).
21. **Content inconsistency:** home text says platform professor "has 9 lessons"; platform/teacher say 12 spoken lessons (teacher) / progress shows 0/9 (platform). Reconcile the lesson count claim.
22. **External link:** platform links to a `muse.ai` simulator share URL ("Open the simulator separately") — a third-party share link as a permanent student path is fragile; flag for founder decision. Other externals are expected (Facebook, Instagram, GitHub, Community Bridge, fonts).
23. **robots.txt is correct and complete:** `Allow: /` for `*` plus explicit OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot, Google-Extended, and absolute Sitemap URL. No disallows blocking lesson pages. Live copy matches repo.

## What checked out clean
- **Broken local links: none.** Every local `href`/`src` in all 25 HTML files resolves to an existing repo file; no missing in-page or cross-page anchors; no duplicate IDs.
- **Alt text:** all 3 `<img>` (index, platform, teacher-studio) have meaningful alt. No images on other pages.
- **Titles:** unique, descriptive, keyword-bearing on all 25 pages. `lang` attribute correct everywhere (ES pages `lang="es"`).
- **ES switching (static):** platform/teacher/morning-brief have EN/ES toggle buttons (platform with `aria-pressed` — good; teacher EN/ES buttons lack aria-pressed) and JS that sets `documentElement.lang`; index/phase-1 use separate ES URLs (better for SEO); about uses `#es` anchor. Runtime toggle behavior **not verified** — needs live browser.
- **JSON-LD:** 3/3 blocks valid JSON with sensible schema types (see #8 for coverage).
- **Live = repo** for home, platform, newsroom, robots, sitemap, llms as fetched today.

## Recommended fix order (one PR-sized batch)
1. Add About/Newsroom/FAQ (+Teacher/Morning Brief on home) to home + platform nav/footer. *(P0-1)*
2. Regenerate sitemap with all 25 URLs + hreflang alternates for Phase-1 pairs; add Phase-1 EN/ES to llms.txt. *(P0-2/3)*
3. Canonical + hreflang (en/es/x-default) on home, Phase-1 pairs; drop `#es` hreflang on about. *(P1-4/5)*
4. Meta descriptions for platform/teacher/morning-brief; OG+Twitter (+og:image) site-wide. *(P1-6/7)*
5. Course/LearningResource JSON-LD on Phase-1 index+modules; WebSite/Organization on home. *(P1-8)*
6. A11y pass: single h1 (platform/about), skip-link + `<main>` (platform/morning-brief), `:focus-visible` styles, nav tap padding ≥44px, captions/transcript for greeting video, contrast nudge `#67758a`/`#3f7a3a`. *(P2)*
7. Table scroll wrappers (module 1/8, platform journal); verify minmax(300px) grid at 375px live. *(P3)*

## Needs live browser / real device (not claimed here)
Screenshots at 375/390/desktop; console errors; ES toggle + voice (known phone issue: speech/voice mismatch still awaiting Josue's confirmation); canvas chart rendering; tap-target and overflow confirmation; Lighthouse/CLS; screen-reader smoke test. Per founder gates: nav-link publication and any merge remain Josue's per-item tap.
