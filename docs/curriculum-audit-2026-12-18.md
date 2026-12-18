# M&Q University — Phase I Curriculum Audit (Task 3)

**Date:** December 18, 2026 · **Scope:** `PHASE1-CURRICULUM.md`, `phase-1/module-1…8*.html` (EN), `phase-1/es/module-1…8*.html` (ES), plus both Phase I index pages for disclosure checks.
**Method:** Read-only text inspection/grep of the cloned repo. No repo code was executed, built, or tested; no git commands were run inside the repo; no repo files were copied elsewhere.
**Standard applied:** Free education. **We do not promise profits.** Every number below is illustrative teaching math unless it is a contract specification (point/tick value).

---

## Executive verdict

Phase I is **publishable in spirit and unusually honest in tone** — every EN and ES page carries "We do not promise profits / No prometemos ganancias," a footer risk disclaimer, and illustrative-number labels on worked examples. **No arithmetic error was found** in any point-value, tick, candle, or position-sizing calculation in EN or ES.

It is **not yet defect-free as a teaching text**. The defects are concentrated in three places:

1. **Indicator definitions that simplify past the point of accuracy** (EMA described as "the average of the last N periods"; VWAP "session" never defined; RSI "over the last 14 periods" without Wilder smoothing or timeframe dependence).
2. **Worked examples whose story does not match their own numbers** (Module 5's HH/HL count and single-touch "resistance"; Module 2 omitting Candle B's upper wick; Module 4's RSI plunge on an unspecified timeframe).
3. **Missing foundations a true beginner needs before Phase II** (cash settlement, trading hours/session definition, order/stop types, long/short P&L sign, swing definition, daily-loss worked math, journal fields for direction/contracts/fees/R).

Spanish is **complete** — full parity of modules, headings, knowledge checks, and disclosures, with no untranslated English headings found — but carries the same content defects as EN (inherited) plus terminology/format choices that should be decided once and locked in a glossary.

**Severity key:** 🔴 High = teaches something wrong or unsafe if believed literally · 🟠 Medium = incomplete/misleading, will confuse in Phase II · 🟡 Low = polish, consistency, accessibility.

---

## Calculation verification (all checked by hand)

| Claim | Location | Verdict |
|---|---|---|
| ES $50/pt, MES $5/pt, NQ $20/pt, MNQ $2/pt | M1 EN/ES; spec | ✅ Correct |
| Tick 0.25 pt all four; ES $12.50, MES $1.25, NQ $5.00, MNQ $0.50 per tick | M1 | ✅ Correct (0.25 × point value) |
| 10-pt move: MNQ $20, MES $50, NQ $200, ES $500; 40 ticks = 10 pts, same dollars | M1 table | ✅ Correct |
| ES vs MNQ = 25:1 dollar-per-point; ten-to-one only inside ES↔MES, NQ↔MNQ pairs | M1 | ✅ Correct and well taught |
| Candle A: O 18,400 H 18,412.50 L 18,398.25 C 18,409 → body 9, upper wick 3.50, lower wick 1.75, range 14.25 | M2 | ✅ Correct |
| Candle B: O 18,409 H 18,410 L 18,396 C 18,398 → body 11, range 14, lower wick 2 | M2 | ✅ Numbers correct; upper wick (1 pt) never mentioned — see D6 |
| Sizing: contracts = risk $ ÷ (stop pts × $/pt); 25-pt MNQ stop = $50; $50 ÷ (50 × $2) = 0.5 → pass | M6 | ✅ Correct |
| Fee case: $50 + $1.50 fee = $51.50 > $50 ceiling → 0 contracts; 24 pts → $48 + $1.50 = $49.50 fits | M6 | ✅ Correct — and better than the spec (see D11) |
| Journal Row 1: entry 18,602, stop 18,592 = 10 pts = $20 on 1 MNQ; target 18,622 = +20 pts planned | M8 | ✅ Correct; outcome +12 implies exit 18,614, never stated — see D14 |
| Journal Row 2: entry 18,655, stop 18,640 = 15 pts; outcome −15 pts | M8 | ✅ Consistent |
| 5 sessions × 3 setups = 15 trades < 20+ graduation bar | M8 | ✅ Correct and honestly flagged |

**Conclusion: zero incorrect calculations.** The curriculum's math spine (MNQ $2/pt, 0.25-pt tick = $0.50) is consistent across M1, M2, M6, M8 and both languages.

---

## Per-module table

| # | Module (EN / ES) | Strengths | Main gaps / defects | ES parity |
|---|---|---|---|---|
| 1 | Futures Fundamentals: ES & MNQ / Fundamentos de Futuros | Point/tick math flawless; pair rule (10:1 inside pairs only) is excellent; margin "never memorize" | No cash settlement, hours, order types, long/short P&L sign; "bet" framing; "front month = nearest" oversimplified at roll | ✅ Full; same gaps |
| 2 | Candlestick Structure & Price Action / Estructura de las Velas | Context-over-shape; honest limits; two-candle example | Candle B upper wick omitted; no engulfing/confirmation candle (needed for Strategy B); no volume/gaps; color-only direction cue | ✅ Full |
| 3 | EMA 9, 21 & 200 | Stack/chop/crossover-as-confirmation framing is right | "Average of last N periods" contradicts exponential weighting; same-timeframe lines called "every timeframe's witness"; EMA 200 timeframe dependence unexplained | ✅ Full; same defect |
| 4 | VWAP & RSI 14 | 70/30 as guides-not-signals drilled correctly; divergence as warning light | "Session" undefined (RTH vs Globex); no typical-price formula; RSI timeframe/Wilder smoothing missing; example RSI 60s→28 on unstated timeframe | ✅ Full; same defects |
| 5 | Market Structure, S/R / Estructura del Mercado | Zones-not-lines; retest motto; clutter warning | HH/HL count wrong (one HH + one HL labeled "HH, HL, HH, HL"); single stall called "resistance" vs own "repeatedly" definition; swing never defined | ✅ Full; same defects |
| 6 | Risk Management & Position Sizing / Gestión del Riesgo | Best module: stop-first, round-down, fees + slippage, "no is a complete answer" | Daily-loss limit never worked; no drawdown/streak arithmetic; stop order types absent; practice answers not keyed; spec contradicts page on fee case | ✅ Full |
| 7 | Trading Psychology & Discipline / Psicología del Trading | Process-not-outcome scoreboard; after-loss protocol; no profit promises | No quantified limits tied to M6; "discipline guarantees results reflect process" overstates; routine overlaps M8 without cross-reference detail | ✅ Full |
| 8 | Simulation Practice & Quizzes / Práctica en Simulación | Zero real-money steps; honest graduation = process; 15-vs-20 math flagged | Journal missing direction/contracts/fees/exit/R/timeframe; "seven columns" + followed-plan = eight; emotions graded but no emotion column; 20 trades is a thin sample | ✅ Full |

---

## Defects ranked by severity (with file evidence)

### 🔴 High

**D1 — EMA defined as a simple average, contradicting the module's own lesson.**
`phase-1/module-3-ema.html:97-99`: "EMA 9 — The average of the last 9 periods… EMA 21 — The average of the last 21 periods… EMA 200 — The average of the last 200 periods." An EMA is *not* the average of the last N periods: it is a recursive weighted average seeded from prior values, with weight decaying beyond N. A student who later computes a 9-period simple average will not reproduce the chart's EMA 9 and will conclude either the platform or the university is wrong. Fix: "a weighted average centered on roughly the last 9 periods, with the newest prices counting most; it also remembers, faintly, prices older than 9 periods." Same defect in `es/module-3-ema.html:97-99` ("El promedio de los últimos 9 períodos…").

**D2 — VWAP "session" is never defined, so the reset rule cannot be applied.**
`phase-1/module-4-vwap-rsi.html:81,94,148`: "reset every session… Each trading day starts fresh." For MNQ there are at least two common "sessions" (Globex from 6:00 PM ET prior evening; regular hours 9:30 AM–4:00 PM ET), and platforms differ in default. Two students following this module on different settings will see different VWAP lines and both believe they followed instructions. This also blocks Phase II (Strategy B evening session re-arms 6:00 PM ET). Fix: name the session the university uses, state the timezone (ET), and warn that platform settings change the line.

**D3 — Module 5 worked example miscounts structure and violates its own zone definition.**
`phase-1/module-5-market-structure.html:127-129`: rallies to 18,600, pullback 18,520, rally 18,650, pullback 18,560 is labeled "**HH, HL, HH, HL** — an uptrend." The numbers show exactly **one** higher high (18,600→18,650) and **one** higher low (18,520→18,560). The same example then calls 18,600 "resistance — price stalled there on the first rally" (one stall), while the explanation at line 103 defines zones by places price "reacted **multiple times**" and line 110's hypothetical requires resistance that "has held three times." The retest then pulls back "from 18,680" — a price never established in the example. A beginner cannot reproduce the labeling from the numbers given. Fix: add one more swing pair, give 18,600 two prior stalls, and derive 18,680 from a stated rally. Inherited identically in ES.

### 🟠 Medium

**D4 — "Every timeframe's witness" confuses lengths with timeframes (M3).**
`module-3-ema.html` stack section: price > EMA 9 > 21 > 200 means "Every timeframe's witness agrees." All three EMAs in the example are on the *same* (daily) timeframe; they are three lookback lengths, not three timeframes. This directly undermines the multi-timeframe lesson Phase II must teach. Related: EMA 200's meaning changes completely by timeframe (200 days vs 200 minutes on a 1-minute chart) and is never flagged; the practice exercise sends students to a daily chart for EMA 200 but the worked example's 5-minute picture silently drops it.

**D5 — RSI definition omits Wilder smoothing and timeframe dependence (M4).**
`module-4-vwap-rsi.html:100,149`: "Over the last 14 periods, it compares the size of the up-moves to the size of the down-moves." Wilder's RSI uses smoothed (recursive) average gains/losses, not a simple 14-period window; and "14 periods" means 14 minutes on a 1-minute chart vs 14 days on a daily — the module never says which chart its readings come from. The worked example (lines 123-125) drops price through VWAP to 18,395 and RSI "falls to 28" with no timeframe stated, so the reading is unverifiable as teaching. Also: divergence is explained only bearishly (price higher high, RSI lower high); the bullish mirror appears only inside a practice prompt. The "mid-range 40–60" band is presented without noting it is a house guide, not a Wilder standard. Credit: 70/30-as-guides is taught correctly and repeatedly — keep verbatim.

**D6 — Candle B's upper wick is silently dropped (M2).**
`module-2-candlesticks.html:139`: Candle B (O 18,409, H 18,410, L 18,396, C 18,398) is read using body (11), range (14), and lower wick (2) only. The 1-point upper wick exists and, in a module whose whole method is "read body + both wicks," omitting it teaches students to skip a part. One clause fixes it ("upper wick only 1 point — buyers never got anywhere").

**D7 — Missing beginner foundations in M1.**
No mention of: cash settlement (index futures never deliver shares), trading hours / the near-24-hour Globex session, bid/ask spread as a cost, order types (market/limit/stop), or a signed long/short P&L example (e.g., short MNQ, price rises 10 pts = −$20). "Think of it like a bet placed with very formal rules" (M1) is vivid but, unqualified, works against the university's anti-gambling stance in M6/M7. "Front month — the nearest expiration — because it has the most volume" is wrong during roll week, when volume migrates to the next contract before expiry; students charting "nearest" that week will study a thinning contract. "Tightest, most honest pricing" and "a scale where a beginner can actually afford to learn" are unverifiable/affordability claims that sit uneasily beside "we do not promise profits" — affordability depends on the student's finances, which M6 correctly says must never be living money.

**D8 — "Balance point" means two different things (M3 vs M4).**
EMA 200 "marks the long-term balance point" (`module-3-ema.html:99`); VWAP is "the day's balance point" (`module-4-vwap-rsi.html:125`) and "where the day's balance sits." Same term, different indicators, adjacent modules. Rename one (e.g., EMA 200 = "long-term trend anchor"; VWAP keeps "session balance") in EN and ES ("punto de equilibrio" in both).

**D9 — Swing, break, and zone width are never operationalized (M5).**
Students are told to mark "swing highs and swing lows" and zones "a few points wide," but never what makes a swing (e.g., higher than the bars on both sides), what counts as a break (wick through vs close through — critical for Strategy B's engulfing/breakout rules later), or how wide a zone should be relative to timeframe. "More touches, stronger story" vs "clean breaks weaken zones" is true but the tension (each touch also consumes resting orders) is unacknowledged. Phase II cannot build outer-range boundaries on undefined swings.

**D10 — Daily/weekly loss limits and streak arithmetic are assigned but never taught (M6/M7).**
M6's practice asks students to define "maximum risk per day" and M7 asks for a "maximum paper loss for the session," but no module works an example (e.g., $50/trade → daily cap as a multiple; five 1% losses ≈ −4.9% compounded, not −5%). Stop *order types* (stop-market vs stop-limit, gap-through risk beyond the slippage note) and reward:risk/target selection are absent, yet M8's journal requires a target column students were never taught to set. Practice answers (10/25/40-pt stops on MNQ and MES, with fee buffer) have no answer key — the fee interaction makes the 25-pt MNQ and 10-pt MES answers "0 contracts," which students cannot self-check.

**D11 — Spec and page disagree on the M6 fee case.**
`PHASE1-CURRICULUM.md` Module 6 sketch: 25-pt stop → "exactly 1 contract." The published page correctly adds the $1.50 illustrative fee → $51.50 > ceiling → **0 contracts**. The page is right and better; the spec is stale. Update the spec so future authors/Phase II don't reintroduce the fee-free version. (Similarly, the spec's M3 phrase "institutional line" for EMA 200 was wisely softened on the page to "larger participants watch" — still an unverifiable claim; soften further or attribute as trader folklore.)

**D12 — Journal template cannot support Phase II analysis (M8).**
`module-8-simulation.html:114-121`: seven columns (date, setup, entry, stop, target, outcome, lesson) "plus" followed-plan — i.e., eight, while the knowledge check still says seven. Missing fields Phase II/Strategy B journaling needs: direction (long/short — without it, outcome sign in points is ambiguous), contracts, timeframe/session, exit price and exit reason (stop/target/time/manual), fees, planned risk $, and R-multiple. The weekly checklist grades "emotions noted" but the journal has no emotion column. Graduation at "20+ journaled paper trades" is a process bar (correctly not profit) but 20 trades is too thin to distinguish habit from luck; add a minimum span (e.g., ≥4 weeks, ≥10 sessions) so one good week cannot graduate a student.

### 🟡 Low

**D13 — Terminology drift.** Setup / idea / configuration; stop / stop-loss; level / zone / border; paper-trading / simulation / practice — used interchangeably without a glossary. M2 teaches momentum/rejection/indecision but never names the **engulfing** confirmation candle Strategy B depends on; naming it in Phase I (as vocabulary, not signal) would smooth Phase II. Candle direction is taught by color (green/red) with hollow/filled mentioned once — add a colorblind-safe note (body position vs open) since the ASCII diagram relies on the word GREEN.

**D14 — Small example loose ends.** M8 Row 1 outcome +12 pts implies an 18,614 exit that is never stated, and no exit reason is journaled (target was +20) — students will ask "why did they exit at +12?" M4's VWAP retest "at 18,408" never states VWAP's value at 11:45 (VWAP moves; the retest price and the line are conflated). M7: "What discipline guarantees is… that your results will reflect your process" — discipline guarantees no such thing over small samples; reword to "makes your results *readable* as process." M1 knowledge-check answer "costs twenty-five times more to be wrong about on ES" compares across index pairs, mildly undercutting its own pair rule.

**D15 — Spanish: complete, with decisions to lock.** No missing modules, headings, checks, or disclosures; word counts run ~13–17% above EN (normal ES expansion), numbers identical. Items to decide once in a bilingual glossary: (a) unglossed anglicisms — *stop* (43×), *retest* (14×), *checklist*, *trading*, *tick* — acceptable in trader Spanish but gloss at first use per module ("stop (orden de salida)"); (b) *configuración* for "setup" reads as "settings" to many speakers — consider *setup (configuración de la operación)* at first use, then *setup*; (c) number format keeps EN style (18,400.00) — defensible because platforms display it that way, but say so once, since much of the Spanish-speaking world writes 18.400,00; (d) informal *tú* throughout — consistent, keep, but confirm it is the house register for all future phases; (e) ES inherits D1/D3/D8 verbatim ("promedio de los últimos 9 períodos," "punto de equilibrio" for both EMA 200 and VWAP) — fix EN and ES in the same commit, never one alone.

**D16 — Risk disclosures: strong, two additions.** Every EN/ES index and module page has the footer disclaimer (substantial risk, not financial advice, past performance) plus an in-body risk box with "We do not promise profits / No prometemos ganancias," and worked examples are labeled illustrative. Add: (1) futures losses can exceed the margin deposited (leverage cuts both ways — currently only "magnifies gains and losses" in ES M1's risk box); (2) a hypothetical/simulation limitation line in M8 (simulated fills ignore real slippage, fees, and emotion — partly present in the risk box, worth one explicit sentence); (3) the footer disclaimer's small grey type should remain legible on phones — do not shrink further in Phase II templates.

---

## What is already right (protect in Phase II)

- Contract math and the pair rule; MNQ $2/pt and $0.50/tick used consistently everywhere.
- Indicators as *context/lenses, not signals*; crossovers confirm, divergence warns, 70/30 are guides.
- Stop-before-entry, round-down, fees + slippage inside the ceiling, "no is a complete answer."
- Process-not-outcome grading; graduation by journaled consistency, never profit.
- EN/ES parity of structure, checks, and disclosures; illustrative labeling discipline.

---

## Phase II roadmap — "From Reading to a Paper System"

**Design rules for every Phase II module:** free education; paper/simulation only; no profit promises, no win-rate claims, no live-account steps; EN and ES authored in the same pass from a locked bilingual glossary; every worked example labeled illustrative with timeframe + session stated; each module ends with practice + knowledge check + risk box + footer disclaimer, matching Phase I template. Prerequisites enforced by the Phase I graduation journal (20+ trades, strengthened per D12).

| Phase II module | Builds on | Core content | Practice / assessment |
|---|---|---|---|
| **1. EMA + VWAP Together** | M3, M4 (after D1/D2/D4/D5 fixes) | Correct EMA definition & seeding; session definition (ET, RTH vs Globex VWAP); price vs EMA stack vs VWAP agreement/disagreement matrix; anchored VWAP named and distinguished; when lenses conflict → WAIT | Label 10 sessions: stack state, VWAP side, agreement? Journal the WAITs |
| **2. RSI + Volume** | M4, M2 | Wilder smoothing in plain language; RSI by timeframe; divergence both directions + failure cases; volume basics (relative volume, volume at zone/break, climax vs dry-up); RSI/volume as supporting evidence only, never permission | Divergence hunt with outcome audit: warned vs happened, including failures |
| **3. Multi-Timeframe Analysis** | M2, M3, M5 | 15m context / 5m setup / 1m timing roles (the university's chart stack); top-down routine; timeframe conflict rules; EMA length ≠ timeframe (repairs D4 explicitly) | Same session read at 15/5/1; write which timeframe decided what |
| **4. Support/Resistance Deepened** | M5 (after D3/D9 fixes) | Operational swing definition; close-through vs wick-through breaks; zone width by timeframe; role reversal; round numbers & prior day/week high-low as zones; false-break anatomy | Mark zones pre-session, grade reactions post-session; clutter audit |
| **5. Market Structure & Ranges** | M5, M4 | Trend vs range vs transition regimes; range boundaries (outer range) drawn from 15m structure; boundary tests, engulfing confirmation candle named and drilled (vocabulary from M2 gap); breakout vs rejection at the boundary; over-extension = no chase | Boundary-marking drills on replay; classify 20 boundary arrivals: reject / break / chop |
| **6. Strategy B — Outer-Range Extremes (Paper)** | Modules 1–5 above, M6 | The founder's paper profile taught as a *simulation case study*, not a recommendation: 1 MNQ; boundary setup + engulfing confirmation; 15m/5m/1m agreement or WAIT; VWAP/EMA21/RSI14 supporting only; target = opposite 15m range boundary; **max planned risk $369/trade including fees/slippage** (math: at $2/pt, a $369 ceiling allows at most ≈184 pts of stop before fees — most valid stops will be far smaller; over-limit setups are rejected and journaled, stop never widened to fit); **daily max loss $600** (two max-risk losses ≈ the day is done — teach the arithmetic); session windows as paper rules (day last entry 3:15 PM ET, flatten 3:30 PM; evening re-arm 6:00 PM, last entry 3:45 AM, flatten 4:00 AM ET); breakout-catch variant with over-extension WAIT rule. Explicit: paper only, not live authorization, no promised outcome | Replay/paper only: pre-mark boundaries, journal every qualified *and rejected* setup with reason; weekly audit of rule adherence, not P&L |
| **7. Risk II — The $369/$600 Envelope** | M6 (after D10 fixes) | Daily/weekly loss caps worked; streak & drawdown arithmetic; R-multiples; fee/slippage budgeting inside $369; position size when 1 contract is already too big (answer: skip); why paper guardrails do not transfer unchanged to any small live balance | Sizing drills incl. fee buffer with answer key; drawdown table by hand |
| **8. Simulation & Journaling II — Graduation** | M7, M8 (after D12 fixes) | Expanded journal (direction, contracts, session/timeframe, exit price/reason, fees, planned risk, R, emotion, screenshot); rejection journal; weekly review statistics that grade process (adherence %, WAIT quality) not profit; sample-size honesty (what 20/50/100 trades can and cannot prove) | ≥50 journaled paper decisions (trades + rejections) over ≥4 weeks; defend the journal out loud; process graduation only |

**Sequencing note:** Fix D1–D3, D8, D11 in Phase I *before* authoring Phase II Modules 1–2, since Phase II definitions inherit Phase I language. Publish fixes EN+ES together. Phase II Module 6 must carry the strongest disclosure in the university: Strategy B is presented as the founder's paper-trading framework for study in simulation; it is not financial advice, not a signal service, and not a promise of profits — **KNOWLEDGE IS THE LEGACY**.

---

*Audit prepared read-only from repo text. No code executed. Report is the sole deliverable of Task 3.*
