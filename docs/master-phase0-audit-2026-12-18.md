# M&Q University — Phase 0 Audit (master directive)

**Date:** December 18, 2026 (evening ET) · **Repo:** `mrjosueayalaperez-dev/Mnqscalpstacks.-UNIVERSITY`
**Audited main:** `dfa378b75ae8ec9aa0c0e0257111aa11cfad8016` (merge PR #15; PR #16 `6625d18` and PR #14 `f875674` immediately below it — all three merged, verified via GitHub connector commit/PR read)
**Live base:** https://mrjosueayalaperez-dev.github.io/Mnqscalpstacks.-UNIVERSITY/
**Scope honored:** read-only. No push, merge, publish, spend, or external-AI connection. No repo code executed.

## Method and honest limitations

- A local clone attempt hit an execution-risk flag, so this audit used the GitHub connector (directory/blob metadata at the exact SHA above), raw-file text reads, and live GitHub Pages fetches with in-memory text grep. Nothing was checked out or run.
- GitHub `search_code` returned `total_count: 0, incomplete_results: true` for every term (`localStorage`, `mqu.`, `PREVIEW`, `Math.random`, `speechSynthesis`, `369`) — an indexing gap, **not** evidence of absence. All grep claims below come from direct text reads of the 26 HTML pages + `phase-1/progress.js`.
- Not tested here: real phone audio (EN/ES male voice), 375/390px visual layout, console errors, tap flows. Those remain Josue's-phone acceptance items, listed in §6.

## 1. Counts (verified at `dfa378b`)

| Measure | Count |
|---|---|
| Total files in repo | **204** (root 20, `docs/` 4, `phase-1/` 10 + `phase-1/es/` 9, `voice/` 161) |
| HTML pages | **26** (8 root + Phase I EN 9 incl. hub + ES 9 incl. hub) |
| Markdown docs | 9 (README, MISSION-AND-LEGACY, PHASE1-CURRICULUM, PHASE1-REPORT, PHASE1-REUSABLE-MATERIALS, 4 in `docs/`) |
| Voice MP3s | **160** files, 33,733,024 bytes (~32.2 MiB), hash-named; + `voice/README.txt` |
| Video | 2 (`professor-greeting-v2-EN.mp4` 2,115,374 B; `-ES.mp4` 1,688,306 B) |
| Images | 1 (`gv2-en.jpg` 49,817 B) + `favicon.svg` + 1 embedded base64 image in teacher-studio (~134,759 chars) |
| JS files | 1 (`phase-1/progress.js`, 6,637 B); everything else is inline in HTML |
| Largest pages | `platform.html` 337,771 B · `teacher-studio.html` 210,306 B · `index.html` 20,614 B · `learning-center.html` 20,198 B |
| Phase I knowledge checks | 38 `<details>` EN + 38 ES (parity: 5/5/4/5/5/5/4/5 per module, both languages) |
| Storage keys | **5** (see §3); `sessionStorage` used nowhere |
| Live URLs checked | **35/35 HTTP 200**, byte sizes identical to repo blobs at `dfa378b` (live = this main) |
| Sitemap / llms.txt | 26 URLs each — now covers every HTML page (PR #16; was 7) |

## 2. Inventory

| Feature | Implementation | File | Evidence | Status | Remaining |
|---|---|---|---|---|---|
| Legacy / mission home | Static EN page, professor greeting video, 4 phases, pledge | `index.html` | Live 200, 20,614 B; links Phase I, platform, about/faq/newsroom/learning-center | Live | Says professor "has 9 lessons" (stale vs 12); no direct teacher-studio or morning-brief link |
| Integrated platform (MNQ Professor) | Single-file app: 9 lessons, AI Library, practice trades, full simulator (15m/5m/1m + RSI), Six Gates, Strategy B panel, 2 journals, issue board, report-a-problem, mic Q&A | `platform.html` (337,771 B) | Live 200; 160 `voice/*.mp3` refs; `mqu.platform.v1` + `mqu.sim.journal.v1`; speechSynthesis ×10, SpeechRecognition ×2 | Live, v1.1 badge | Placeholder costs + PROPOSED Strategy B settings pending founder approval; external muse.ai simulator link unverified; 0/9 vs 12-lesson conflict |
| 3D Teacher Studio | 4 phases, 12 spoken EN/ES lessons (TTS), deterministic Confirm/Wait/Reject (`cur().call`), Risk Lab, 4-question quiz, ask-teacher | `teacher-studio.html` (210,306 B) | Live 200; Math.random ×0; embedded base64 teacher image; canonical present | Live | **Progress not persisted (0 localStorage)**; Risk Lab fees/max-contracts wording; phone voice unconfirmed |
| Learning Center (integrated teacher) | 12 spoken lessons, teacher-jumps-to-simulator (side picture), Confirm/Wait/Reject, Risk Lab, student progress reading `mqu.p1.v1`, sample-data toggle, ask-teacher Q&A + mic | `learning-center.html` (20,198 B) | Live 200; persists `mqu.teacher.preview.v1` + journal | Live but mislabeled | **"PREVIEW — NOT PUBLISHED" on live page**; **random-graded exercise**; no canonical; duplicates teacher-studio |
| About / ecosystem map EN+ES | Canonical entity page, 7 projects, honest statuses, $369/$600, 33,699 = goal | `about.html` | Live 200; JSON-LD; canonical | Live | 2× `<h1>`; 0 aria attrs; no learning-center/morning/phase links |
| FAQ EN+ES | 8 Q&As + repeated Q&A block, FAQPage JSON-LD | `faq.html` | Live 200 | Live | Duplicate Q&A block visible twice; 0 aria; same nav gaps as about |
| Newsroom | 2 dated Dec 18 announcements EN+ES, CollectionPage JSON-LD | `newsroom.html` | Live 200 | Live | No learning-center/morning/phase links; only 2 items (expected, new) |
| Morning Brief | EN/ES pilot page, "no brief today" state, lang persisted | `morning-brief.html` | Live 200; `mqBriefLang` key | Live, stale | Pilot framed from Tue Dec 1, 2026; duplicated no-brief block; no canonical; orphan-ish nav (platform + phase-1 only); shutdown/continue decision owed |
| Phase I EN (8 modules + hub) | Static modules: futures, candlesticks, EMA, VWAP/RSI, structure, risk, psychology, simulation; self-graded checks via progress.js | `phase-1/*.html` + `progress.js` | All live 200; 38 checks; PR #15 corrections present (EMA weighted + formula, VWAP 9:30–4:00 ET anchor, Module 5 HH-once/HL-once) | Live | No canonical/JSON-LD/aria in static HTML (aria injected by progress.js); hub says "In development"; self-graded only |
| Phase I ES (8 modules + hub) | Full Spanish mirror, same filenames under `es/` | `phase-1/es/*.html` | All live 200; 38 checks; EMA "ponderado/recientes" present; `lang="es"` correct | Live | Same as EN; EN/ES share one progress record per module (see §4) |
| Progress persistence (Phase I) | `progress.js`: reveal answer → Got it/Review again, hub badges, reset, EN/ES strings | `phase-1/progress.js` | Read in full; key `mqu.p1.v1`, aria-pressed/live region | Live | Self-graded (honest label present); module id ignores language |
| Voice assets (platform) | 160 recorded MP3 lines, hash-named, `VOICE_MAP` in platform | `voice/*.mp3` + `voice/README.txt` | Exactly 160 refs in platform, each file referenced once, none orphaned by reference count; README: recorded in Helio, Nov 2, 2026 | Live | Audio still says "Moose" while pages read "MNQ Professor" (per `docs/naming-map.md`); 22 duplicate-size groups (46 files) — size alone doesn't prove duplicate content; hash names are opaque to maintainers |
| Teacher voice (TTS) | Browser speechSynthesis, male-hint voice scoring, tap-to-enable, pitch/rate tuning, "no male voice found" honest note | `teacher-studio.html`, `learning-center.html`, `platform.html` | Static read: getVoices + male/female name lists in all three; 0 MP3s in teacher/learning (TTS only) | Built | **Phone EN/ES audibility + male voice unconfirmed by Josue** (pre-#12: no speech + female voice) |
| Greeting videos | EN + ES professor greeting | `professor-greeting-v2-EN/ES.mp4` | Live 200, sizes match blobs; linked from index + platform | Live | Spoken audio predates MNQ Professor naming |
| GEO foundation | robots (AI crawlers allowed + sitemap line), sitemap 26, llms.txt 26 links + honest statuses | `robots.txt`, `sitemap.xml`, `llms.txt` | Read in full at SHA; live 200 | Live | llms.txt still calls learning-center "Integrated teacher preview" and teacher "3D Teacher Studio" (naming drift); canonical missing on 20/26 pages |
| Docs / decision records | Curriculum audit, QA-SEO audit, completion package, naming map | `docs/*.md` (4) | Read completion + naming map in full | In repo | Completion doc now stale (says NOT merged/NOT published, sitemap 7, GEO orphaned — all superseded by PR #14/#16); naming map references 4 `*-candidate-*.html` files **absent from repo** |
| Root planning docs | Mission, Phase 1 curriculum/report/reusable materials | `MISSION-AND-LEGACY.md`, `PHASE1-*.md` (3) | Metadata verified (5,671 / 18,471 / 5,876 / 9,991 B) | In repo | README describes only `index.html` + mission — stale vs 26-page site |

## 3. Storage keys (complete grep of 26 HTML + progress.js)

| Key | Written/read by | Shape | Notes |
|---|---|---|---|
| `mqu.p1.v1` | `phase-1/progress.js` (write), `learning-center.html` (read) | `{ "module-1": {answers:{0:true}, total, visited}, … }` | EN and ES write the **same** `module-N` record — finishing a module in one language marks it complete in the other |
| `mqu.platform.v1` | `platform.html` only | `{lang, done[], best{}, …}` | Platform lesson/quiz progress + language; `?lang=` wins over saved |
| `mqu.sim.journal.v1` | `platform.html` **and** `learning-center.html` | Platform: simulator trade entries · Learning: `{at, call, answer, ok}` | **Shared key, two incompatible entry shapes** — each surface can pollute the other's journal rendering |
| `mqu.teacher.preview.v1` | `learning-center.html` only | Array of completed lesson indexes | "preview" baked into the production key name; teacher-studio writes nothing, so the two 12-lesson surfaces don't share progress |
| `mqBriefLang` | `morning-brief.html` only | `"en"` / `"es"` | Naming-convention outlier (no `mqu.` prefix, no version) |

No `sessionStorage`, no cookies, no accounts, no network writes found in any page. All progress is browser-only — consistent with the public copy.

## 4. Defects, ranked

### P0 — teach wrong / mislead the student

1. **Learning Center Confirm/Wait/Reject is random-graded.** `gen()` builds a random-walk chart, then picks the answer independently: `scenario=["confirm","wait","reject"][Math.floor(Math.random()*3)]`; grading is `ok = call === scenario`. The chart does not determine the correct answer, so a disciplined read can be marked wrong and a guess marked right — the opposite of the lesson. (Teacher Studio does this correctly: deterministic `cur().call` per lesson, Math.random ×0.) Journal entries record the random `answer`, so the practice journal is also untrustworthy.
2. **Live page says "PREVIEW — NOT PUBLISHED."** `learning-center.html` brand line, `<title>` "Integrated Teacher Preview", nav `aria-label="Preview"`, "Reset my preview progress", Q&A "No subscription in this preview", storage key `mqu.teacher.preview.v1`, llms.txt "Integrated teacher preview" — all live on GitHub Pages since PR #14. A student (or AI search engine) is told the published page is unpublished.
3. **Risk Lab math contradicts the stated $369 rule.** Both teacher surfaces compute `risk$ = points × $2` with **zero fees/slippage** (`commission`/`slippage` occur 0 times in either file), while About/FAQ define the $369 cap as *including estimated fees and slippage*. Both also headline **"Max contracts in cap"** (`Math.floor(cap/(riskPts*2))`, defaults → 9 contracts) while the paper rule taught everywhere else is **1 MNQ**. Wording invites multi-contract sizing the curriculum forbids.

### P1 — broken student journey / acceptance blockers

4. **Teacher Studio progress is not persisted.** 0 `localStorage` in `teacher-studio.html`; "Your progress 0%" resets every visit, while Phase I, platform, and learning-center all persist. Three progress systems, none shared: platform 9 lessons (`mqu.platform.v1`), teacher-studio 12 (none), learning-center 12 (`mqu.teacher.preview.v1`), Phase I 8 modules (`mqu.p1.v1`).
5. **Phone EN/ES voice unconfirmed.** Male-voice TTS code exists in all three teacher surfaces, but Josue has not confirmed audible, male, EN **and** ES speech on his phone since PR #12. Until he hears it, voice is built-not-accepted.
6. **Shared journal key, incompatible shapes** (`mqu.sim.journal.v1`, §3) — learning-center judgment entries land in the platform simulator journal and vice versa.
7. **Lesson-count / identity drift.** Index: professor "has 9 lessons"; platform dashboard 0/9 but its own banner says twelve; teacher/learning 12. Instructor is "MNQ Professor" (index/platform, official per naming map) but "Your M&Q Instructor" (teacher/learning, 0 occurrences of "MNQ Professor" in either). Recorded audio still says "Moose."

### P2 — stale, duplicated, inconsistent

8. **Morning Brief stale + duplicated.** Pilot framing from Dec 1, 2026, the "No brief today" block printed twice, no canonical, reachable only via platform/phase-1. Continue-or-close decision still owed.
9. **Nav still uneven after PR #16.** Fixed: index/platform/teacher now link about/faq/newsroom/learning-center. Remaining gaps: index has no direct teacher-studio/morning link; about/faq/newsroom link neither learning-center, morning, nor Phase I; learning-center links neither morning nor Phase I; morning-brief links only platform + Phase I.
10. **Canonical/structured data thin.** Canonical on 6/26 pages (index, about, platform, teacher, newsroom, faq); missing on learning-center, morning-brief, and all 18 Phase I pages. JSON-LD only on about/faq/newsroom. 2× `<h1>` on about + platform. 0 static aria attributes on about/faq/newsroom + all Phase I pages (progress.js injects some at runtime).
11. **Duplicated surfaces.** Three teacher implementations (platform professor, teacher-studio, learning-center) each with own lessons/Q&A/Risk Lab/voice picker; two Risk Labs + platform sizing; platform carries two journals (simulator + trade journal) plus a session-only issue board. `gv2-en.jpg` reused on index/platform/learning while teacher-studio embeds a separate base64 image (~135 KB of its 210 KB).
12. **Stale docs.** README (2 files described), `docs/university-completion-2026-12-18.md` (pre-merge state), llms.txt "preview" wording, Phase I hub "In development" badge, naming map's 4 candidate files absent from repo (abandoned references), repo description on GitHub says "Learn proven trading principles" — "proven" sits badly next to the no-profit-promises standard.
13. **Unverified external dependency.** Platform's "Open the simulator separately" points to a `muse.ai/s/…` share link; a status fetch from here returned no HTTP code (proxy/network), so it is **unverified, not proven broken**. If that share dies, the button dead-ends. Google Fonts is the other external dependency (19 pages).
14. **Broken internal links: none found.** All 68 distinct `href` values resolve to existing files/anchors by inspection; every sitemap URL returned 200. (`phase-1/favicon.svg` 404s but nothing links to it — pages correctly use `../`/`../../favicon.svg`.)

## 5. Live verification (Dec 18, 2026, this audit)

35/35 URLs HTTP 200 with byte sizes identical to blobs at `dfa378b`: `/`, about, platform, teacher-studio, learning-center, morning-brief, newsroom, faq, phase-1 hub + 8 EN modules, es hub + 8 ES modules, sitemap.xml, robots.txt, llms.txt, favicon.svg, gv2-en.jpg, both greeting MP4s, phase-1/progress.js, voice/README.txt. **Publication is proven; live = main `dfa378b`.** The known FAILs above are therefore live defects, not preview-only issues.

## 6. Phase 1 acceptance closure list

Each item needs the named evidence before it can be called done. Order = student harm first.

- [ ] **Deterministic grading** in learning-center: scenario derived from chart structure (boundary/confirmation/alignment), same chart + same call = same verdict, EN/ES feedback explains *why* from the chart. Evidence: seeded scenario set reviewed + repeat-run check.
- [ ] **Remove every PREVIEW label** from the live learning-center (brand, title, nav aria, reset button, Q&A copy, llms.txt) and rename/migrate `mqu.teacher.preview.v1` → production key without losing existing student progress. Evidence: grep `preview` = 0 on live page (sample-data label excepted, if kept and clearly labeled).
- [ ] **Risk Lab honesty (both surfaces):** include estimated fees/slippage in planned risk or label the number "before fees/slippage — cap check incomplete"; replace "Max contracts in cap" with 1-MNQ rule language (e.g. "contracts allowed under M&Q paper rules: 1; arithmetic max in cap: N — not a recommendation"). Evidence: default case recomputed by hand, EN/ES parity.
- [ ] **Persist Teacher Studio progress** and decide one progress model across platform/teacher/learning/Phase I (shared keys or explicit per-surface labels). Evidence: complete a lesson, reload, progress survives; reset works.
- [ ] **Separate journal schemas** (`mqu.sim.journal.v1` split or versioned entry types with render guards). Evidence: entries created on each surface render correctly on both.
- [ ] **Josue phone voice acceptance:** audible male EN + ES in teacher-studio and learning-center, tap-to-enable works, volume/voice name noted. Evidence: Josue confirms item by item (Android ≠ iPhone).
- [ ] **375/390px student acceptance:** index → Phase I module → teacher lesson → simulator call → Risk Lab, no horizontal scroll, tap targets usable. Evidence: screenshots or Josue phone pass.
- [ ] **Unify counts and name:** 9 vs 12 lessons resolved everywhere (index, platform dashboard, banners); "MNQ Professor" used on teacher/learning or founder-approved alternative recorded; decide re-record vs accept "Moose" in audio.
- [ ] **Nav + canonical completion:** every root page links the full set (home, platform, teacher, learning, Phase I EN/ES, morning, about, faq, newsroom); canonical on all 26; single `<h1>` per page.
- [ ] **Morning Brief decision:** relaunch with dated editions, or close the pilot honestly on the page; remove duplicated block either way.
- [ ] **External simulator link:** verify the muse.ai share opens for a logged-out student, or remove/replace with the in-page simulator. Evidence: logged-out fetch/screenshot.
- [ ] **Docs refresh:** README site map, completion doc superseded note, naming-map candidate references resolved, llms.txt wording, GitHub repo description without "proven."
- [ ] **Phase I progress language decision:** EN/ES shared module record kept (documented as intentional) or split per language; hub "In development" badge corrected.

## 7. Bottom line

The University is genuinely live and substantially built: 26 pages, 16 Phase I modules EN/ES with corrected curriculum (PR #15), GEO foundation complete (PR #16), 160 recorded voice lines all referenced, honest no-broker/no-profit framing throughout. Phase 1 closure is not more features — it is fixing the three P0 honesty defects (random grading, live PREVIEW label, Risk Lab vs $369/1-MNQ), persisting teacher progress, and Josue's phone voice/layout acceptance. Nothing in this audit required or made any merge, publish, spend, or external connection.
