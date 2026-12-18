# M&Q University — Professional Simulator Audit & Redesign Spec

**Date:** December 18, 2026 (evening ET)  
**Mode:** Audit-only. No repository files were edited, merged, or published for this report.  
**Founder direction incorporated:**

1. The simulator must look like a **real institutional futures-trading dashboard / Command Center**, not a cartoon, game, or classroom toy.
2. It remains **simulated only**, with persistent simulated-data labeling. No broker, no live orders, no real money, and no profit promises.
3. The visual baseline is the **MNQ Scalp Stacks Command Center** palette and geometry verified in `~/workspace/cmd-dash-audit/web/style.css`.
4. The target layout is a **teaching side panel plus three synchronized charts — 15m / 5m / 1m** — in Command Center style.
5. The teacher explains in a structured way while the student makes and presses the decision.

## Executive verdict

**Current state: FAIL for the professional-terminal standard; PASS for several honesty foundations.**

The content model is closer than the visual model. The platform simulator already has three synchronized timeframes, RSI, replay, a simulated order ticket, Six Gates, Strategy B context, WAIT journaling, and strong simulated-only copy. The learning-center simulator already has deterministic seeded scenarios, a 144px teacher side picture, Confirm / Wait / Reject, and a $369 Risk Lab default.

What makes it read as unprofessional is the accumulated visual language around that substance:

- indigo/purple simulator panels (`#1e1e42`, `#101028`, `#141428`, `#3a3a5e`);
- Verdana inside the full simulator and Georgia in the guided simulator/teacher widget;
- bright green/orange/red/cyan chart and button colors;
- emoji in headings and controls;
- large rounded cards, pill/chip controls, stacked gold/green badges, and oversized “big buttons”;
- a bobbing teacher avatar and pulsing microphone;
- a narrow 860px page shell that squeezes a three-chart terminal;
- a one-chart guided simulator that does not yet match the platform’s three-chart teaching model;
- teacher explanations delivered as one speech/guide paragraph instead of an auditable Context / Confirmation / Risk / Decision panel.

There are also two rule-enforcement gaps that a visual redesign must not paper over:

- **Platform `#mqSim` does not enforce the $369 cap or 1-MNQ rule.** Its risk-budget input defaults to $100 but can be raised without a $369 ceiling, and sizing can return multiple contracts.
- **Learning-center Risk Lab defaults to $369 but lets the student edit the cap above $369 and excludes fees/slippage from the displayed risk.** It labels that exclusion honestly, but the cap check is therefore incomplete.

The redesign should therefore be treated as a **terminal-shell and teaching-panel rebuild over the existing simulated logic**, with the $369/1-MNQ enforcement fixed as part of acceptance — not as a color-only reskin.

---

## 1. Scope, sources, and method

### 1.1 Files inspected

| Source | Role in this audit | SHA-256 at inspection |
|---|---|---|
| `~/workspace/university-master-dec18/pr-files/platform.html` | Full simulator (`#mqSim`), immediate platform shell, teacher/classroom surfaces | `0394c6a53c0f20cbe11897a167e6d85bf6caadd6ce2af3c2d5eab6a81c4ba85d` |
| `~/workspace/university-master-dec18/pr-files/learning-center.html` | Guided simulator, teacher side picture, Risk Lab | `24a1340bf18b82a43908d5870c352186b05ecae380841102fac31783e9cca9e0` |
| `~/workspace/university-master-dec18/pr-files/assets/teacher-widget.js` | Supplemental inspection because it is the existing floating ~1.5in teacher tile used by the learning center | `b06f03489800c74091871b55232d19cf20f3adad7db23fc77de7d411d33f7447` |
| `~/workspace/university-master-dec18/PHASE0-AUDIT.md` | Prior defect/context audit; checked against the newer `pr-files` copies | — |
| `~/workspace/cmd-dash-audit/web/style.css` | Command Center token baseline | `c715e97ee5d9a34f24de496d0fd3e35e7ae609112616202181501edf9e3d2a1f` |

Line numbers below are approximate references to those inspected local copies. They will drift after any edit; the selector/value is the durable identifier.

### 1.2 What was and was not tested

- **Tested by static inspection:** selectors, colors, fonts, radii, animation, emoji/glyphs, layout breakpoints, chart-drawing colors, simulated-only copy, risk formulas/defaults, teacher explanation structure, EN/ES string presence.
- **Not tested:** live rendering, Josue’s phone, 375px/390px screenshots, audible EN/ES teacher voice, tap flows, canvas sharpness on device, floating-tile overlap in a real browser, external full-screen simulator link.
- No claim in this report should be read as phone acceptance. Those items are marked **NOT TESTED** in §8.

### 1.3 Phase 0 items already changed in `pr-files`

The Phase 0 audit remains useful, but three of its findings no longer describe the inspected `pr-files/learning-center.html` in the same way:

1. **Random grading appears fixed in the inspected copy.** Scenarios are now deterministic objects (`wait`, `confirm`, `reject`) with seeded candle generation at `learning-center.html:99-106`, rather than an independently random answer.
2. **The visible “PREVIEW — NOT PUBLISHED” label is gone.** Remaining “preview” references are the labeled sample-data button at line 60 and the legacy storage key `mqu.teacher.preview.v1` at lines 84-85 and 144.
3. **“Max contracts in cap” is gone from the learning-center Risk Lab.** The remaining Risk Lab problem is narrower: editable cap above $369 and fees/slippage excluded from the risk number at lines 50 and 126-129.

The shared journal-key concern from Phase 0 still deserves regression testing: both surfaces use `mqu.sim.journal.v1` (`platform.html:1226-1227`; `learning-center.html:125`).

---

## 2. Target product definition: institutional terminal, simulated only

### 2.1 What “professional” means here

The redesigned simulator should read, at first glance, as a restrained futures workstation:

- black/graphite surfaces with hairline dividers;
- dense but legible data hierarchy;
- tabular/monospace numerals for prices, clock, risk, P&L (sim), and journal values;
- small uppercase panel labels;
- rectangular 4px-radius controls;
- muted green/danger used only for directional/status meaning;
- gold reserved for brand, focus, selected state, VWAP/boundary emphasis, and the teacher’s active explanation — not as a fill for every button and badge;
- no emoji, mascot motion, party feedback, or game-like reward language;
- charts with price axis, time axis, last-price tag, session/scenario label, indicator legend, and simulated watermark;
- a teaching rail that looks like an analyst/instructor panel beside the charts, not a speech bubble.

“Real dashboard look” must never become “looks live.” The terminal grammar is borrowed; the data status is not ambiguous.

### 2.2 Persistent simulated labeling — non-negotiable

Simulated status must survive scrolling, chart expansion, screenshots, teacher expansion, and journal review. Minimum persistent labels:

| Surface | Required label |
|---|---|
| Sticky terminal status bar | `SIMULATED DATA · EDUCATION ONLY · NO BROKER · NO LIVE ORDERS` / ES equivalent |
| Every chart panel header | `SIM` tag beside timeframe, e.g. `15M · SIM` |
| Every chart canvas/SVG | Low-contrast diagonal or corner watermark: `SIMULATED` |
| Order ticket | Header `SIMULATED ORDER TICKET`; buttons `BUY (SIM)`, `SELL (SIM)`, `WAIT`, `CLOSE (SIM)` |
| Position/P&L | `Open P&L (sim)`, `Result (sim)` on every value, not only in a footnote |
| Teacher panel/tile | `Teacher · Simulated exercise` and scripted/live-AI status stated honestly |
| Journal | Column/field label `Result (sim)`; WAIT entries labeled as decisions, not missed trades |
| Expanded/full-screen chart | Same sticky banner + watermark; expansion must not strip context |
| External simulator link, if retained | Destination must carry the same labels; otherwise remove the link rather than send students to an unverified surface |

The current platform banner copy is strong (`platform.html:234`, footer line 322), but it is not sticky and the canvases themselves carry no simulated watermark. The learning-center canvas does draw `SIMULATED — education only` (`learning-center.html:114`), which is the correct instinct, but its typography/color treatment needs to move to the terminal system.

### 2.3 Layout target: teaching side panel + 15m / 5m / 1m

#### Desktop / wide tablet (≥1024px)

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ SIMULATED DATA · EDUCATION ONLY · NO BROKER · MNQ (SIM) · clock · EN/ES    │
├──────────────────────────────────────────────┬───────────────────────────────┤
│ 15M · SIM  Context / structure               │ TEACHER — SIMULATED EXERCISE  │
│ chart + RSI strip                            │ [teacher tile ~144px]         │
├───────────────────────┬──────────────────────┤ 1 Context                     │
│ 5M · SIM Confirmation │ 1M · SIM Trigger     │ 2 Confirmation                │
│ chart + RSI strip     │ chart + RSI strip    │ 3 Risk                        │
├───────────────────────┴──────────────────────┤ 4 Decision: Confirm/Wait/Reject│
│ Replay controls · scenario · speed           │ Voice: Play / Stop / Mute     │
├──────────────────────────────────────────────┴───────────────────────────────┤
│ Simulated order ticket · Six Gates · Strategy B state · Position (sim)      │
├──────────────────────────────────────────────────────────────────────────────┤
│ Student journal (sim)                                                        │
└──────────────────────────────────────────────────────────────────────────────┘
```

Acceptable variant: three equal chart columns with the teaching rail on the right, provided the terminal breaks out of the current 860px shell and each chart remains legible. The hierarchy above is preferred because it teaches the roles: **15m context first, 5m confirmation, 1m trigger**, while keeping all three synchronized and visible.

Requirements:

- Teaching rail is **sticky** on desktop (`position: sticky`, below the simulated status bar) and independently scrollable if its content exceeds viewport height.
- Teacher tile in the rail is approximately **144×144px** (~1.5in at 96 CSS px/in), with the structured explanation immediately below/beside it — not hidden behind a tap.
- Charts share one replay clock/cursor. Stepping or playing updates 15m, 5m, 1m, RSI, teacher context, gates, ticket, and position together.
- The order ticket must not be covered by the floating teacher. On desktop the teacher lives in the rail; a floating duplicate should not compete with it inside the simulator.
- Outside the simulator, the floating teacher tile may persist, but entering the simulator should dock it into the teaching rail or minimize it clear of controls.

#### Mobile (375px and 390px acceptance widths)

Stack in teaching order; do not shrink a desktop terminal until it is unreadable:

1. Sticky simulated status bar (compact, wraps to two lines maximum).
2. Teacher summary strip: 96-112px tile, current step, one-line decision state, Expand explanation.
3. 15m chart + RSI.
4. 5m chart + RSI.
5. 1m chart + RSI.
6. Structured explanation: Context / Confirmation / Risk / Decision as stacked sections or an accordion with all four headings visible.
7. Confirm / Wait / Reject or Buy (sim) / Sell (sim) / Wait controls.
8. Risk ticket, gates, position.
9. Journal.

Mobile rules:

- No page-level horizontal scrolling at 375px or 390px.
- Minimum 44px touch height for decision, replay, voice, and language controls.
- The floating teacher must not obscure chart labels, decision buttons, or the order ticket. Preferred mobile behavior is a docked summary strip plus expandable bottom sheet; if floating, it must be minimizable to ≤64px and snap clear of the bottom control area.
- Sticky elements combined (simulated bar + teacher strip + decision bar, if any) must leave a usable chart viewport and must not trap scroll.
- Journal table converts to stacked records or a contained scroll region with a visible `Result (sim)` label; the page itself must not scroll sideways.

### 2.4 The one-chart vs three-chart gap

This is a substantive teaching gap, not only a styling gap:

- `platform.html:257-261` already presents **15m, 5m, and 1m** chart cards, each with RSI 14.
- `learning-center.html:41-55` presents **one** 720×380 canvas, one guide paragraph, Confirm/Wait/Reject, and the teacher side picture. It has no 15/5/1 role separation, no RSI panels, no EMA/VWAP legend, and no timeframe-agreement evidence panel.

**Spec:** the guided simulator must be brought to the same three-chart evidence model as the platform, or the two surfaces must be consolidated so students are not taught two different chart-reading workflows. A reskin that leaves the learning center at one chart is a **FAIL** against the founder layout direction.

---

## 3. Findings — every cartoonish/unprofessional element

Severity key: **P0** = misleads or breaks a stated rule; **P1** = blocks the professional-terminal standard; **P2** = polish/consistency.

### 3.1 Platform shell around the simulator (`platform.html`)

| # | Element | Evidence | Why it reads unprofessional | Severity |
|---|---|---|---|---|
| 1 | Misnamed/parchment palette | `:root` line 10: `--indigo:#0A0A0A`, `--parch:#EDE6D6`, `--silver:#C8C2B0`; body line 11 | “Indigo” is actually black; parchment/silver text gives a storybook/classroom feel rather than Command Center ivory/muted. Token names no longer describe values. | P2 |
| 2 | Narrow page shell | `.wrap{max-width:860px}` line 12 | A three-chart terminal is squeezed into a reading-column width. Charts, ticket, gates, and journal cannot breathe or align like a workstation. | P1 |
| 3 | Stacked shout badges | `.badge` line 13; markup lines 122-123 (gold badge, then green `#3f7a3a` badge) | Two full-width filled banners compete with the simulated-data warning and read as promotional stickers. “NOW LIVE” also sits dangerously close to simulator language even though it means the page is published. | P1 |
| 4 | Oversized rounded language/chip buttons | `.langrow button,.chipbtn` line 17: 11px padding, 9px radius, 2px silver border, 15px text | Consumer-app segmented control, not terminal toolbar. Reused for classroom scenario/replay controls, spreading the style into teaching surfaces. | P1 |
| 5 | Large soft cards | `.card` line 19: 14px radius; headings line 20 | Rounded floating cards are the dominant geometry. Command Center panels are graphite, hairline-bordered, 4-6px radius. | P1 |
| 6 | Bright “big button” system | `.bigbtn` lines 22-23: green `#3f7a3a`, blue `#2e6da4`, gold, grey `#555`; 10px radius, 16px text | Full-width saturated buttons look like a mobile game/course app. Blue in particular has no Command Center role. | P1 |
| 7 | Purple speech bubble | `#speech` line 30: background `#141428`, border `#3a3a5e`, 10px radius | The teacher’s words sit in an indigo chat bubble — the exact purple family the founder flagged — instead of an analyst note panel. | P1 |
| 8 | Bobbing avatar | Lines 31-32: `#avatarBox.speaking #profAvatar{animation:bob .5s … infinite alternate}`, translateY −4px | Mascot motion. A professional instructor tile does not bounce while speaking. Also no `prefers-reduced-motion` handling was found. | P1 |
| 9 | Giant circular pulsing mic | `.micbtn` lines 33-35: 76×76px gold circle, 32px glyph, red `#c0392b` pulse ring | Voice-assistant toy geometry; the pulse draws more attention than risk/decision controls. | P1 |
| 10 | Pill phase tags | `.phaseTag` line 41: 20px radius pill | Pill badges throughout make status look like social-app tags rather than terminal state labels. | P2 |
| 11 | Saturated feedback blocks | `.feedback.good/bad` line 48: `#1e3d1e` / `#402020` full blocks | Quiz-game correct/incorrect panels. Terminal feedback should be a ruled note with a left status border and evidence text. | P2 |
| 12 | Chunky progress/dashboard tiles | `.prog` line 49; `.dashGrid` lines 50-51 with 20px gold numerals | Gamified progress tiles; gold is used as decoration rather than meaning. | P2 |
| 13 | Dashed disclaimer box | `.disc` line 52: dashed `#555` border, 10px radius | Dashed rounded box reads as a coupon/placeholder, weakening a serious risk disclosure. | P2 |
| 14 | Emoji headings/navigation | Line 116 📚; 137 🎓; 163 🎓; 177 📚; 183 📖; 199 🎯; 227 🖥️; 329 📈; 344 🎯; 348 📓; 353 📌; 359 🐞 | Emoji are the clearest cartoon signal. They also render inconsistently across phones and cannot be styled to the terminal system. | P1 |
| 15 | Emoji/glyph controls | Lines 156 🔊, 157 🐢, 166 🎙, 220 ✎, 325 ↗, 365 ✎, 368 ⧉ | Mixed emoji, dingbats, and arrows with different weights/baselines. Replace with text labels and, where needed, consistent inline SVG stroke icons. | P1 |
| 16 | Rounded teacher media | Video line 143 (12px radius, `#0d0d17` background); avatar line 150 (118px, 12px radius); drop-shadow line 26 | Soft media cards and shadow lift the teacher out of the terminal grid. The portrait itself is appropriate; its frame is not. | P2 |
| 17 | Gold-bordered teacher-studio card + amber CTA | Lines 136-139 | The whole card is outlined in gold and filled with a large amber button, so promotion outranks chart/risk information. | P2 |
| 18 | Inline-style sprawl | 119 `style=` occurrences in `platform.html`, including classroom rendering lines 623-658 | Inline colors/radii bypass tokens, guaranteeing drift. The redesign needs one scoped token layer; inline style should be limited to computed geometry. | P1 |
| 19 | Bright classroom chart accents | Line 499: `#8fe08a`, `#e08a8a`; line 607 range labels; lines 614/619 VWAP `#ff3838`/`#ff6b6b`; line 644 VWAP `#ff6b6b`; line 647 chips `#8fe08a`/`#ffb3b3`; line 651 rounded evidence box | Neon/pastel teaching annotations do not match muted Command Center green/danger and make evidence look like stickers. | P1 |
| 20 | Party feedback | Line 781: `🎉` on 100% quiz score | Celebration emoji undermines disciplined, risk-first tone. Feedback should state evidence and next step. | P2 |
| 21 | External full-screen simulator button | Line 325: blue `.bigbtn.alt` linking to a `muse.ai` share URL | Visually off-system and functionally unverified in this audit. A professional terminal should expand in place with labels intact, or the external destination must be verified to the same standard. | P1 |

### 3.2 Full simulator `#mqSim` (`platform.html:59-105`, markup 226-326, logic 1092-1365)

| # | Element | Evidence | Why it reads unprofessional | Severity |
|---|---|---|---|---|
| 22 | Purple panel token | Line 63: `--panel:#1e1e42` | This is the founder-flagged purple. Every chart card and simulator card inherits it (lines 79, 86), so the whole terminal sits on indigo. | P1 |
| 23 | Purple-black chart canvas | Line 82: `background:#101028` | Charts glow indigo against the black page instead of sitting on Command Center black/graphite. | P1 |
| 24 | Verdana terminal font | Line 63 `font-family:Verdana,Geneva,sans-serif`; canvas labels lines 1126, 1140, 1152 `10px Verdana` | Verdana’s wide, dated letterforms instantly separate the simulator from the Command Center’s system-ui. Canvas text inherits the same problem. | P1 |
| 25 | Bright semantic colors | Line 63: `--green:#3fb97f`, `--red:#e4572e` (orange-red), `--cyan:#57c7d4`; candles/EMA/VWAP lines 1129-1141; RSI gold line 1153 | Saturated mint/orange/cyan palette reads as a demo chart library, not muted institutional green/danger. Cyan is defined but effectively unused — a stray token. | P1 |
| 26 | Red used for three meanings | Down candles, VWAP, and stop all use `#e4572e` (lines 1129, 1134-1141, 1138); sell button line 76 | A student cannot tell at a glance whether red means down candle, VWAP, stop, or sell action. Professional terminals keep indicator, risk, and direction colors separable, with labels. | P1 |
| 27 | Centered poster header | Lines 65-67: centered header, 21px gold H1 with 1px letter-spacing; markup lines 230-233 | Looks like a standalone web-page title inside a card, not a terminal status bar with instrument/scenario/clock/state. | P1 |
| 28 | Alarm banner styling | `.sim-banner` line 68: `#3a1420` background, red border, `#ffb59d` text, 8px radius; markup line 234 | Copy is correct; presentation is a rounded alert sticker and it scrolls away. It should become the persistent graphite status bar with a danger/gold rule. | P1 |
| 29 | Rounded chart/card geometry | Simulator radius 10px line 63; chart cards/cards 10px lines 79/86; canvas 6px line 82; position card dashed gold line 105 | Soft nested rounding (card inside card inside card) is consumer UI. Terminal panels share hairlines and 4px radius. | P1 |
| 30 | Generic bold buttons | Lines 71-76: 6px radius, bold text, gold primary, saturated green buy, orange-red sell | Buy/Sell look like game actions. No distinct WAIT treatment of equal dignity; WAIT is a journal button in another panel (line 310), not part of the decision cluster. | P1 |
| 31 | Transport glyphs | Markup lines 247-250 ▶ ⏭ ⏮ ↺; JS lines 1273-1274 ▶/⏸; buy/sell triangles lines 275-276 | Glyphs render at inconsistent weights and sizes across devices. Use labeled rectangular controls with consistent SVG icons or text only: Play/Pause, Step, Back, Reset. | P2 |
| 32 | Pill gate indicators | `.pill` lines 97-100: 20px radius; rendered line 1179 as ✓/— pills | Six Gates become sticker badges. A terminal checklist uses square status cells, PASS/FAIL/WAIT text, and evidence values. | P1 |
| 33 | No price/time axis discipline | `drawChart` lines 1108-1142: five horizontal gridlines with right-side prices; no time axis, no last-price tag, no session boundary, no watermark, legend only `EMA21`/`VWAP` text at lines 1140-1141 | The chart lacks the furniture that makes a futures terminal credible: time labels, last price, range/boundary labels, scenario/session state, simulated watermark. | P1 |
| 34 | Fixed canvas bitmap, fluid CSS box | Markup lines 258-260: 640×250 / 640×90 canvases; CSS line 82 `width:100%;height:250px`, RSI 90px line 83 | On narrow screens the bitmap is squeezed horizontally while height stays fixed, distorting candles and shrinking labels. No device-pixel-ratio handling was found. | P1 |
| 35 | Identical price repeated as three headers | Lines 258-260 headers; JS line 1268 sets `px15`, `px5`, `px1` to the same last close | Correct synchronized data, but presented as three gold prices with no OHLC, change, range position, or role evidence. A terminal header shows timeframe role plus relevant state, not repetition. | P2 |
| 36 | Ticket reads as a form, not a risk panel | Markup lines 263-280; sizing lines 1066-1073, 1192-1205 | Risk budget/stop/target are loose inputs; per-contract risk and contracts are “big” text. Missing: planned risk total vs $369 cap, cap remaining, fees/slippage line items, reward, R:R, invalidation, and a hard NO TRADE state. | P1 |
| 37 | $369 cap not enforced | Risk input default $100, no max, line 267; `sizeContracts` lines 1070-1072 returns `Math.floor(riskDollars/per)` contracts with no $369 ceiling and no 1-contract limit; order placement lines 1280-1287 accepts `sz.contracts` | **Rule gap.** A student can set a budget above $369 and place a simulated multi-contract order. That contradicts the taught 1-MNQ / $369 paper rule even though the data is simulated. | P0 |
| 38 | Placeholder costs buried as muted text | Line 271; formula line 1070 includes 0.5pt slippage + commission | Including costs is good; presenting them as a muted footnote while the headline number is contract count is backwards. Costs belong in the risk table with “placeholder — not broker rates” labeling. | P2 |
| 39 | Strategy B verdict as colored sentence | `renderSB` lines 1207-1224; markup lines 290-299 | Range/zone/engulfing are compressed into one paragraph with a green/warn verdict. No boundary lines are drawn on the #mqSim charts and no structured teacher explanation consumes this state. | P1 |
| 40 | Journal as plain table with emoji-adjacent shell | Markup lines 301-317; rendering lines 1228-1238 | Table itself is appropriately plain, but it lacks simulated-result labeling in the header values, decision/evidence columns, and mobile record layout. WAIT shows `0 pts · $0`, which can read as a failed trade rather than a successful decision. | P2 |
| 41 | No teaching rail inside #mqSim | Markup lines 226-326 contains charts/ticket/gates/Strategy B/journal, but no teacher panel | The full simulator has the evidence and no instructor; the learning center has the instructor and insufficient evidence. The founder layout joins them. | P1 |
| 42 | Accessibility gaps in terminal | Focus outline exists globally line 27, but canvases lines 258-260 have no `role="img"`/aria-label or text summary; no reduced-motion rule found | A professional terminal must be operable and explainable without sight of the canvas. Teacher text summary can serve this if structured and live-region managed. | P1 |

### 3.3 Guided simulator (`learning-center.html`)

| # | Element | Evidence | Why it reads unprofessional | Severity |
|---|---|---|---|---|
| 43 | Georgia serif body | Line 4: `font-family:Georgia,serif`; headings line 7; gold H2 | Serif textbook styling conflicts with a futures terminal and with the platform’s system-ui. Numbers in the Risk Lab inherit serif forms. | P1 |
| 44 | Gold-on-black storybook palette | Lines 4-19: `#d4af37`, `#f0d27a`, `#f2efe6`, `#121216`, `#17171c`; 12px cards; 2-3px gold borders | Brighter, yellower gold than Command Center `#c9a227`, used for borders, headings, buttons, progress, and teacher frame simultaneously. Everything is highlighted, so nothing is. | P1 |
| 45 | One chart only | Canvas line 42; simulator markup lines 39-55 | No 15/5/1 synchronization, no timeframe agreement evidence, no RSI/EMA/VWAP panels. This is the largest layout gap against the founder direction. | P1 |
| 46 | Toy chart rendering | `draw` lines 109-114: gold dashed boundaries, bright candles `#2ecc71`/`#e74c3c` line 113, no axis/time/last-price/OHLC, boundary labels only | Candles float without terminal furniture. The `SIMULATED` text line 114 is correct but set in default canvas font/color treatment. | P1 |
| 47 | Emoji/glyph controls | Line 31 🔊; line 34 ▶; line 43 🎙; line 64 🎙; lesson buttons line 86 ▶ | Same cartoon signal as platform; microphone emoji is especially inconsistent with a professional instructor panel. | P1 |
| 48 | Pill chips and progress bar | `.bar` line 18 (99px radius); `.chip` line 19 (99px radius); chips rendered line 153 | Question chips and progress use social-app pill geometry. Terminal equivalents are rectangular command buttons and a thin ruled progress track. | P2 |
| 49 | Circular gold-ring teacher portrait | `.teacher` line 10 (12px radius, 2px gold); `.sidepic` lines 15-16 (144px circle, 3px gold border, gold guide text) | Size is right (~1.5in); the thick gold ring and centered caption make it a profile badge. Keep the portrait, thin the frame to graphite/gold hairline, left-align name/status. | P2 |
| 50 | Guide text as one gold paragraph | `.guide` line 16; `#guideText` line 54; `GUIDE` lines 115-116; `guide()` line 117 | Four spoken steps exist, but they are not labeled Context/Confirmation/Risk/Decision and carry no values. The student cannot audit what the teacher saw. | P1 |
| 51 | Decision buttons undifferentiated | Line 46: Confirm / Wait / Reject all inherit the same gold button style line 11 | The most important teaching moment has no visual hierarchy. WAIT must be as dignified as Confirm; Reject must be distinct without looking like an error. | P1 |
| 52 | Risk Lab cap editable above $369 | Line 50: cap input default 369, no `max`; `risk()` lines 126-129 compares against the edited cap | **Rule gap.** The cap is a suggestion the student can raise. Preserve $369 as a hard ceiling; a lower practice budget may be editable, a higher cap may not. | P0 |
| 53 | Fees/slippage excluded from cap check | Line 127 `risk$=rp*2`; line 129 labels “fees and slippage excluded — real planned risk must include them” | Honest label, incomplete check. A trade can show “within cap” while true planned risk including costs exceeds $369. | P0 |
| 54 | Risk inputs unlabeled by unit/role | Lines 48-51: Entry/Stop/Target/Max planned risk in a generic grid | No instrument, direction, contract count lock, point value, planned-risk total, cap remaining, or NO TRADE state styling beyond bold text. | P2 |
| 55 | Mobile teacher becomes sticky bottom card | Line 14 media query: `.sidepic` sticky bottom, 96px image | Intent is good, but a sticky card plus floating widget can cover decision/Risk Lab controls at 375/390px. Needs real-device/screenshot acceptance. | P1 / NOT TESTED |
| 56 | Duplicate teacher presence | Side picture lines 53-54 plus floating widget script line 160 | Student sees the teacher twice with two explanation surfaces. Dock one teacher in the simulator; do not run sidepic + floating tile + guide paragraph as three competing voices. | P1 |

### 3.4 Floating teacher widget (`assets/teacher-widget.js`, supplemental)

| # | Element | Evidence | Why it reads unprofessional | Severity |
|---|---|---|---|---|
| 57 | Georgia + bright gold tile | Lines 117-121: Georgia, 144px circle, 3px `#d4af37` border, heavy shadows `0 8px 28px #000a`, 14px panel | Floating social-profile bubble rather than a docked instructor tile. Shadow and gold ring dominate the chart beneath. | P1 |
| 58 | Pill name badge | Line 120: 99px radius badge over portrait | Nameplate should be a rectangular status strip below the portrait: name, simulated exercise, speaking/ready state. | P2 |
| 59 | Emoji/glyph buttons injected by JS | Lines 152 🎙, 154 ▶ | Even if page markup is cleaned, the widget reintroduces emoji at runtime. Acceptance grep must include JS-rendered strings. | P1 |
| 60 | Unstructured chat log | Lines 129, 157-160: last 8 messages as paragraphs | Conversation bubbles/log format cannot show Context/Confirmation/Risk/Decision evidence or what is missing. | P1 |
| 61 | Good foundations to keep | Context-grounded answers lines 27-75; honest no-context response lines 15/20, 34; scripted-fallback label lines 15/20; 144px tile line 118, 112px mobile line 130; minimize line 123 | The honesty model is right: do not invent chart observations, label scripted mode, keep the ~1.5in tile. Redesign the frame and explanation structure, not the honesty. | — |

### 3.5 What is already professional and must be preserved

- Simulated-only copy is explicit and repeated: `platform.html:138, 228, 234, 322, 377`; `learning-center.html:26, 40, 66, 150`.
- Three synchronized timeframes with RSI already exist in `#mqSim` (`platform.html:257-261`), with one session VWAP definition (lines 1115-1119) and EMA21 (lines 1114, 1132-1140).
- Replay/step/back/reset and scenario selection already exist (`platform.html:237-255`, 1273-1294).
- Six Gates and Strategy B state already exist as structured data (`platform.html:1166-1191`, 1207-1224, 1315-1332) — they need presentation and teacher consumption, not reinvention.
- Guided scenarios are deterministic and explain the disciplined answer (`learning-center.html:99-102`, 121-125).
- Teacher context grounding and refusal to invent observations already exist (`teacher-widget.js:27-75`).
- Focus-visible outlines exist (`platform.html:27`; `learning-center.html:12`; `teacher-widget.js:126`).
- EN/ES coverage is substantial in both simulators (`platform.html:1094-1096`, 1306-1312; `learning-center.html:26-66`, 95-96, 115-116). The redesign must preserve parity, including canvas and teacher text.

---

## 4. Professional design tokens — Command Center baseline

Verified baseline source: `~/workspace/cmd-dash-audit/web/style.css:1-10` (palette), `:18` (system-ui), `:39/:53/:168/:176` (4px radius), `:144` (muted green `#6fa287`). The simulator spec adopts those values directly; new tokens below are only functional extensions (grid, chart series, status) derived from them.

### 4.1 Palette

| Token | Value | Use |
|---|---|---|
| `--mq-black` | `#0a0a0b` | Page/terminal background, chart background |
| `--mq-graphite` | `#1b1d21` | Panel background, teaching rail, ticket |
| `--mq-graphite-2` | `#24272d` | Raised cells, inputs, gridlines, dividers |
| `--mq-gold` | `#c9a227` | Brand rule, focus ring, selected state, VWAP, active teacher step |
| `--mq-gold-soft` | `#e8d9b8` | Panel headings, boundary labels, secondary emphasis |
| `--mq-ivory` | `#f2eee3` | Primary text, EMA21, entry line |
| `--mq-muted` | `#9a958a` | Labels, axis text, secondary data |
| `--mq-danger` | `#b0483e` | Down candles, stop line, sell/NO TRADE, simulated-status accent |
| `--mq-green` | `#6fa287` | Up candles, target line, buy/confirm, PASS |
| `--mq-border` | `#24272d` | Hairline panel/control borders (graphite-2) |
| `--mq-grid` | `#24272d` at full or reduced alpha | Chart grid; never purple, never bright |
| `--mq-watermark` | `#9a958a` at ~10-14% alpha | `SIMULATED` chart watermark |

Rules:

- **Banned in simulator/teacher surfaces:** `#1e1e42`, `#101028`, `#141428`, `#3a3a5e`, `#57c7d4`, `#3fb97f`, `#e4572e`, `#2ecc71`, `#e74c3c`, `#ff3838`, `#ff6b6b`, `#8fe08a`, `#ffb3b3`, `#2e6da4`, `#3f7a3a`, `#d4af37`, `#f0d27a`. If a color is needed, derive it from the table above.
- Gold is an accent, not a fill system. Filled gold is reserved for the primary teacher/decision action and selected state, with black text.
- Green/danger always pair with text (`PASS`, `NO TRADE`, `BUY (SIM)`) — never color alone.
- No gradients. No drop shadows except one restrained shadow on the floating/docked teacher panel when it overlays content.

### 4.2 Typography

| Role | Spec |
|---|---|
| UI/body | `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` (Command Center stack, `style.css:18`) |
| Numerals/prices/clock/risk | `ui-monospace, Menlo, Consolas, monospace` or `font-variant-numeric: tabular-nums`; right-align in tables/ticket |
| Terminal title | 15-16px, 700, ivory; simulated status beside it, not a poster H1 |
| Panel label | 11px, 700, uppercase, letter-spacing .08em, gold-soft or muted |
| Body/explanation | 14px / 1.5, ivory; teacher sections 14-15px for phone legibility |
| Data/axis/journal | 12-13px; canvas axis labels ≥11px at rendered size |
| Banned | Verdana and Georgia anywhere in simulator, teaching rail, floating tile, canvas labels, or JS-rendered teacher text |

Serif may remain elsewhere in University editorial pages if the founder wants it; it must not enter the terminal. The simulator should look like the Command Center even when embedded in a University page.

### 4.3 Geometry, spacing, controls

- **Radius:** 4px for panels, cards, inputs, buttons, tags, journal records. Exceptions: teacher portrait crop (circle or 4px rectangle — see §5.2) and status dot. No pills, no 99px chips, no 10-14px cards.
- **Borders:** 1px `--mq-border`. A 2-3px gold left rule may mark the active teacher section or simulated status bar; do not outline whole cards in gold.
- **Spacing:** 4px grid. Panel padding 12px desktop / 10px mobile; chart-card padding 8px; control gap 8px; section gap 12-16px. Density should feel like a workstation, not a landing page.
- **Buttons:** rectangular, 4px radius, 1px border, 13-14px semibold text, minimum 40px height desktop / 44px mobile.
  - Primary (teacher guide / confirm plan): gold fill, black text.
  - Buy (sim): muted green fill or graphite with green border/text; label always includes `(SIM)`.
  - Sell (sim): danger fill or graphite with danger border/text; label always includes `(SIM)`.
  - Wait: graphite-2 fill, gold-soft text, gold border — equal size and dignity; WAIT is a decision, not a disabled state.
  - Reject: graphite fill, danger text/border, distinct from Sell.
  - Ghost/secondary: transparent/graphite, muted text, graphite-2 border.
  - Disabled: muted text, no saturation change alone; include reason text nearby (e.g. `NO TRADE — planned risk exceeds $369 cap`).
- **Inputs/selects:** graphite-2 background, ivory text, 1px border, 4px radius, tabular numerals, visible unit suffix (`pts`, `$`, `contracts`).
- **Status tags:** rectangular 4px tags with uppercase text (`SIM`, `PASS`, `WAIT`, `NO TRADE`, `SCRIPTED`). No pill badges.
- **Icons:** text-first. If icons are used, one inline SVG set, 16px, 1.5px stroke, currentColor. No emoji in markup, JS strings, canvas, alt text, or aria-labels.
- **Motion:** no bobbing, pulsing, bouncing, or celebratory animation. Permitted: 120-180ms opacity/background transitions, replay candle advance, and a subtle speaking indicator (gold ring or three-bar level meter). All non-essential motion disabled under `prefers-reduced-motion: reduce`.

### 4.4 Chart colors and furniture

| Series/element | Token |
|---|---|
| Chart background | `--mq-black` |
| Grid | `--mq-grid` |
| Axis text | `--mq-muted`, tabular |
| Up candle | `--mq-green` `#6fa287` |
| Down candle | `--mq-danger` `#b0483e` |
| EMA21 | `--mq-ivory` solid 1.5px |
| VWAP | `--mq-gold` solid 1.5px, labeled `VWAP` with value |
| 15m range boundaries | `--mq-gold-soft` dashed, labeled `Range high/low (sim)` with values |
| Entry line | `--mq-ivory` dashed, labeled `Entry (sim)` |
| Stop line | `--mq-danger` dashed, labeled `Stop` |
| Target line | `--mq-green` dashed, labeled `Target` |
| Last-price tag | Graphite-2 fill, ivory text, gold left tick; value tabular |
| RSI line | `--mq-gold-soft`; 30/50/70 grid labels muted |
| Crosshair/replay cursor | Muted vertical line + time/OHLC readout in panel header |
| Watermark | `SIMULATED` muted at low alpha, corner or diagonal, present in every chart and expanded view |

Required chart furniture on 15m, 5m, and 1m:

- header: timeframe + role + `SIM` tag + OHLC/last + EMA21/VWAP/RSI values;
- right price axis with at least 4-5 labeled levels;
- bottom time axis with simulated clock labels;
- boundary/entry/stop/target labels with values when active;
- legend that does not rely on color alone;
- text summary for assistive technology, updated from the same structured state the teacher uses;
- device-pixel-ratio-aware rendering so labels are sharp and candles are not distorted at 375/390px.

### 4.5 Terminal layout tokens

- Simulator shell breaks out of the 860px reading column: target max-width 1440px with 16px page gutters desktop, 12px mobile. University lesson text may stay narrow; the terminal may not.
- Desktop grid: chart area + 340-380px teaching rail. Rail sticky below status bar.
- Chart heights: 15m primary taller than 5m/1m on desktop; on mobile each price chart ≥220px tall with RSI strip ≥64px, or RSI collapsible with values still visible in header.
- One token layer scoped to the simulator/teaching rail. No inline color/radius styles; inline style only for computed widths/positions.

---

## 5. Teacher-explanation presentation spec

### 5.1 Principle

The teacher is an instructor standing beside a terminal, not a chatbot and not a signal service. Every explanation must answer four questions in order, from structured simulator state, and leave the decision with the student:

1. **Context** — Where are we?
2. **Confirmation** — What evidence is present or missing?
3. **Risk** — What would this cost if wrong, against the $369 cap?
4. **Decision** — Confirm, Wait, or Reject — and why.

If the structured context needed for a section is missing, the teacher says so plainly (`I don't have the 5m confirmation state for this exercise yet, so I won't invent it.`) — preserving the current widget’s honesty rule (`teacher-widget.js:34`).

### 5.2 Tile and panel

- **Desktop:** teacher docked in the sticky teaching rail. Portrait tile ~144×144px. Rectangular 4px frame preferred for terminal consistency; if the founder’s circular ~1.5in picture is retained, use a 1-2px graphite/gold hairline ring, no pill badge, no bobbing.
- **Nameplate strip** under/beside portrait: `MNQ Professor` (or founder-approved instructor name used consistently), `Teacher · Simulated exercise`, and mode status (`Scripted guidance` until live AI is actually connected; never imply live AI).
- **Speaking state:** thin gold ring or level bars + `Speaking` text; Stop and Mute always reachable. No avatar motion.
- **Mobile:** 96-112px tile in a docked summary strip; tap expands the structured panel as a bottom sheet or in-flow section. Minimized state ≤64px with `Teacher` label. The tile must never cover Confirm/Wait/Reject, Buy/Sell (sim), or the risk ticket.
- **One teacher surface in the simulator.** Side picture, floating widget, and guide paragraph must consolidate into the teaching rail/panel. Outside the simulator the floating tile may persist and dock on entry.

### 5.3 Structured explanation format

Each explanation renders as four ruled sections with headings, evidence values, and a final student action. Example shape (values illustrative, from structured state only):

```text
TEACHER — SIMULATED EXERCISE                    Scripted guidance
[144px tile] MNQ Professor · Ready

1 · CONTEXT
15m range (sim): 27,422.50 – 27,482.50. Last close 27,478.00,
near the upper boundary. Middle-of-range rules do not apply here;
location is at an edge, so we check confirmation next.

2 · CONFIRMATION
5m engulfing close: present. 15m/5m/1m agreement: aligned long.
EMA21/VWAP/RSI are supporting context only — they do not give
permission by themselves. Missing: nothing required for this exercise.

3 · RISK
Plan: 1 MNQ (sim). Entry 27,478.00 · Stop 27,458.00 (20.00 pts)
· Target 27,498.00. Planned risk incl. placeholder fees/slippage:
$42.50 of $369 cap. Cap remaining: $326.50. Stop will not be widened.

4 · DECISION — YOUR CALL
Evidence supports Confirm for this simulated exercise. Wait remains
a disciplined choice if you cannot state the invalidation.
[Confirm] [Wait] [Reject]     [Play voice] [Stop] [Mute]
Simulated exercise — not a signal, no broker, no live order.
```

Section content requirements:

| Section | Must include | Must never include |
|---|---|---|
| Context | Instrument + `(sim)`, timeframe roles, 15m range high/low, last close, zone (upper/lower/middle/near), session/scenario state | Live-market language, real-quote implication |
| Confirmation | Engulfing present/absent, 15/5/1 agreement or conflict, boundary vs breakout state, EMA/VWAP/RSI labeled supporting-only, explicit missing evidence | Indicator-as-permission, probability/profit claims |
| Risk | Contracts (1 MNQ for paper exercises), entry/stop/target, stop distance, planned risk $ incl. estimated fees/slippage, $369 cap, cap remaining, NO TRADE if over cap, “stop never widened” | Editable cap above $369, multi-contract encouragement, margin-as-risk |
| Decision | Confirm / Wait / Reject with one-sentence evidence reason, what would change the answer, journal prompt | “Buy now” live instruction, urgency, chasing language, profit promise |

### 5.4 Interaction states

| State | Presentation |
|---|---|
| Idle / ready | Tile + nameplate + `Guide me step by step` primary action; last explanation retained |
| Explaining | Active section marked with gold left rule; voice and text stay in sync section by section; Play/Stop/Mute visible |
| Awaiting decision | Decision section emphasized; Confirm/Wait/Reject enabled; replay state stated (paused/playing) |
| Feedback | Student call vs disciplined answer, evidence recap, journal confirmation; no party/emoji, no shame language |
| No context | Honest missing-context message naming the missing field; no invented chart reading |
| Voice unavailable | Text explanation complete without audio; `Voice unavailable on this device — read the explanation` note |
| Error | Plain-language error, simulator state preserved, retry action; never a silent failure |

### 5.5 Voice and language

- Text is the record; voice reads the same structured sections. A student with sound off loses nothing.
- Tap-to-enable voice remains (browser requirement), with the control labeled in text, not emoji.
- EN and ES explanations must be section-for-section equivalent, including values, missing-evidence statements, and decision labels. Switching language re-renders the current explanation; it does not reset the exercise.
- Canvas labels, aria-labels, watermarks, and journal headers are part of EN/ES parity.
- Voice identity/male-voice acceptance remains Josue’s phone test — **NOT TESTED** in this audit.

### 5.6 Data contract for explanations

The teacher panel should consume one structured state object per replay step, shared by charts, gates, ticket, and journal. Minimum fields:

```text
simulated: true
instrument, scenarioId, clock, replayState
range15: { high, low, widthPts, zone, lastClose, positionPct }
confirmation: { engulfing: bull|bear|none, tfAgreement: aligned|conflict|mixed,
                ema21, vwap, rsi14 (each labeled supporting-only) }
plan: { direction, contracts, entry, stop, target, stopPts,
        plannedRiskDollarsInclCosts, capDollars: 369, capRemaining,
        feesSlippageNote: placeholder }
decision: { disciplinedAnswer: confirm|wait|reject, reasonKey, missing: [] }
language: en|es
mode: scripted|live-ai (honest label)
```

No free-text chart invention: every number in the explanation traces to this object. If a field is null, the corresponding sentence becomes a missing-context statement.

---

## 6. Risk-rule spec: $369 cap preserved and enforced

The visual redesign must close the two P0 gaps in §3.2/§3.3:

1. **Hard ceiling:** planned risk per simulated exercise/trade, including estimated fees and slippage, must be **≤ $369**. The cap is displayed, not editable upward. A student may set a lower practice budget (≤$369); the UI must label it `Practice budget (max $369)`.
2. **1 MNQ for paper exercises:** guided and Strategy B exercises lock quantity to **1 MNQ**. If other instruments (NQ/MES/ES) remain in the full simulator for contract-math education, their sizing arithmetic must be labeled as comparison math and must not place a simulated order that violates the $369 ceiling; the founder should decide whether non-MNQ order placement exists at all in the University simulator.
3. **Costs included:** planned risk = stop distance × point value + slippage estimate + commission estimate, with placeholder values labeled `Placeholder costs — not broker rates` until the founder approves final teaching values. The learning-center formula must stop excluding fees/slippage from the cap check.
4. **NO TRADE state:** if planned risk > $369, quantity <1, stop missing/invalid, or required confirmation missing for the exercise, Buy/Sell (sim) are disabled with a visible reason. WAIT remains available and journalable.
5. **Stop integrity:** stop is preset before entry and never widened to fit the cap. If the honest stop breaks the cap, the answer is WAIT/NO TRADE.
6. **Daily paper limit context:** where the $600 daily paper limit is taught, show simulated day risk used/remaining in the ticket or journal summary, labeled `(sim)`. Do not imply a real account limit.
7. **Journal honesty:** every Confirm/Wait/Reject and simulated open/close records planned risk, cap check result, and `Result (sim)`. WAIT is recorded as a successful disciplined decision when evidence is missing, not as $0 failure.

Current-state note: platform sizing already includes placeholder slippage/commission (`platform.html:1070`) but lacks the ceiling/quantity lock; learning-center already defaults to $369 and 1-MNQ language (`learning-center.html:50, 79, 129, 147`) but lacks cost inclusion and ceiling lock. The fix joins the two halves.

---

## 7. Recommended implementation sequence (for a later approved PR)

Audit-only report; this sequence is a recommendation, not authorization to edit/merge/publish.

1. **Token layer:** introduce Command Center tokens scoped to simulator + teaching rail; remove purple/Verdana/Georgia/bright values from those surfaces; replace emoji/glyphs with text/SVG.
2. **Terminal shell:** sticky simulated status bar, wider shell, chart grid + sticky teaching rail (desktop), stacked order (mobile).
3. **Chart furniture:** axis/time/last-price/boundary labels/watermark/DPR rendering for 15/5/1 + RSI; unify chart colors.
4. **Guided parity:** bring learning-center to 15/5/1 + RSI evidence model or consolidate surfaces; one teacher surface.
5. **Structured teacher:** Context/Confirmation/Risk/Decision panel + docked ~144px tile + voice/text sync + honest mode label.
6. **Risk enforcement:** $369 hard ceiling, 1-MNQ lock, costs included, NO TRADE state, journal planned-risk fields.
7. **Acceptance pass:** §8 checklist with screenshots at desktop, 390px, 375px, EN and ES, plus Josue phone voice/layout confirmation.

Each step should be independently reviewable; production changes follow the standing PR + founder-merge rule.

---

## 8. Acceptance checklist — PASS / FAIL / NOT TESTED

**How to read:** “Criterion” is the redesign acceptance threshold. “Current” is the status of the inspected `pr-files` copies in this audit. A redesign is accepted only when every P0/P1 criterion is PASS with the named evidence; NOT TESTED is not a pass.

### 8.1 Visual system

| ID | Criterion (PASS threshold) | Evidence required | Current |
|---|---|---|---|
| V1 | No purple/indigo simulator surfaces: `#1e1e42`, `#101028`, `#141428`, `#3a3a5e` absent from simulator/teacher code and rendered pixels | Grep + desktop/mobile screenshots | **FAIL** — `platform.html:30, 63, 82` |
| V2 | Command Center tokens only: black `#0a0a0b`, graphite `#1b1d21/#24272d`, gold `#c9a227`, gold-soft `#e8d9b8`, ivory `#f2eee3`, muted `#9a958a`, danger `#b0483e`, green `#6fa287` | Token file + grep for banned values in §4.1 | **FAIL** — bright palette throughout §3 |
| V3 | No Verdana or Georgia in simulator, teaching rail, floating tile, canvas, or JS-rendered teacher text | Grep incl. JS strings + screenshots | **FAIL** — `platform.html:63, 1126, 1140, 1152`; `learning-center.html:4`; `teacher-widget.js:117` |
| V4 | No emoji in simulator/teacher headings, controls, feedback, canvas, aria-labels, or JS-rendered strings | Grep for pictographs + visual pass | **FAIL** — §3 items 14, 15, 20, 47, 59 |
| V5 | Geometry: 4px radius panels/controls/tags; no pills/chips/99px radii; no 10-14px soft cards in terminal | CSS audit + screenshots | **FAIL** — `platform.html:17, 19, 41, 63, 79, 86, 97`; `learning-center.html:9-19` |
| V6 | No bobbing/pulsing/bouncing/celebratory animation; `prefers-reduced-motion` honored | CSS audit + reduced-motion test | **FAIL** — `platform.html:31-35`; no reduced-motion rule found |
| V7 | Buttons: rectangular terminal system; Buy (sim)/Sell (sim)/Wait/Reject distinct, equal dignity for WAIT, disabled reason shown | Screenshots all states | **FAIL** — `platform.html:71-76, 275-277, 310`; `learning-center.html:11, 46` |
| V8 | Gold used as accent only; no stacked promotional badges competing with simulated status | Screenshots | **FAIL** — `platform.html:13, 122-123, 136-139` |

### 8.2 Layout: teaching panel + 15m / 5m / 1m

| ID | Criterion | Evidence required | Current |
|---|---|---|---|
| L1 | Desktop: 15m/5m/1m charts synchronized on one replay clock, each with RSI and role label | Screen recording or stepped screenshots showing same clock/state | **PASS (platform logic)** — `platform.html:257-261, 1259-1272`; visual shell still FAIL per §8.1 |
| L2 | Desktop: teaching side panel sticky beside charts, ~144px teacher tile, structured explanation visible without tap | Desktop screenshot scrolled mid-simulator | **FAIL** — no rail in `#mqSim`; learning center has sidepic but one chart |
| L3 | Guided simulator parity: learning-center shows 15/5/1 + RSI evidence model, or surfaces consolidated into one workflow | Screenshots of guided exercise | **FAIL** — one canvas, `learning-center.html:42` |
| L4 | Terminal shell wider than reading column; charts legible without squeezing (target max 1440px) | Desktop screenshot at ≥1280px | **FAIL** — `.wrap` 860px, `platform.html:12` |
| L5 | 390px: stacked order per §2.3, no page horizontal scroll, ≥44px decision/replay/voice targets, teacher does not cover controls | 390px screenshots, full exercise flow | **NOT TESTED** — static breakpoints exist (`platform.html:78, 85`; `learning-center.html:14`) but no device render checked |
| L6 | 375px: same as L5 at 375px, including EN and ES long labels | 375px screenshots EN + ES | **NOT TESTED** |
| L7 | Floating/docked teacher: minimize/expand/hide works, never obscures decision buttons or ticket at desktop/390/375 | Interaction test + screenshots | **NOT TESTED** — drag/minimize code exists (`teacher-widget.js:123, 186-204`); overlap unverified |
| L8 | Expanded chart view retains simulated banner/watermark and teacher context | Expanded-view screenshot | **NOT TESTED** — classroom overlay exists (`platform.html:655-658`); #mqSim expansion/external link unverified |
| L9 | External full-screen simulator link removed, or destination verified to same labeling/token standard logged-out | Logged-out fetch/screenshot or removal diff | **NOT TESTED** — link present `platform.html:325` |

### 8.3 Charts

| ID | Criterion | Evidence required | Current |
|---|---|---|---|
| C1 | Every chart: `SIM` header tag + `SIMULATED` watermark, including expanded view | Screenshots 15/5/1 + expanded | **FAIL** — platform canvases have neither; learning canvas has text only (`learning-center.html:114`) |
| C2 | Price axis, time axis, last-price tag, OHLC/role header on each timeframe | Screenshots | **FAIL** — `platform.html:1108-1142`; `learning-center.html:109-114` |
| C3 | Indicator colors separable and labeled: EMA ivory, VWAP gold, boundaries gold-soft dashed, entry/stop/target labeled with values | Screenshots with open simulated position | **FAIL** — red triple-meaning, `platform.html:1129-1141` |
| C4 | Canvas sharp and undistorted at desktop, 390px, 375px (DPR-aware, aspect preserved) | Device screenshots, label legibility check | **NOT TESTED** — fixed bitmap + fluid CSS (`platform.html:82-83, 258-260`) predicts distortion; confirm visually |
| C5 | Boundary/range state drawn on charts and matches Strategy B panel + teacher Context | Screenshot + state values compared | **FAIL** — Strategy B text only in #mqSim (`platform.html:1207-1224`); learning chart draws boundaries but no TF evidence |
| C6 | Text summary/aria for each chart from structured state; keyboard-operable replay/decision controls | Screen-reader/keyboard pass | **FAIL** — canvases lack role/label (`platform.html:258-260`); learning canvas has aria-label line 42 but no live summary |

### 8.4 Teacher explanation

| ID | Criterion | Evidence required | Current |
|---|---|---|---|
| T1 | Every explanation structured Context / Confirmation / Risk / Decision with evidence values and missing-evidence statements | Sample explanations for wait/confirm/reject scenarios EN + ES | **FAIL** — single-paragraph guide/speech (`learning-center.html:54, 115-117`; `platform.html:30, 153`) |
| T2 | Teacher grounded only in structured context; missing context stated, never invented | Missing-context test | **PASS (widget logic)** — `teacher-widget.js:27-75`; must survive redesign |
| T3 | Student presses decision; teacher never places/presses Confirm/Buy/Sell for the student | Interaction test | **PASS by current design** — decision buttons are student controls (`learning-center.html:46`; `platform.html:275-277`); re-verify after redesign |
| T4 | One teacher surface inside simulator (rail/panel); no duplicate sidepic + floating + guide voices | Screenshots | **FAIL** — `learning-center.html:53-54` + widget line 160 |
| T5 | Mode honesty: scripted guidance labeled until live AI is connected; no implied live AI | Screenshot of nameplate/panel | **PASS (widget/learning copy)** — `teacher-widget.js:15, 20`; `learning-center.html:62`; platform naming consistency still to verify |
| T6 | Voice reads same structured text; Stop/Mute/replay reachable; text complete with sound off | Interaction test | **NOT TESTED** on device; code paths exist (`learning-center.html:88-94, 117`; `teacher-widget.js:94-109`) |
| T7 | Josue phone acceptance: audible teacher voice EN and ES, acceptable voice identity, tap-to-enable works | Josue confirms item by item on his phone | **NOT TESTED** — carried from Phase 0; still owed |
| T8 | No directive live-trading language, urgency, chasing, or profit implication in any teacher string | String audit EN + ES | **PASS by static read** of simulator/teacher strings inspected; re-audit final copy |

### 8.5 Simulated-only, broker, profit promises

| ID | Criterion | Evidence required | Current |
|---|---|---|---|
| S1 | Persistent simulated labeling per §2.2: sticky bar, chart tags/watermarks, ticket, position/P&L (sim), teacher, journal, expanded view | Scrolled screenshots at desktop/390/375 | **FAIL** — banner copy strong but not sticky, canvases unlabeled in platform (`platform.html:234, 258-260`) |
| S2 | No broker connection, account login, live quote, live order path, or real-money action anywhere in simulator flow | Code/network audit + UI pass | **PASS by static read** — simulated/synthetic data, browser-only journal; re-verify after redesign |
| S3 | No profit promises, win-rate claims, income claims, or “proven” results language in simulator/teacher/journal | String audit EN + ES | **PASS by static read** of inspected simulator surfaces |
| S4 | Risk disclosure present and legible without hunting: substantial risk, education/simulation only, not financial advice | Screenshots | **PASS** — `platform.html:322, 377`; `learning-center.html:66`; restyle dashed box per §3 |
| S5 | P&L always labeled `(sim)`; WAIT journaled as decision with reason, not $0 failure | Journal screenshots incl. WAIT entry | **FAIL** — WAIT renders `0 pts · $0` (`platform.html:1234`) |

### 8.6 Risk: $369 cap and 1 MNQ

| ID | Criterion | Evidence required | Current |
|---|---|---|---|
| R1 | Planned risk incl. estimated fees/slippage hard-capped at $369; cap cannot be edited upward; over-cap = NO TRADE with reason | Boundary tests: $369.00 allowed, $369.01 blocked, EN + ES | **FAIL** — platform no ceiling (`platform.html:267, 1070-1072`); learning cap editable (`learning-center.html:50`) |
| R2 | Guided/Strategy B quantity locked to 1 MNQ; multi-contract arithmetic, if shown, labeled comparison-only and cannot place order | UI test attempting qty >1 | **FAIL** — platform sizing returns multiple contracts and places them (`platform.html:1071, 1285`) |
| R3 | Fees/slippage included in planned risk and cap check, placeholder status labeled | Hand-recomputed default + edge cases | **FAIL (learning)** — excluded `learning-center.html:127-129`; **PASS formula (platform)** `platform.html:1070`, labeling to improve |
| R4 | Ticket shows entry/stop/target, stop pts, planned risk $, cap, cap remaining, reward/R:R, invalidation | Ticket screenshot | **FAIL** — partial fields only (`platform.html:263-280`; `learning-center.html:48-51`) |
| R5 | Stop preset before entry, never widened to fit cap; honest stop over cap → WAIT/NO TRADE | Scenario test | **NOT TESTED** as enforced behavior; taught correctly in copy (`learning-center.html:79-80`) |
| R6 | Deterministic grading: same chart/state + same call = same verdict, feedback explains evidence EN + ES | Repeat-run scenario test | **PASS by static read (learning)** — seeded scenarios `learning-center.html:99-106, 121-125`; device repeat-run still recommended |
| R7 | Journal records planned risk, cap-check result, decision reason; shared-key entries render correctly on both surfaces | Cross-surface journal test | **NOT TESTED** — shared `mqu.sim.journal.v1` with different entry shapes remains a regression risk |

### 8.7 EN/ES parity and accessibility

| ID | Criterion | Evidence required | Current |
|---|---|---|---|
| A1 | EN/ES parity for terminal chrome, chart labels, teacher sections, ticket, gates, journal, feedback, aria-labels; language switch preserves exercise state | Side-by-side EN/ES screenshots + switch mid-exercise | **NOT TESTED** visually; string coverage substantial by static read |
| A2 | `lang` attribute updates; numbers/dates formatted consistently; ES labels do not overflow at 375px | 375px ES screenshots | **NOT TESTED** |
| A3 | Focus visible on every control; full exercise completable by keyboard; live regions announce teacher/feedback without repetition | Keyboard + screen-reader pass | **NOT TESTED** — focus styles exist; live-region behavior unverified |
| A4 | Contrast: body/data text meets WCAG AA on graphite/black; muted text not used for critical risk values | Contrast measurements | **NOT TESTED** — token pairs proposed in §4 must be measured in implementation |
| A5 | Reduced-motion: no bob/pulse; replay/teacher transitions minimized | Reduced-motion emulation | **FAIL** — animation present, no media query found |

---

## 9. Bottom line for the founder decision

The University does not need a new simulator concept. It needs the existing simulated evidence — 15/5/1 charts, RSI, replay, Six Gates, Strategy B, deterministic guided scenarios, context-grounded teacher — **rehoused in the Command Center terminal**: black/graphite/gold, 4px geometry, tabular data, sticky simulated status, teaching rail with a ~144px instructor tile, and Context / Confirmation / Risk / Decision explanations.

Three decisions/gates should be explicit before implementation is called done:

1. **Guided parity:** learning-center gains the 15/5/1 evidence model, or the surfaces consolidate. One chart beside a teacher is not the founder layout.
2. **Risk enforcement:** $369 hard ceiling including costs, 1-MNQ lock for paper exercises, NO TRADE state. A professional look with an unenforced cap would be worse than the current honest-but-plain labeling.
3. **Phone acceptance:** 375/390px layout and EN/ES teacher voice remain Josue’s-phone verdicts. Static PASSes in this audit do not substitute for them.

**Audit status:** complete, read-only. No repo files edited, no merge, no publish. The only file written is this report.
