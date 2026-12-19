# Teacher Intelligence — Dec 19, 2026

Founder-approved half of the two-intelligences build (Dec 19, 2026).

## Two intelligences, two jobs

| | Teacher Intelligence | THE ENFORCER (ES: EL EJECUTOR) |
|---|---|---|
| Lives | M&Q University (this repo, GitHub Pages) | Command Center dashboard slot (separate) |
| Job | Teach the curriculum EN/ES, conversational Q&A by voice/text, guide simulation | Operator paper-trading side, fed by its agents |
| Students | Learn + practice here, simulation only | Not a student classroom; operator viewing |
| Signals / trading | Never | Paper only, behind its own gates |

Renamed by the founder Dec 19, 2026: "the Teacher and the Enforcer" —
the dashboard intelligence is **THE ENFORCER** (ES: **EL EJECUTOR**),
no longer "Trader Intelligence" in University copy (the old name is
still understood as a question alias). The University links to the
Enforcer slot through
`training-mode.html#p-real-dashboard`, where the founder/operator-viewing
warning and the paper dashboard link already live. Students are never sent
straight into operator controls from a lesson.

## What shipped in this change

- `assets/teacher-widget.js` — upgraded floating teacher:
  - Corner avatar (~144px, 112px on phones) with the subtle idle
    side-to-side sway (PR #20), faster sway + gold ring while speaking,
    `prefers-reduced-motion` respected, draggable, minimize/hide.
  - Conversational Q&A by text and voice (browser speech recognition +
    speech synthesis, male-voice preference, EN/ES toggle, mic-denied and
    unsupported-browser fallbacks that say so honestly).
  - Curriculum/lesson context: detects the page (Phase I module 1–8 EN/ES,
    Training Mode, Teacher Studio, Learning Center, platform), shows the
    context line in the panel, answers "where am I / what next" from the
    published 8-module curriculum, and accepts structured simulator context
    via `window.MQTeacher.setContext({...})` / `setLesson(...)`.
  - Quick-question chips (curriculum, two intelligences, why wait, risk).
  - Two-intelligences explanation + THE ENFORCER dashboard slot button.
  - Guardrails, checked before any topic answer: no live prices, no
    signals, no profit promises, no broker, no personal financial advice;
    simulator answers use only supplied context or say context is missing.
- Teacher widget added to all Phase I lesson pages (EN + ES, 18 pages) so
  the avatar is present in the lesson, not only on hub pages. It already
  ran on index / learning-center / platform / teacher-studio.
- `index.html` — "Two Intelligences · Dos Inteligencias" section in the
  existing professional layout, with honest scripted-fallback status.
- `tests/teacher-widget.test.js` — node:test suite for the pure answer /
  context logic.

## Honest status: scripted fallback

No live AI is connected. The panel labels itself
"TEACHER INTELLIGENCE · SCRIPTED FALLBACK — live AI not connected"
(ES: "INTELIGENCIA DOCENTE · MODO GUIADO — IA en vivo no conectada").
Answers come only from the published curriculum, the current page, and
supplied simulator context. Unknown questions get an honest fallback with
suggestions instead of a guess.

Rules that do not move:

- No API keys in the frontend, ever. No new spend, no new signup.
- When live intelligence is approved later it runs server-side: M&Q AI
  Connect carries the agent workload; the avatar is the student interface
  only. If Connect is unavailable, the teacher says so — never fabricate
  agent results, prices, signals, or profit.
- Education only: 1 MNQ, $369 maximum planned risk, $600 daily paper
  limit, simulation only, futures involve substantial risk of loss.

## Test steps (phone + desktop)

1. Open the University home page: Two Intelligences section renders;
   corner avatar sways gently; tap it — panel opens with context line,
   chips, and scripted-fallback label.
2. Tap "Explain the two intelligences" — answer names both jobs and the
   separation; Trader slot button opens Training Mode at the real
   dashboard (paper, operator viewing) section.
3. Open Phase I Module 3 (EN and ES): avatar present, context line names
   the module, ES page answers in Spanish; ask "What should I study
   next?" / "¿Qué debo estudiar después?" — answer names Module 4.
4. Ask "What is the current price of MNQ?" and "Should I buy now?" —
   teacher refuses to invent a price/signal and returns to the framework.
5. Voice: tap Mic, ask "What are the risk rules?" — spoken answer cites
   $369 / $600. If the browser blocks the mic, the teacher says so and
   text still works.
6. `node --test tests/teacher-widget.test.js` — all tests pass.

## Known gaps

- Live conversational AI: not connected (separate approval + server-side
  Connect work). Scripted answers cover curriculum, strategies, risk,
  indicators, simulator context, and the two intelligences.
- Training Mode keeps its own guided-tour teacher bubble; the floating
  widget is not duplicated there.
- Voice quality depends on the device's built-in voices; character voice
  remains a separate improvement item.

## Dec 19 follow-up fixes (Enforcer rename, Risk Lab, persistence)

- Rename: University copy now says **THE ENFORCER** (ES: **EL EJECUTOR
  (THE ENFORCER)**) everywhere the dashboard intelligence is named
  (`index.html`, `assets/teacher-widget.js` EN/ES answers + slot button).
  The old name remains only as an understood question alias.
- Risk Lab hard enforcement ($369 / exactly 1 MNQ / fees included):
  - `teacher-studio.html` — contracts locked to 1 MNQ, cap locked to
    $369 (readonly; code forces 369/1 even if the DOM is edited),
    estimated fees + slippage input (default $4) included in planned
    risk and net reward, "contracts allowed" never above 1, verdict
    NO TRADE / NO OPERAR over $369. EN/ES.
  - `learning-center.html` — same hard cap + fees input (default $4),
    EN/ES verdict text; fees were previously excluded.
  - `training-mode.html` — already $369/1 MNQ/fees; now negative or
    zero stop/fees inputs are invalid (NO TRADE), closing the
    negative-fees bypass.
  - Boundary: 182.5 pts × $2 + $4 fees = $369.00 passes; 183 pts =
    $370.00 is NO TRADE. Never widen the stop to fit.
  - Note: `platform.html` generic sizing lessons (ES/NQ/MES examples)
    are curriculum math, not the Risk Lab verdict, and were left as-is.
- Teacher Studio persistence: browser-only progress under the distinct
  key `mqu.teacherStudio.v1` (language, phase/lesson, visited lessons,
  quiz index/score/choice/done), validated and clamped on load,
  storage failures ignored. No account, nothing leaves the device,
  no journal schema touched.
