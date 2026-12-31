# M&Q University — Search & AI Discoverability

Prepared Dec 31, 2026. Scope: metadata, structured data, canonical/hreflang,
sitemap validation, and search-console submission instructions. No curriculum,
Professor, platform, trading, or avatar code was changed. No profit promises,
no accreditation claim, no student-count claim (33,699 is a long-term goal,
not enrollment), and no AI-endorsement claim.

Site: https://mrjosueayalaperez-dev.github.io/Mnqscalpstacks.-UNIVERSITY/

## What changed (before → after)

| Surface | Before (main ed2e2d7) | After (this PR) |
|---|---|---|
| Homepage title | "Knowledge Is the Legacy — M&Q University" | "M&Q University \| Free MNQ Futures Education — Micro E-mini Nasdaq-100 Lessons in English & Spanish" |
| Homepage description | Mission/legacy only | Free MNQ futures education + Micro E-mini Nasdaq-100 lessons, with Spanish equivalents ("Educación gratuita en futuros MNQ…") |
| Homepage Open Graph / Twitter | None | og:type/site_name/title/description/url/locale(+alternate), twitter:card/title/description |
| Homepage structured data | None (About page only) | EducationalOrganization (reusing the existing About `@id` …/about.html#organization), WebSite, and Phase I Course |
| Phase I indexes + 16 lesson pages (8 EN + 8 ES) | No canonical; EN pages had one relative `hreflang="es"` link; ES pages had none; no OG | Absolute canonical per page; reciprocal absolute hreflang en/es/x-default on every page; OG + Twitter metadata; Course JSON-LD on both Phase I index pages |
| sitemap.xml | 27 URLs, lastmod 2026-12-20 | Same 27 URLs preserved; lastmod 2026-12-31 on homepage + Phase I URLs changed by this PR |
| robots.txt / llms.txt / About structured data | Present | Preserved unchanged; homepage organization node now matches About name/alternateName exactly (see corrections) |

## Validation evidence (Dec 31, 2026)

- Automated: `node --test tests/seo-discoverability.test.js` — **10 pass,
  0 fail** (Dec 31, 2026, sandboxed run): homepage terms, OG/Twitter incl.
  og:image, JSON-LD types + reused organization `@id`, structured-data
  identity consistency (one name/alternateName per `@id`; distinct Course
  `@id` per language), canonical + reciprocal hreflang + OG on 2 indexes
  and all 16 lesson pages, sitemap (27 unique URLs, each mapping to a repo
  file), robots/llms presence, no-false-claims, and social-image asset
  checks.
- Existing repo suites (same sandboxed run, Dec 31, 2026): all five
  teacher suites — `teacher-advanced-v2`, `teacher-any-question`,
  `teacher-avatar-alive`, `teacher-learning-loop`, `teacher-widget` —
  **61 pass, 0 fail**. Note: the sandbox tree held empty placeholders for
  binary media (mp3/mp4/jpg), so media existence was checked, not media
  content; `gv2-en.jpg` dimensions (768×1152) were verified from the real
  file header separately.
- GitHub commit statuses / check runs for the PR head: **none reported**
  (total_count 0 for both) — no CI is configured on this repo, so the
  sandboxed local runs above are the regression record.
- Live site before this PR: homepage, about, robots.txt, sitemap.xml,
  llms.txt, phase-1/ and phase-1/es/ returned HTTP 200; all 27 sitemap URLs
  returned HTTP 200; no `noindex` found on checked pages; robots.txt allows
  `User-agent: *` and names the sitemap.
- Indexing status: **partially verified / otherwise unknown.** A web search
  for the site on Dec 31, 2026 returned the About page, homepage, and
  platform page, so at least those URLs are discoverable in that index.
  Google-specific and Bing-specific index coverage is **unknown** until the
  founder verifies the property in Search Console / Bing Webmaster Tools
  (below); no submission is claimed here.

## Independent-review corrections (Dec 31, 2026)

1. **Structured-data identity consistency.** The homepage organization node
   previously reused the About `@id` (…/about.html#organization) with primary
   name "M&Q University", while About names the same entity "M&Q" with
   alternateName ["M&Q University", "MNQ Scalp Stacks", "MNQ Scalp Stacks SO"].
   One `@id` is one entity, so the homepage node now carries the identical
   name/alternateName as About (About itself unchanged). Likewise the EN and
   ES Phase I pages shared one Course `@id` with different primary names.
   Language editions are distinct course offerings with their own URL, name,
   and `inLanguage`, so each now has its own `@id`
   (…/phase-1/#course-en, …/phase-1/es/#course-es), the other language's name
   as `alternateName`, and the homepage graph carries both edition nodes
   matching their index pages exactly. An automated test asserts every
   `@id` carries one primary name and one alternateName set site-wide.
2. **Social preview image.** `og:image`/`twitter:image` now point to the
   existing repo asset `gv2-en.jpg` (M&Q University Professor portrait,
   768×1152 JPEG, already published with the site; no hotlink, no new
   claim) on the homepage, both Phase I indexes, and all 16 lesson pages,
   with width/height/type/alt (EN/ES) and `summary_large_image` Twitter
   card. It is a portrait image, not a 1200×630 landscape card; platforms
   may crop it. A dedicated landscape social card remains a future
   improvement if the founder wants one.
3. **Regression validation.** See Validation evidence below; GitHub reported
   no commit statuses and no check runs for the PR head (total_count 0),
   so there is no CI signal — local/sandbox test evidence is the record.
   Google/Bing indexing remains **unknown** until Search Console / Bing
   Webmaster Tools report coverage; nothing here claims otherwise.

## Founder verification + submission steps

These steps need Josue's own Google/Microsoft account. Nothing below was
submitted by this PR.

### Google Search Console
1. Go to https://search.google.com/search-console and sign in with the
   Google account that should own the property.
2. Add a **URL-prefix** property:
   `https://mrjosueayalaperez-dev.github.io/Mnqscalpstacks.-UNIVERSITY/`
   (Domain property needs DNS control of github.io, which we do not have.)
3. Verify ownership. Easiest on GitHub Pages: choose **HTML file** or
   **HTML tag** verification. Send Muse the verification file name/content
   or meta-tag value (it is a public token, not a password) and it will be
   added in a follow-up PR; after merge/deploy, click **Verify**.
   Alternative: Google Analytics / Tag Manager if already installed.
4. After verification: **Sitemaps** → submit `sitemap.xml`.
5. Use **URL Inspection** on the homepage, phase-1/, and phase-1/es/ →
   **Request indexing** for each. Check **Pages** report for indexed vs
   excluded counts over the following days.

### Bing Webmaster Tools
1. Go to https://www.bing.com/webmasters and sign in (Microsoft account).
2. Either **Import from Google Search Console** (fastest, after GSC
   verification above) or add the site URL manually.
3. Manual route: verify with the **XML file** or **meta tag** Bing provides
   (public token; Muse can add it by PR), then click **Verify**.
4. Submit the sitemap: **Sitemaps** → `https://mrjosueayalaperez-dev.github.io/Mnqscalpstacks.-UNIVERSITY/sitemap.xml`.
5. Use **URL Inspection / Submit URL** for homepage, phase-1/, phase-1/es/.
   Bing indexing also feeds several AI answer surfaces; coverage remains
   **unknown** until Bing reports it.

### After merge/deploy
- Re-run `node --test tests/seo-discoverability.test.js`.
- Confirm live homepage source shows the new title/OG/JSON-LD and a Phase I
  ES lesson shows canonical + reciprocal hreflang.
- Only then request indexing; indexing itself is decided by each engine and
  is reported as pending until their consoles show coverage.

Knowledge is the legacy.
