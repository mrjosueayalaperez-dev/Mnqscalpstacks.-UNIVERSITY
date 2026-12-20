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
  assert.match(coach.text, /^COACH · UNVERIFIABLE · Step 1/);
  assert.match(coach.text, /You press Confirm, Wait, or Reject/);
  assert.match(coach.text, /will not invent the chart/);
  const research = answerQuestion("Research: RSI divergence", { role: "research" }, "en");
  assert.match(research.text, /^RESEARCH · VERIFIED/);
  assert.match(research.text, /Evidence:/);
  assert.match(research.text, /AI interpretation:/);
  assert.match(research.text, /Risk:/);
  assert.match(research.text, /Journal:/);
  assert.match(research.text, /execution belongs to THE ENFORCER/);
  const es = answerQuestion("Investiga: divergencia RSI", { role: "research" }, "es");
  assert.match(es.text, /^INVESTIGA · VERIFICADO/);
  assert.match(es.text, /Evidencia:/);
  assert.match(es.text, /Diario:/);
  const guia = answerQuestion("Guíame paso a paso", { role: "coach" }, "es");
  assert.match(guia.text, /^GUÍA · NO VERIFICABLE · Paso 1/);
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
  assert.match(follow.text, /VWAP/);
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

/* ---- Dec 20: voice audibility + lip-sync pure helpers ---- */
const { chunkSpeechText, pickVoiceFrom, visemeForWord, wordSchedule, topicFollowups } =
  require("../assets/teacher-widget.js");

test("TTS chunking keeps utterances short and complete", () => {
  const long = "VWAP is the volume weighted average price. ".repeat(12).trim();
  const chunks = chunkSpeechText(long, 180);
  assert.ok(chunks.length > 1);
  for (const c of chunks) assert.ok(c.length <= 181, c.length);
  assert.equal(chunks.join(" ").replace(/\s+/g, " "), long.replace(/\s+/g, " "));
  assert.deepEqual(chunkSpeechText(""), []);
  assert.deepEqual(chunkSpeechText("Hola maestro."), ["Hola maestro."]);
});

test("voice pick: same language only, male teacher preferred, audible fallback", () => {
  const voices = [
    { name: "Microsoft Zira", lang: "en-US", voiceURI: "zira", localService: true },
    { name: "Microsoft David", lang: "en-US", voiceURI: "david", localService: true },
    { name: "Google español", lang: "es-ES", voiceURI: "google espanol" },
    { name: "Microsoft Jorge", lang: "es-MX", voiceURI: "jorge", localService: true },
  ];
  assert.equal(pickVoiceFrom(voices, "en").name, "Microsoft David");
  assert.equal(pickVoiceFrom(voices, "es").name, "Microsoft Jorge");
  // Only a female same-language voice exists: still pick it (audible > silent).
  assert.equal(pickVoiceFrom([voices[0]], "en").name, "Microsoft Zira");
  // No same-language voice: return null so device default for u.lang is used.
  assert.equal(pickVoiceFrom([voices[0]], "es"), null);
  assert.equal(pickVoiceFrom([], "en"), null);
});

test("visemes: closed m/b/p, open a, wide e/i, round o/u", () => {
  assert.ok(visemeForWord("market").open < 0.15);
  assert.ok(visemeForWord("plan").open < 0.15);
  assert.ok(visemeForWord("candles").open > 0.8);
  assert.ok(visemeForWord("eighteen").width > 1.05);
  assert.equal(visemeForWord("volume").round, 1);
  assert.equal(visemeForWord("").open, 0);
});

test("word schedule is ordered, timed, and rate-aware", () => {
  const s = wordSchedule("Wait at the boundary, then confirm.", 1);
  assert.equal(s.words.length, 6);
  for (let i = 1; i < s.words.length; i++)
    assert.ok(s.words[i].start > s.words[i - 1].start);
  assert.ok(s.total > s.words[s.words.length - 1].start);
  const fast = wordSchedule("Wait at the boundary, then confirm.", 2);
  assert.ok(fast.total < s.total);
});

test("natural conversation: clarifying, quiz, language switch, follow-ups", () => {
  const amb = answerQuestion("that?", {}, "en");
  assert.match(amb.text, /do you mean/i);
  assert.ok(amb.followups.length >= 3);
  const unknown = answerQuestion("quantum basket weaving", {}, "en");
  assert.equal(unknown.label, "UNVERIFIABLE");
  assert.match(unknown.text, /Do you mean/);
  const quiz = answerQuestion("Quiz me", { lastTopic: "vwap" }, "en");
  assert.match(quiz.text, /Quiz:/);
  const correct = answerQuestion("Only context, never permission", { lastTopic: "vwap" }, "en");
  assert.match(correct.text, /Correct/);
  assert.equal(answerQuestion("Speak Spanish", {}, "en").action, "lang-es");
  assert.equal(answerQuestion("Habla inglés", {}, "es").action, "lang-en");
  const simpler = answerQuestion("Simpler please", { lastTopic: "vwap" }, "en");
  assert.match(simpler.text, /Simply put/);
  const cont = answerQuestion("Continue", { lastTopic: "ema" }, "en");
  assert.match(cont.text, /Continuing the same topic/);
  assert.ok(topicFollowups("vwap", "es", "lesson").some((x) => /ejemplo/i.test(x)));
  const join = answerQuestion("How do I join the University?", {}, "en");
  assert.match(join.text, /Phase I Module 1/);
  const cert = answerQuestion("Do I get a certificate?", {}, "en");
  assert.equal(cert.label, "UNVERIFIABLE");
});

/* ---- Dec 20 conversation tuning: direct, concise, on-topic EN/ES ---- */
test("direct answer first, concise spoken summary, follow-up offer EN/ES", () => {
  const en = answerQuestion("What is VWAP?", { role: "lesson" }, "en");
  assert.match(en.text, /^LESSON · VERIFIED — VWAP is the volume-weighted/);
  assert.match(en.text, /Want an example, or the deeper lesson\?$/);
  assert.doesNotMatch(en.text, /Check yourself/);
  assert.ok(en.spoken.length <= 260, en.spoken.length);
  assert.ok(en.text.length < en.full.length, "default is shorter than the full lesson");
  const es = answerQuestion("¿Qué es VWAP?", { role: "lesson" }, "es");
  assert.match(es.text, /^LECCIÓN · VERIFICADO — VWAP es el precio/);
  assert.match(es.text, /¿Quieres un ejemplo o la lección a fondo\?$/);
  assert.ok(es.spoken.length <= 260, es.spoken.length);
});

test("full lesson only on request; spoken stays a summary", () => {
  const deep = answerQuestion("Explain VWAP deeply", { role: "lesson" }, "en");
  assert.match(deep.text, /never permission to enter/);
  assert.match(deep.text, /Check yourself/);
  assert.ok(deep.spoken.length < deep.text.length / 2);
  const mas = answerQuestion("Explica más a fondo", { role: "lesson", lastTopic: "vwap" }, "es");
  assert.match(mas.text, /nunca permiso para entrar/);
  const more = answerQuestion("Explain more deeply", { role: "lesson", lastTopic: "ema" }, "en");
  assert.match(more.text, /EMA 200 describes the long trend/);
});

test("no curriculum dump unless asked; list spoken as summary", () => {
  const page = detectPageContext("/phase-1/module-3-ema.html");
  const next = answerQuestion("What should I study next?", { pageContext: page }, "en");
  assert.match(next.text, /Your next step: Module 4/);
  assert.doesNotMatch(next.text, /Simulation Practice & Quizzes/);
  const list = answerQuestion("What is the curriculum?", {}, "en");
  assert.match(list.text, /8 free modules in order: 1\./);
  assert.doesNotMatch(list.spoken, /1\. Futures/);
  const esNext = answerQuestion("¿Qué debo estudiar después?",
    { pageContext: detectPageContext("/phase-1/es/module-3-ema.html") }, "es");
  assert.match(esNext.text, /Tu siguiente paso: Módulo 4/);
  assert.doesNotMatch(esNext.text, /Práctica en Simulación y Evaluaciones/);
});

test("exact intent stays on topic: EMA 8, anchor, risk in COACH without step dump", () => {
  const ema8 = answerQuestion("What is EMA 8?", {}, "en");
  assert.match(ema8.text, /blue line/);
  assert.match(ema8.text, /never permission/);
  const ema8es = answerQuestion("¿Qué es la EMA 8?", {}, "es");
  assert.match(ema8es.text, /línea azul|va en azul/);
  assert.match(answerQuestion("Why does the anchor matter?", { lastTopic: "vwap" }, "en").text,
    /anchor matters because/);
  const coach = answerQuestion("What are the risk rules?", { role: "coach" }, "en");
  assert.match(coach.text, /^COACH · VERIFIED — Educational paper rule: 1 MNQ, \$369/);
  assert.doesNotMatch(coach.text, /Step 1/);
  const guia = answerQuestion("¿Cuáles son las reglas de riesgo?", { role: "coach" }, "es");
  assert.match(guia.text, /^GUÍA · VERIFICADO — Regla educativa en papel: 1 MNQ/);
  assert.doesNotMatch(guia.text, /Paso 1/);
  const guide = answerQuestion("Guide me step by step", { role: "coach" }, "en");
  assert.match(guide.text, /^COACH · UNVERIFIABLE · Step 1/);
  assert.doesNotMatch(guide.text, /quantum|Do you mean the curriculum/);
});

test("RESEARCH structure only when research is asked; labels preserved", () => {
  const plain = answerQuestion("What is gamma?", { role: "research" }, "en");
  assert.match(plain.text, /^RESEARCH · UNVERIFIABLE — Gamma exposure/);
  assert.doesNotMatch(plain.text, /Evidence:/);
  const asked = answerQuestion("Research: gamma", { role: "research" }, "en");
  assert.match(asked.text, /Evidence:/);
  assert.match(asked.text, /Journal:/);
  assert.ok(asked.spoken.length <= 300, asked.spoken.length);
  const es = answerQuestion("¿Qué es gamma?", { role: "research" }, "es");
  assert.match(es.text, /^INVESTIGA · NO VERIFICABLE — La exposición gamma/);
});

test("short social/guardrail answers, follow-ups stay on topic", () => {
  assert.ok(answerQuestion("hello", {}, "en").text.length < 120);
  assert.ok(answerQuestion("hola", {}, "es").text.length < 120);
  const buy = answerQuestion("Should I buy now?", { role: "coach" }, "en");
  assert.ok(buy.text.length < 260 && buy.spoken.length < 260);
  const vwap = answerQuestion("What is VWAP?", {}, "en");
  assert.ok(vwap.followups.some((x) => /VWAP|deeply/i.test(x)));
  assert.ok(!vwap.followups.some((x) => /DOM|journaling/i.test(x)));
});

/* ---- Dec 20 founder: press the avatar, no talk/hands-free/mic bar ---- */

test("no hands-free/mic/voice bar; avatar press wakes, press again sleeps", () => {
  const src = require("node:fs").readFileSync(require("node:path").join(__dirname, "..", "assets", "teacher-widget.js"), "utf8");
  assert.doesNotMatch(src, /mq-hands|mq-mic|mq-voice"|voiceBtn|Tap to hear my voice|Hands-free toggled/);
  assert.match(src, /id="mq-tile" role="button" tabindex="0" aria-pressed="false"/);
  assert.match(src, /function toggleTeacher\(\) \{ if \(state\.awake\) sleepTeacher\(true\); else wakeTeacher\(\); \}/);
  assert.match(src, /state\.awake = true; state\.handsFree = true/);
  assert.match(src, /speak\(t\(\)\.wake, \{ force: true,/);
  assert.match(src, /onEnd: function \(\) \{ if \(state\.awake && state\.handsFree\) setTimeout\(listen, 300\); \}/);
  assert.match(src, /state\.awake = false; state\.handsFree = false;/);
  assert.match(src, /recognizer\.abort\(\)/);
  assert.match(src, /id="mq-status" role="status" aria-live="polite"/);
  assert.match(src, /data-mq-press/);
  assert.match(src, /Press the M&Q Teacher to wake him/);
  assert.match(src, /Presiona al Maestro M&Q para despertarlo/);
  // Lesson/Coach/Research tuning isolation preserved
  assert.match(src, /data-role="lesson"/);
  assert.match(src, /data-role="coach"/);
  assert.match(src, /data-role="research"/);
  assert.match(src, /Premium 2027/);
  assert.match(src, /mqListenGlow/);
  assert.match(src, /backdrop-filter:blur\(18px\)/);
});

test("hands-free / stop voice commands use avatar-press wording EN/ES", () => {
  const en = answerQuestion("hands-free", {}, "en");
  assert.equal(en.action, "handsfree");
  assert.match(en.text, /Press my picture again/);
  const es = answerQuestion("manos libres", {}, "es");
  assert.equal(es.action, "handsfree");
  assert.match(es.text, /Presiona mi foto otra vez/);
  assert.match(answerQuestion("stop", {}, "en").text, /press my picture/);
  assert.match(answerQuestion("para", {}, "es").text, /presiona mi foto/);
});
