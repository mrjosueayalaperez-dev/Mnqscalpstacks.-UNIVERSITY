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
| robots.txt / llms.txt / About structured data | Present | Preserved unchanged |

## Validation evidence (Dec 31, 2026)

- Automated: `node --test tests/seo-discoverability.test.js` — homepage terms,
  OG/Twitter, JSON-LD types + reused organization `@id`, canonical +
  reciprocal hreflang + OG on 2 indexes and all 16 lesson pages, sitemap
  (27 unique URLs, each mapping to a repo file), robots/llms presence, and
  no-false-claims checks.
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
