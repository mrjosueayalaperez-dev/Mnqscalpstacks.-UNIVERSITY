# Teacher Safe Learning Loop — Architecture (Dec 20, 2026)

Founder vision: an M&Q intelligence that learns and gets smarter,
converses naturally in English/Spanish, researches on request, and
remembers each student. This is the safe first build: it learns
**about the student**, never rewrites itself.

## What exists now (scripted fallback, labeled)

- **Any-question brain** (`assets/teacher-widget.js`): broad EN/ES
  intents — modules 1–8, Strategy A/B, Six Gates, $369/$600 risk,
  EMA8/21, VWAP, RSI, bubbles, DOM, gamma, journal, simulator
  how-to, session times, MNQ tick/margin math, psychology, study
  plans, quizzes, beginner mode, comparisons, glossary, follow-ups
  with topic memory. Unknown questions teach the closest verified
  concept and ask a clarifying question — never a dead-end menu.
- **Modes beyond 3 choices:** LESSON / COACH / RESEARCH each carry
  14 contextual actions EN/ES, rotating as secondary suggestion
  chips. The roles are an optional lens, not a menu; students ask
  anything in their own words, by voice (press avatar) or text.
- **Research depth on request:** "Research: <topic>" in any mode
  returns Evidence → AI Interpretation → Risk → Journal with the
  VERIFIED / ESTIMATED / DELAYED / PROPOSED / UNVERIFIABLE /
  AI INTERPRETATION label taxonomy.
- **Gateway route:** if a page ever configures the existing
  read-only `window.MQTeacherGatewayUrl`, it is consulted only for
  truly open questions, with guardrail filtering and labeled
  scripted fallback. No gateway is configured on any University
  page today; no paid service or key was added.

## Per-student memory (browser-local, profile-scoped)

- Stored only in this browser profile under
  `mqu.teacher.profile.v1` (localStorage). Nothing is sent to a
  server; separate devices/profiles never see each other's data.
  Student isolation is preserved — no journal, account, or
  operator data is accessed.
- Recorded: language/level preference, topics asked, quiz
  asked/correct, journal decision counts (Confirm/Wait/Reject),
  Helpful / Not-helpful feedback, student corrections (notes),
  modules seen, last topic.
- Used for: weak-topic detection (quiz misses + repeated asks),
  "What do you remember about me?" / "¿Cuáles son mis temas
  débiles?" summaries with a suggested next step, and teaching
  level (beginner/advanced wording).
- Student control: "Forget my profile" / "olvida mi perfil"
  erases it instantly.

## Hard safety boundaries

- **No autonomous self-modification.** Feedback and corrections
  are stored as local notes for review; they never change
  answers, curriculum, or risk rules at runtime.
- **Knowledge updates are founder-approved only:** a correction
  becomes teaching content only through a reviewed code change
  (branch → PR → founder merge), exactly like this build.
- **Never risk changes:** $369 maximum planned risk, $600 daily
  paper limit, 1 MNQ, stop never widened — the learning loop has
  no path to alter them.
- Simulated/education only: no broker, no signals, no live
  prices, no profit promises. Scripted fallback is labeled;
  live AI remains a separate founder approval (server-side via
  M&Q AI Connect; the avatar is the interface only).

## Evaluation

- `tests/teacher-any-question.test.js` — 78 varied EN/ES
  questions asserted substantive, concise-spoken, labeled,
  with follow-ups and no instructions/promises.
- `tests/teacher-learning-loop.test.js` — every mode action in
  both languages gets a real answer; learning outcomes, weak
  topics, memory intents, isolation, and no-self-modification.
- `tests/teacher-widget.test.js` — prior 30 regression tests.
- Run: `node --test tests/*.test.js`

## Next steps toward "clone-like" intelligence (gated)

1. Founder-approved free/server-side intelligence behind the
   gateway route, with this scripted brain as honest fallback.
2. Curriculum retrieval over the published modules (citations),
   evaluated against the question set above before shipping.
3. Aggregated, anonymized correction/feedback review queue for
   founder-approved knowledge updates — never automatic.
