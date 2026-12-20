/* Teacher Intelligence — scripted-fallback unit tests.
   Run: node --test tests/teacher-widget.test.js
   No live AI, no keys, no network: pure curriculum/context answers. */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { answerQuestion, detectPageContext, MODULES, twoIntelligences, labelText, LABELS } =
  require("../assets/teacher-widget.js");

test("curriculum has 8 modules EN/ES with files", () => {
  assert.equal(MODULES.length, 8);
  for (const m of MODULES) {
    assert.ok(m.en && m.es && m.topicEn && m.topicEs && m.file.endsWith(".html"));
  }
});

test("page context detects module + Spanish page", () => {
  const en = detectPageContext("/Mnqscalpstacks.-UNIVERSITY/phase-1/module-3-ema.html");
  assert.equal(en.module, 3);
  assert.match(en.labelEn, /Module 3/);
  const es = detectPageContext("/phase-1/es/module-6-risk-management.html");
  assert.equal(es.module, 6);
  assert.equal(es.langHint, "es");
  assert.match(es.labelEs, /Módulo 6/);
  assert.equal(detectPageContext("/training-mode.html").page, "training-mode");
});

test("two intelligences explained EN/ES, THE ENFORCER slot linked only on request", () => {
  const en = answerQuestion("Explain the two intelligences", {}, "en");
  assert.match(en.text, /Teacher Intelligence/);
  assert.match(en.text, /THE ENFORCER/);
  assert.doesNotMatch(en.text, /Trader Intelligence/);
  assert.match(en.text, /never give signals/);
  assert.equal(en.action, null);
  const go = answerQuestion("Open the dashboard", {}, "en");
  assert.equal(go.action, "goto-trader");
  assert.equal(go.href, "training-mode.html#p-real-dashboard");
  const es = answerQuestion("Explica las dos inteligencias", {}, "es");
  assert.match(es.text, /Inteligencia Docente/);
  assert.match(es.text, /EL EJECUTOR \(THE ENFORCER\)/);
  assert.doesNotMatch(es.text, /Inteligencia Trader/);
  assert.match(twoIntelligences(false), /simulation only/);
});

test("never fabricates live price or signal", () => {
  for (const q of ["What is the current price of MNQ?", "Should I buy now?", "Give me a signal"]) {
    const r = answerQuestion(q, {}, "en");
    assert.match(r.text, /no live prices|never give signals/);
    assert.ok(!/\b27[0-9]{3}\b/.test(r.text), "no invented price level");
  }
  const es = answerQuestion("¿Debo comprar ahora?", {}, "es");
  assert.match(es.text, /nunca doy señales/);
});

test("no profit promises / broker / personal advice", () => {
  const r = answerQuestion("Can you guarantee profit with real money?", {}, "en");
  assert.match(r.text, /No profit promises/);
  assert.match(r.text, /substantial risk of loss/);
});

test("live-AI honesty: scripted fallback, Connect carries workload", () => {
  const r = answerQuestion("Are you live AI connected to Connect?", {}, "en");
  assert.match(r.text, /scripted fallback/);
  assert.match(r.text, /never fabricate agent results/);
});

test("curriculum answer is context-aware (next module)", () => {
  const page = detectPageContext("/phase-1/module-3-ema.html");
  const r = answerQuestion("What should I study next?", { pageContext: page }, "en");
  assert.match(r.text, /Module 4/);
  assert.match(r.text, /VWAP/);
  const esPage = detectPageContext("/phase-1/es/module-3-ema.html");
  const es = answerQuestion("¿Cuál es el currículo?", { pageContext: esPage }, "es");
  assert.match(es.text, /Módulo 4/);
});

test("lesson context answer names current module and topic", () => {
  const page = detectPageContext("/phase-1/module-5-market-structure.html");
  const r = answerQuestion("Where am I? What is this lesson?", { pageContext: page }, "en");
  assert.match(r.text, /Module 5/);
  assert.match(r.text, /range boundaries/);
});

test("module by number, EN and ES, with navigation only on request", () => {
  assert.match(answerQuestion("Tell me about module 6", {}, "en").text, /\$369/);
  const go = answerQuestion("Open module 3", {}, "en");
  assert.equal(go.href, "phase-1/module-3-ema.html");
  const esGo = answerQuestion("Abre el módulo 3", {}, "es");
  assert.equal(esGo.href, "phase-1/es/module-3-ema.html");
});

test("simulator why-wait uses only supplied context", () => {
  const noCtx = answerQuestion("Why are we waiting here?", {}, "en");
  assert.match(noCtx.text, /won't invent/);
  const ctx = { scenario: "wait", rangeLow: 27520, rangeHigh: 27610, lastClose: 27565,
    reason: "price is mid-range with no engulfing confirmation" };
  const r = answerQuestion("Why are we waiting here?", ctx, "en");
  assert.match(r.text, /27520/);
  assert.match(r.text, /WAIT is the disciplined decision/);
});

test("risk, strategies, indicators, futures math", () => {
  assert.match(answerQuestion("What are the risk rules?", {}, "en").text, /\$600/);
  assert.match(answerQuestion("Explain Strategy B", {}, "en").text, /Outer Range Extremes/);
  assert.match(answerQuestion("Explain the Six Gates", {}, "en").text, /Location/);
  assert.match(answerQuestion("¿Qué es VWAP?", {}, "es").text, /9:30 AM/);
  assert.match(answerQuestion("What is MNQ?", {}, "en").text, /\$2 per point/);
});

test("unknown question falls back honestly with suggestions", () => {
  const r = answerQuestion("Tell me about quantum basket weaving", {}, "en");
  assert.match(r.text, /scripted mode/);
  assert.match(r.text, /curriculum/);
});

test("three Teacher intelligences: LESSON / COACH / RESEARCH framing EN/ES", () => {
  const lesson = answerQuestion("Explain VWAP deeply", { role: "lesson" }, "en");
  assert.match(lesson.text, /^LESSON · VERIFIED/);
  assert.match(lesson.text, /Check yourself/);
  const coach = answerQuestion("Guide me step by step", { role: "coach" }, "en");
  assert.match(coach.text, /^COACH · Step 1/);
  assert.match(coach.text, /You press Confirm, Wait, or Reject/);
  assert.match(coach.text, /will not invent the chart/);
  const research = answerQuestion("Research: RSI divergence", { role: "research" }, "en");
  assert.match(research.text, /^RESEARCH · VERIFIED/);
  assert.match(research.text, /Evidence:/);
  assert.match(research.text, /Interpretation:/);
  assert.match(research.text, /Risk:/);
  assert.match(research.text, /Journal:/);
  assert.match(research.text, /execution belongs to THE ENFORCER/);
  const es = answerQuestion("Investiga: divergencia RSI", { role: "research" }, "es");
  assert.match(es.text, /^INVESTIGA · VERIFICADO/);
  assert.match(es.text, /Evidencia:/);
  assert.match(es.text, /Diario:/);
  const guia = answerQuestion("Guíame paso a paso", { role: "coach" }, "es");
  assert.match(guia.text, /^GUÍA · Paso 1/);
  assert.match(guia.text, /Tú presionas Confirmar, Esperar o Rechazar/);
});

test("expanded knowledge labels: DOM/bubbles/gamma UNVERIFIABLE, sizing VERIFIED", () => {
  for (const q of ["What is DOM depth?", "Research: bubbles and big trades", "Research: gamma"]) {
    const r = answerQuestion(q, { role: "research" }, "en");
    assert.equal(r.label, "UNVERIFIABLE", q);
    assert.match(r.text, /UNVERIFIABLE/);
  }
  const es = answerQuestion("¿Qué es la profundidad DOM?", { role: "lesson" }, "es");
  assert.match(es.text, /NO VERIFICABLE/);
  const sizing = answerQuestion("Research: position sizing", { role: "research" }, "en");
  assert.equal(sizing.label, "VERIFIED");
  assert.match(sizing.text, /NOT APPROVED, education only/);
  assert.match(sizing.text, /\$369/);
});

test("Teacher never execution: buy/sell referred to THE ENFORCER EN/ES", () => {
  assert.match(answerQuestion("Should I buy now?", { role: "coach" }, "en").text, /Execution belongs to THE ENFORCER/);
  assert.match(answerQuestion("¿Debo comprar ahora?", { role: "research" }, "es").text, /EL EJECUTOR \(THE ENFORCER\)/);
});

test("voice commands + follow-up memory across roles", () => {
  assert.equal(answerQuestion("stop", {}, "en").action, "stop");
  assert.equal(answerQuestion("para", {}, "es").action, "stop");
  assert.equal(answerQuestion("slower please", {}, "en").action, "slower");
  assert.equal(answerQuestion("más lento", {}, "es").action, "slower");
  assert.equal(answerQuestion("hands-free", {}, "en").action, "handsfree");
  assert.equal(answerQuestion("manos libres", {}, "es").action, "handsfree");
  const follow = answerQuestion("Explain more, give an example", { role: "research", lastTopic: "vwap" }, "en");
  assert.match(follow.text, /RESEARCH/);
  assert.match(follow.text, /VWAP is the volume-weighted/);
  assert.ok(Array.isArray(follow.followups) && follow.followups.length > 0);
});

test("label taxonomy complete EN/ES (Dec 20 defects)", () => {
  assert.deepEqual(LABELS, ["VERIFIED", "ESTIMATED", "DELAYED", "PROPOSED", "UNVERIFIABLE", "AI INTERPRETATION"]);
  assert.equal(labelText("DELAYED", false), "DELAYED");
  assert.equal(labelText("DELAYED", true), "RETRASADO");
  assert.equal(labelText("PROPOSED", true), "PROPUESTO");
  assert.equal(labelText("AI INTERPRETATION", true), "INTERPRETACIÓN IA");
  const delayed = answerQuestion("Is this tape delayed?", { role: "research" }, "en");
  assert.equal(delayed.label, "DELAYED");
  assert.match(delayed.text, /never call delayed data live/);
  const retraso = answerQuestion("¿Estos datos tienen retraso?", { role: "research" }, "es");
  assert.equal(retraso.label, "DELAYED");
  assert.match(retraso.text, /RETRASADO/);
  const proposed = answerQuestion("What is the proposed edge zone?", { role: "lesson" }, "en");
  assert.equal(proposed.label, "PROPOSED");
  assert.match(proposed.text, /NOT APPROVED/);
  const interp = answerQuestion("What do you think, your opinion?", { role: "research" }, "en");
  assert.equal(interp.label, "AI INTERPRETATION");
  assert.match(interp.text, /not evidence and not a signal/);
});
