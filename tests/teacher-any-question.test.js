/* Teacher any-question intelligence (Dec 20 founder: "only 3 choices,
   cannot answer other questions — give more intelligence").
   Run: node --test tests/teacher-any-question.test.js
   Scripted fallback, labeled; no live AI, no keys, no network. */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { answerQuestion, SUGGESTIONS, rotatingChips } =
  require("../assets/teacher-widget.js");

/* [question, lang, ctx, expected regex, opts?] */
const CASES = [
  // Capabilities / help / greetings
  ["What can I ask you?", "en", {}, /Ask me anything/],
  ["¿Qué te puedo preguntar?", "es", {}, /Pregúntame lo que sea/],
  ["What can you teach me?", "en", {}, /module 1-8/],
  ["Hello teacher", "en", {}, /Ask me anything/],
  ["Hola maestro", "es", {}, /Pregúntame lo que sea/],
  // Modules 1-8 EN/ES
  ["What is module 1 about?", "en", {}, /Module 1/],
  ["Tell me about module 2", "en", {}, /Candlestick/],
  ["Module 3", "en", {}, /EMA/],
  ["What do we learn in module 4?", "en", {}, /VWAP/],
  ["Module 5 in simple words", "en", {}, /Simply put, Module 5/],
  ["¿Qué es el módulo 6?", "es", {}, /Módulo 6/],
  ["Módulo 7", "es", {}, /Psicología/],
  ["¿Y el módulo 8?", "es", {}, /Módulo 8/],
  // Strategy A/B, Six Gates
  ["What are the Six Gates?", "en", {}, /Location.*Activity.*Candle Close.*Retest.*Alignment.*Risk/s],
  ["¿Cuáles son las Seis Puertas?", "es", {}, /Ubicación/],
  ["Explain Strategy B", "en", {}, /Outer Range|range boundary/],
  ["Explica la Estrategia B", "es", {}, /límite del rango/],
  ["Strategy A or Strategy B?", "en", {}, /Six Gates.*Outer Range/s],
  ["¿Estrategia A o Estrategia B?", "es", {}, /Seis Puertas/],
  ["Why do we wait at the boundary?", "en", {}, /boundary|WAIT/i],
  // Risk $369/$600, sizing, math
  ["What are the risk rules?", "en", {}, /\$369/],
  ["¿Cuáles son las reglas de riesgo?", "es", {}, /\$369/],
  ["How many contracts with $369?", "en", {}, /1 MNQ|\$369/],
  ["How much is a 10-point MNQ move?", "en", {}, /\$20\.00/],
  ["¿Cuánto vale un movimiento de 25 puntos?", "es", {}, /\$50\.00/],
  ["What is a tick?", "en", {}, /0\.25.*\$0\.50/s],
  ["¿Qué es un tick?", "es", {}, /\$0\.50/],
  ["What is slippage?", "en", {}, /[Ss]lippage/],
  ["¿Qué es el deslizamiento?", "es", {}, /deslizamiento/],
  ["What is a stop loss?", "en", {}, /never widened|pre-decided/],
  ["What is margin?", "en", {}, /[Mm]argin/],
  ["¿Qué es el apalancamiento?", "es", {}, /apalancamiento|margen/],
  // Indicators
  ["What is EMA 8?", "en", {}, /blue line|EMA 8/],
  ["EMA 8 vs EMA 21 — what changes?", "en", {}, /EMA/],
  ["Explain VWAP like a beginner", "en", {}, /Simply put/],
  ["Explica VWAP como principiante", "es", {}, /En simple/],
  ["Why does the VWAP anchor matter?", "en", {}, /anchor/],
  ["EMA vs VWAP, difference?", "en", {}, /flowing.*winning|supporting context/s],
  ["What is RSI divergence?", "en", {}, /[Dd]ivergence/],
  ["¿Qué es la divergencia RSI?", "es", {}, /divergencia/],
  ["What are bubbles?", "en", {}, /ESTIMATED|big-trade/],
  ["¿Qué son las burbujas?", "es", {}, /ESTIMADAS|operaciones grandes/],
  ["What is DOM depth?", "en", {}, /depth of market|DOM/],
  ["¿Qué es la profundidad DOM?", "es", {}, /DOM/],
  ["DOM vs bubbles?", "en", {}, /intention.*evidence|Intention versus evidence/is],
  ["What is gamma, honestly?", "en", {}, /UNVERIFIABLE|gamma/],
  ["¿Qué es gamma?", "es", {}, /gamma/],
  // Journal, simulator, session, psychology
  ["Teach me journaling", "en", {}, /[Jj]ournal/],
  ["Enséñame el diario", "es", {}, /[Rr]egistra|diario/],
  ["How does Training Mode work?", "en", {}, /Confirm, Wait, or Reject/],
  ["¿Cómo funciona el Modo de Entrenamiento?", "es", {}, /Confirmar, Esperar o Rechazar/],
  ["What times does the session run?", "en", {}, /9:30 AM-4:00 PM/],
  ["¿A qué hora es la sesión?", "es", {}, /9:30 AM/],
  ["I keep chasing the price, help", "en", {}, /chase|WAIT/i],
  ["Sigo perdiendo, ¿qué hago?", "es", {}, /racha|diario/],
  ["What is FOMO?", "en", {}, /FOMO/],
  // Study plan / what next / quiz
  ["Make me a study plan", "en", {}, /study plan/i],
  ["Hazme un plan de estudio", "es", {}, /Plan de estudio/],
  ["What should I study next?", "en", {}, /Module 1|next step/],
  ["Quiz me on risk", "en", {}, /Quiz:/],
  ["Quiz me on DOM", "en", {}, /DOM/],
  ["Hazme una pregunta de gamma", "es", {}, /Pregunta:/],
  ["Quiz me on Strategy B", "en", {}, /mid-range|Confirm, wait, or reject/],
  // Glossary / concepts
  ["Long vs short, explained", "en", {}, /Long means/],
  ["What is the bid and ask spread?", "en", {}, /bid is/],
  ["Limit order vs market order?", "en", {}, /limit order/],
  ["What is drawdown?", "en", {}, /[Dd]rawdown/],
  ["What is a doji candle?", "en", {}, /doji/],
  ["Trend vs range difference?", "en", {}, /Trend:/],
  ["What happens on FOMC day?", "en", {}, /FOMC/],
  ["What is the opening range?", "en", {}, /opening range/i],
  ["Which timeframe should I use, 15m 5m or 1m?", "en", {}, /15m for the range|15m\/5m\/1m/],
  // Follow-ups with memory
  ["Give me an example", "en", { lastTopic: "vwap" }, /VWAP example/],
  ["Explain more deeply", "en", { lastTopic: "ema" }, /EMA/],
  ["Simpler please", "en", { lastTopic: "rsi" }, /Simply put/],
  // Open / unknown: never dead-end, honest, clarifying, rotating ideas
  ["Tell me about quantum basket weaving", "en", {}, /scripted mode.*Do you mean/s],
  ["¿Qué opinas de la astrología financiera?", "es", {}, /modo guiado|INTERPRETACIÓN|opinas|historia/],
  ["How do options greeks hedge a futures book?", "en", {}, /greeks|UNVERIFIABLE/],
];

test(`any-question battery: ${CASES.length} varied EN/ES questions answered`, () => {
  assert.ok(CASES.length >= 60, "aim 50+ cases, have " + CASES.length);
  for (const [q, lang, ctx, re] of CASES) {
    const r = answerQuestion(q, ctx || {}, lang);
    assert.ok(r && r.text && r.text.length > 30, q + " -> substantive answer");
    assert.match(r.text, re, q + " -> " + r.text.slice(0, 160));
    assert.ok(r.spoken && r.spoken.length <= 420, q + " spoken summary short: " + (r.spoken || "").length);
    assert.ok(Array.isArray(r.followups) && r.followups.length >= 3, q + " follow-up ideas");
    assert.doesNotMatch(r.text, /\b(buy|sell) now\b|guaranteed profit/i, q + " no instruction/promise");
  }
});

test("unknown open question: honest label, clarifying, gateway-eligible, no dead end", () => {
  const r = answerQuestion("Tell me about quantum basket weaving", {}, "en");
  assert.equal(r.label, "UNVERIFIABLE");
  assert.equal(r.openQuestion, true);
  assert.match(r.text, /no menu/);
  const es = answerQuestion("Cuéntame de jardinería cuántica", {}, "es");
  assert.equal(es.openQuestion, true);
  assert.match(es.text, /sin menú|¿Quieres decir/);
});

test("known answers are scripted-instant (not gateway-eligible)", () => {
  for (const q of ["What is VWAP?", "What are the risk rules?", "Module 3", "Quiz me"]) {
    assert.notEqual(answerQuestion(q, {}, "en").openQuestion, true, q);
  }
});

test("suggestion chips rotate and are secondary to ask-anything copy", () => {
  assert.ok(SUGGESTIONS.en.length >= 16 && SUGGESTIONS.es.length >= 16);
  const a = rotatingChips("en", 0), b = rotatingChips("en", 1), c = rotatingChips("es", 2);
  assert.equal(a.length, 4);
  assert.notDeepEqual(a, b, "chips rotate between asks");
  assert.ok(c.some((x) => /[¿áéíóú]/.test(x)), "ES chips in Spanish");
  const src = fs.readFileSync(path.join(__dirname, "..", "assets", "teacher-widget.js"), "utf8");
  assert.match(src, /Ask me anything/);
  assert.match(src, /Pregúntame lo que sea/);
  assert.match(src, /optional lens, not a menu/);
  assert.match(src, /lente opcional, no un menú/);
  assert.match(src, /rotatingChips\(state\.lang, state\.askCount/);
  assert.match(src, /!fallback\.openQuestion/, "gateway only for open questions");
  assert.doesNotMatch(src, /MQTeacherGatewayUrl\s*=/, "no gateway configured/added");
});
