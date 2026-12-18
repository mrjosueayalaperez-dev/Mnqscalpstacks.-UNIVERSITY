# M&Q University — Master Phase 0–2: Floating Teacher (preview PR, NOT merged)
Dec 18, 2026 · Base main `dfa378b` · KNOWLEDGE IS THE LEGACY
Free education · simulation only · no broker · no profit promises

## Honest status
- Floating teacher tile: BUILT in this PR, unit-tested answer logic, NOT merged, NOT deployed, NOT phone-validated.
- Conversational intelligence: **SCRIPTED FALLBACK, labeled in the UI.** No live AI, no external
  connection, no purchase, no credentials. Keyword Q&A is not disguised as AI.
- Simulator awareness: answers to "Why are we waiting here?" are generated from structured
  context (`MQTeacher.setContext`) supplied by the Learning Center exercise — scenario, reason,
  simulated range boundaries, last close. Missing context is disclosed, never invented.

## What this PR adds
1. `assets/teacher-widget.js` — persistent ~1.5in (144px; 112px small phones) circular floating
   teacher tile, draggable, expand/minimize/hide, mute, stop/interrupt speech, mic where the
   browser supports it (text always available), EN/ES toggle, male-voice TTS scoring pitch 0.78,
   session persistence (`mqu.teacher.session.v1` in sessionStorage: language, lesson, simulator
   context, recent conversation) so the teacher survives classroom → simulator navigation.
   "Teacher, take me to the simulator" focuses `#simulator` or navigates to
   `learning-center.html#simulator`, tile stays visible, student presses Confirm/Wait/Reject.
2. Widget included on `index.html`, `platform.html`, `teacher-studio.html`, `learning-center.html`.
3. Learning Center defect fixes (Phase 1 closure):
   - Stale "PREVIEW — NOT PUBLISHED" label removed (page is live).
   - Confirm/Wait/Reject no longer random-graded: three deterministic seeded scenarios
     (WAIT mid-range / CONFIRM boundary breakout / REJECT over-extended), each with an
     EN/ES explanation of the correct answer, journaled to `mqu.sim.journal.v1`.
   - Risk Lab: 1-MNQ educational sizing (no "max 9 contracts"), fees/slippage-excluded note,
     invalid inputs = NO TRADE, over $369 cap = NO TRADE. Math: $2/point/MNQ.
   - Ask-the-teacher labeled scripted fallback EN/ES.
4. Docs: Phase 0 audit + architecture/cost proposal (separate files in this PR).

## Acceptance test matrix
| Test | Result |
|---|---|
| Widget JS syntax (`node --check`) | PASS |
| "Why are we waiting here?" with context (EN) | PASS — cites reason, range 27422.5–27482.5, last close |
| Same (ES) | PASS |
| Same without context | PASS — discloses missing context, invents nothing |
| "Take me to the simulator" intent | PASS — goto-simulator action |
| EMA definition in answer | PASS — exponentially weighted; VWAP session caveat |
| Android phone voice/mic/tile placement | NOT TESTED — Josue's phone is the test |
| 375/390px visual | NOT TESTED (CSS breakpoint at 480px present) |
| Live AI conversation | NOT CONNECTED — requires founder approval (see architecture proposal) |
| Lip-sync video avatar | NOT BUILT — paid-provider decision, see proposal |

## Next gates (founder approval each)
1. Merge this preview PR (or request changes) — then verify GitHub Pages publication live.
2. Phone acceptance: EN/ES male voice, mic, tile not covering simulator controls.
3. Phase 3 conversational AI: approve free-tier server proxy accounts (keys founder-typed
   into server secrets only) per architecture proposal; scripted fallback stays permanent.
4. Phase 3+ paid avatar/lip-sync: separate written approval with monthly cap. No purchase made.
