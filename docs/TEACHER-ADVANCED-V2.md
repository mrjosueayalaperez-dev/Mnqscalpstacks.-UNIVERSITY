# Teacher Advanced Reasoning v2 — Dec 20, 2026

Founder feedback: the Teacher's intelligence was "still the same" and
must be made more advanced. This build deepens the **scripted
reasoning engine** over the same verified curriculum. Honest label
unchanged: **scripted fallback, no live AI connected, no gateway
configured, no paid service, no key anywhere in the browser.**
Simulation/education only; the Teacher never gives signals and
execution belongs to THE ENFORCER.

## What is deeper now (`assets/teacher-widget.js`)

- **Multi-step teach — concept → example → check.** "Teach me VWAP
  step by step" / "Enséñame la Estrategia B paso a paso" returns
  Step 1 Concept (verified curriculum text), Step 2 Example
  (simulated teaching numbers, labeled), Step 3 Check yourself (a
  question the student answers in their own words). ~30 topics carry
  curated EN/ES example/check/why/how material.
- **Generalized compare / why / how.** Any two known topics can be
  compared ("Compare VWAP and RSI", "Compara DOM y VWAP") with a
  "different jobs, neither is permission" synthesis; "Why does risk
  matter?" and "How do I use EMA?" (EN/ES) reason from the topic's
  purpose and a numbered use procedure plus a simulated example.
  Honest labels propagate: a comparison touching DOM/gamma stays
  UNVERIFIABLE.
- **Thread follow-ups.** With topic memory: "Why does that matter?",
  "Compare it with RSI", "How do I practice that?", "Give me another
  example" / "Dame otro ejemplo" (a genuinely different simulated
  case). Follow-up chips are reasoning-aware (why / how / another
  example / quiz) and every chip actually answers.
- **Personalized study plan.** Built from the student's
  browser-local profile only: weak topics first (with the exact
  teach/quiz cycle to fix them), then the next unseen module in
  curriculum order, journaled simulation practice, level wording
  (beginner/advanced), and quiz mark. No memory yet → an honest
  starter plan that says so. Nothing leaves the browser; "forget my
  profile" erases it. Risk constants ($369 / $600 / 1 MNQ) are never
  altered by personalization.
- **Concise first.** The spoken answer is the short verdict/step-1
  summary; the full steps live on screen. Guardrails run before
  reasoning: buy/sell-now, signal and live-price asks still get the
  refusal, even phrased as "teach me how to buy now".

## Distinct Teacher voice EN/ES

Warm male professor profile (`TEACHER_VOICE`): EN pitch 0.82 / rate
0.94 (en-US), ES pitch 0.84 / rate 0.90 (es-MX, a touch slower for
clarity) — the Teacher's own voice, not THE ENFORCER's. Robust
selection (`pickVoiceFrom`): same-language only, expanded EN/ES male
name hints with word-boundary matching (no "America"→"Eric" trap),
natural/neural quality bonus, novelty voices penalized, female
same-language voice still picked when it is the only audible option,
and null (device default for the language tag) rather than forcing a
wrong-language voice. Audibility machinery (unlock queue, watchdog,
retry, chunking, lip-sync) is unchanged.

## Gateway-ready structure (still not configured)

`buildGatewayRequest()` defines the structured request a future
founder-approved server gateway would receive: version, kind,
question, language, role, thread topic, weak-topic ids, level,
`structure: ["concept","example","check"]`, and hard constraints
(education only, simulation only, no signals, no profit promises,
concise first, AI INTERPRETATION label, scripted fallback). It
carries no key, no correction text and no journal content. The
existing read-only gateway route now sends those fields as query
parameters, is consulted **only** for truly open questions, filters
instruction/profit language, and falls back to the labeled scripted
answer on any failure. No page configures `MQTeacherGatewayUrl`
today; connecting live intelligence remains a separate founder
approval (server-side via M&Q AI Connect; avatar is interface only).

## Tests

- `tests/teacher-advanced-v2.test.js` — 14 tests: teach structure
  EN/ES, compare/why/how, thread follow-ups, chip validity,
  personalized vs starter plan, voice profile + selection, gateway
  shape/leakage, guardrail non-bypass, all suggestion/role chips.
- Full suite: `node --test tests/*.test.js` — 53/53 (39 prior + 14).
