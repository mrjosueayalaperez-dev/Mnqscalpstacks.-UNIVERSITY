# Teacher Avatar Alive — Dec 21, 2026

Founder feedback: the University Teacher avatar looked frozen/still. He
needs a little movement matching his character and to conversate on
every talk. Marker: `avatar-alive`.

## Diagnosis (main `b234854`, PR #32)

- Idle sway existed but was a slow 7s CSS animation (±3px, 1.1°)
  inside a clipped circular tile — it read as frozen.
- Speaking only sped that sway up; the jaw/mouth moved, the head did not.
- Listening/thinking changed only glow/filter, no motion.
- Lip-sync started only on device-TTS `onstart`: muted, blocked, or
  unsupported voice meant he "talked" (text on screen) completely still.
- Learning Center `.sidepic` and generic `.teacher-rail` photos were
  never attached to the lip-sync faces at all.

## Fix (one shared file: `assets/teacher-widget.js`, every page)

- **Idle:** warm, gentle breathing (~4.8s) + sway (~8s), driven by a
  `requestAnimationFrame` loop over the pure `aliveMotion(face, t, open)`
  model. Small by design: ≤1.6% sideways, ≤1.4° tilt — a calm teacher,
  never a cartoon bounce.
- **Speaking:** head nods/tilts with the lip-sync mouth openness, so
  head and lips move together on every utterance chunk; boundary
  events still sync words when the device reports them.
- **Listening:** attentive lean-in (tilt toward the student, slightly
  closer). **Thinking:** quiet tilt the other way, settled back.
- **Every talk conversates:** `visualTalk()` runs lips + head for the
  estimated reading time when voice is muted, blocked by autoplay
  policy, unsupported, or errors — then hands over to listening.
  Stop/sleep cancels it cleanly.
- **More photos alive:** `.sidepic img` (Learning Center) and generic
  `.teacher-rail img` (Platform) are attached and press-to-wake, like
  the floating tile, studio, training, and professor photos.
- **Accessibility:** `prefers-reduced-motion` stills all motion (JS
  loop never starts; CSS transform forced off).
- **Layout/EN-ES:** professional glass/gold layout, tile size, and
  frames unchanged; alive note added EN/ES; honest scripted-fallback
  label kept. Simulation/education only; no signals, no trading.

## Tests

`node --test tests/*.test.js` — 53 prior + 8 new in
`tests/teacher-avatar-alive.test.js` (motion bounds per state,
speaking nod tied to openness, visual-talk paths, reduced motion,
EN/ES). Founder phone retest still owed: idle breathing visible,
nod while speaking, lean while listening, still with reduced motion.
