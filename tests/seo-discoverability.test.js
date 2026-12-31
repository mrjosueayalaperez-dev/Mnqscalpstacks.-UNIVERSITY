/* M&Q University discoverability checks.
   Run: node --test tests/seo-discoverability.test.js
   Static files only: no network, no live AI, no trading code. */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const SITE = "https://mrjosueayalaperez-dev.github.io/Mnqscalpstacks.-UNIVERSITY/";
const ORG_ID = SITE + "about.html#organization";
const MODULES = [
  "module-1-futures-fundamentals.html", "module-2-candlesticks.html",
  "module-3-ema.html", "module-4-vwap-rsi.html",
  "module-5-market-structure.html", "module-6-risk-management.html",
  "module-7-psychology.html", "module-8-simulation.html",
];
const PAIRS = [["phase-1/index.html", "phase-1/es/index.html", "phase-1/", "phase-1/es/"]]
  .concat(MODULES.map((m) => ["phase-1/" + m, "phase-1/es/" + m, "phase-1/" + m, "phase-1/es/" + m]));

function read(rel) { return fs.readFileSync(path.join(ROOT, rel), "utf8"); }
function head(rel) { return read(rel).split("</head>")[0]; }
function attr(tag, name) {
  const m = tag.match(new RegExp(name + '="([^"]*)"'));
  return m ? m[1] : null;
}
function links(rel, relValue) {
  return [...head(rel).matchAll(/<link\b[^>]*>/g)].map((m) => m[0])
    .filter((tag) => attr(tag, "rel") === relValue);
}
function metas(rel, key, value) {
  return [...head(rel).matchAll(/<meta\b[^>]*>/g)].map((m) => m[0])
    .filter((tag) => attr(tag, key) === value);
}
function jsonLd(rel) {
  return [...head(rel).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((m) => JSON.parse(m[1]));
}

test("homepage title/description carry EN + ES discoverability terms", () => {
  const h = head("index.html");
  for (const term of ["M&Q University", "Free MNQ Futures Education",
    "Micro E-mini Nasdaq-100", "Educación gratuita en futuros MNQ",
    "lecciones del Micro E-mini Nasdaq-100"]) assert.ok(h.includes(term), term);
  assert.equal(links("index.html", "canonical").length, 1);
  assert.equal(attr(links("index.html", "canonical")[0], "href"), SITE);
});

test("homepage Open Graph + Twitter metadata complete", () => {
  for (const prop of ["og:type", "og:site_name", "og:title", "og:description", "og:url", "og:locale", "og:locale:alternate"])
    assert.equal(metas("index.html", "property", prop).length, 1, prop);
  for (const name of ["twitter:card", "twitter:title", "twitter:description"])
    assert.equal(metas("index.html", "name", name).length, 1, name);
});

test("homepage structured data: EducationalOrganization + WebSite + Course, existing org id reused", () => {
  const graph = jsonLd("index.html")[0]["@graph"];
  const byType = Object.fromEntries(graph.map((n) => [n["@type"], n]));
  assert.equal(byType.EducationalOrganization["@id"], ORG_ID);
  assert.equal(byType.WebSite.publisher["@id"], ORG_ID);
  assert.equal(byType.Course.provider["@id"], ORG_ID);
  assert.deepEqual(byType.Course.inLanguage, ["en", "es"]);
  assert.equal(byType.Course.isAccessibleForFree, true);
});

test("16 Phase I lesson pages + 2 indexes: canonical, reciprocal hreflang, OG", () => {
  let lessons = 0;
  for (const [enPath, esPath, enUrl, esUrl] of PAIRS) {
    for (const [rel, selfUrl] of [[enPath, enUrl], [esPath, esUrl]]) {
      if (!rel.endsWith("index.html")) lessons += 1;
      const canonical = links(rel, "canonical");
      assert.equal(canonical.length, 1, rel + " canonical count");
      assert.equal(attr(canonical[0], "href"), SITE + selfUrl, rel + " canonical");
      const alternates = Object.fromEntries(links(rel, "alternate")
        .map((tag) => [attr(tag, "hreflang"), attr(tag, "href")]));
      assert.deepEqual(alternates, { en: SITE + enUrl, es: SITE + esUrl, "x-default": SITE + enUrl }, rel + " hreflang");
      assert.equal(metas(rel, "property", "og:url").length, 1, rel + " og:url");
      assert.equal(attr(metas(rel, "property", "og:url")[0], "content"), SITE + selfUrl, rel + " og:url value");
      assert.ok(!/noindex/i.test(head(rel)), rel + " must stay indexable");
    }
  }
  assert.equal(lessons, 16);
});

test("Phase I index pages carry valid Course structured data in their language", () => {
  for (const [rel, lang] of [["phase-1/index.html", "en"], ["phase-1/es/index.html", "es"]]) {
    const course = jsonLd(rel).find((n) => n["@type"] === "Course");
    assert.ok(course, rel + " Course");
    assert.equal(course.provider["@id"], ORG_ID);
    assert.equal(course.inLanguage, lang);
  }
});

test("sitemap: 27 URLs, every URL maps to a repo file, Phase I + home present", () => {
  const urls = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(urls.length, 27);
  assert.equal(new Set(urls).size, 27, "no duplicate sitemap URLs");
  for (const url of urls) {
    assert.ok(url.startsWith(SITE), url);
    let rel = url.slice(SITE.length);
    if (rel === "" || rel.endsWith("/")) rel += "index.html";
    assert.ok(fs.existsSync(path.join(ROOT, rel)), url + " -> " + rel);
  }
  for (const [, , enUrl, esUrl] of PAIRS) {
    assert.ok(urls.includes(SITE + enUrl), enUrl);
    assert.ok(urls.includes(SITE + esUrl), esUrl);
  }
});

test("robots.txt allows crawling and points at the sitemap; llms.txt preserved", () => {
  const robots = read("robots.txt");
  assert.match(robots, /User-agent: \*\nAllow: \//);
  assert.ok(robots.includes("Sitemap: " + SITE + "sitemap.xml"));
  assert.ok(read("llms.txt").includes("M&Q University"));
});

test("no false claims in homepage metadata or structured data", () => {
  const h = head("index.html").toLowerCase();
  for (const banned of ["accredited", "guaranteed profit", "33,699 students enrolled", "endorsed by chatgpt", "endorsed by gemini"])
    assert.ok(!h.includes(banned), banned);
});
