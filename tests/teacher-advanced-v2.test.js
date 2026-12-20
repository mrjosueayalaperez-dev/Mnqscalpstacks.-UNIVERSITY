/* Teacher advanced reasoning v2 (Dec 20 founder: "still the same —
   make it more advanced"). Multi-step teach, compare/why/how,
   thread follow-ups, personalized study plan, distinct warm male
   voice EN/ES. Scripted engine, honestly labeled; no gateway
   configured, no paid service, no key. Simulation only.
   Run: node --test tests/teacher-advanced-v2.test.js */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { answerQuestion, defaultProfile, learnFrom, pickVoiceFrom,
  TEACHER_VOICE, voiceProfileFor, buildGatewayRequest, detectTopics,
  personalizedStudyPlan, SUGGESTIONS, ROLE_ACTIONS } =
  require("../assets/teacher-widget.js");

test("multi-step teach EN: concept -> simulated example -> check, concise spoken", () => {
  const r = answerQuestion("Teach me VWAP step by step", {}, "en");
  assert.equal(r.reasoning, "concept-example-check");
  assert.equal(r.engine, "scripted-reasoning-v2");
  assert.match(r.text, /Step 1 — Concept: VWAP is the volume-weighted/);
  assert.match(r.text, /Step 2 — Example \(simulated\):/);
  assert.match(r.text, /Step 3 — Check yourself:/);
  assert.ok(r.spoken.length <= 260, "spoken concise first: " + r.spoken.length);
  assert.match(r.spoken, /^Step 1, concept:/);
  assert.ok(r.followups.length >= 3);
});

test("multi-step teach ES: concepto -> ejemplo simulado -> compruébate", () => {
  const r = answerQuestion("Enséñame la Estrategia B paso a paso", {}, "es");
  assert.equal(r.reasoning, "concept-example-check");
  assert.match(r.text, /Paso 1 — Concepto: Estrategia B/);
  assert.match(r.text, /Paso 2 — Ejemplo \(simulado\):/);
  assert.match(r.text, /Paso 3 — Compruébate:/);
  assert.match(r.text, /\$369/);
  assert.ok(r.spoken.length <= 260, r.spoken.length);
});

test("teach battery: many topics EN/ES get all three steps", () => {
  const cases = [
    ["Teach me EMA step by step", "en"], ["Teach me journaling", "en"],
    ["Walk me through the Six Gates", "en"], ["Explain RSI deeply", "en"],
    ["Teach me DOM depth step by step", "en"], ["Teach me risk step by step", "en"],
    ["Enséñame VWAP paso a paso", "es"], ["Enséñame el diario paso a paso", "es"],
    ["Explica gamma a fondo", "es"], ["Enséñame las Seis Puertas paso a paso", "es"],
  ];
  for (const [q, lang] of cases) {
    const r = answerQuestion(q, {}, lang);
    assert.equal(r.reasoning, "concept-example-check", q + " -> " + r.text.slice(0, 100));
    assert.match(r.text, lang === "es" ? /Paso 3 — Compruébate:/ : /Step 3 — Check yourself:/, q);
    assert.ok(r.spoken.length <= 280, q + " spoken " + r.spoken.length);
    assert.doesNotMatch(r.text, /\b(buy|sell) now\b|guaranteed profit/i, q);
  }
  // DOM teach keeps its honest label
  assert.equal(answerQuestion("Teach me DOM depth step by step", {}, "en").label, "UNVERIFIABLE");
});

test("generalized compare: any two known topics EN/ES, neither is permission", () => {
  const en = answerQuestion("Compare VWAP and RSI", {}, "en");
  assert.equal(en.reasoning, "compare");
  assert.match(en.text, /VWAP vs RSI — not rivals, different jobs/);
  assert.match(en.text, /Neither one is permission/);
  const es = answerQuestion("Compara DOM y VWAP", {}, "es");
  assert.equal(es.reasoning, "compare");
  assert.equal(es.label, "UNVERIFIABLE", "DOM side keeps honest label");
  assert.match(es.text, /no son rivales, son trabajos distintos/);
  for (const q of ["EMA vs RSI, difference?", "Compare journaling and psychology",
                   "What is the difference between volume and bubbles?"]) {
    const r = answerQuestion(q, {}, "en");
    assert.equal(r.reasoning, "compare", q + " -> " + r.text.slice(0, 100));
    assert.ok(r.spoken.length <= 280, q);
  }
});

test("why / how reasoning EN/ES with steps and simulated example", () => {
  const why = answerQuestion("Why does risk matter?", {}, "en");
  assert.equal(why.reasoning, "why");
  assert.match(why.text, /survive being wrong/);
  const whyEs = answerQuestion("¿Por qué importa gamma?", {}, "es");
  assert.equal(whyEs.reasoning, "why");
  assert.equal(whyEs.label, "UNVERIFIABLE");
  const how = answerQuestion("How do I use EMA?", {}, "en");
  assert.equal(how.reasoning, "how");
  assert.match(how.text, /step by step: 1\)/);
  assert.match(how.text, /Simulated example:/);
  const howEs = answerQuestion("¿Cómo uso el diario?", {}, "es");
  assert.equal(howEs.reasoning, "how");
  assert.match(howEs.text, /paso a paso: 1\)/);
  assert.match(howEs.text, /Ejemplo simulado:/);
});

test("thread follow-ups remember the topic: why that, compare it, practice, another example", () => {
  const why = answerQuestion("Why does that matter?", { lastTopic: "rsi" }, "en");
  assert.equal(why.reasoning, "why");
  assert.match(why.text, /Why RSI matters/);
  const cmp = answerQuestion("Compare it with RSI", { lastTopic: "vwap" }, "en");
  assert.equal(cmp.reasoning, "compare");
  assert.match(cmp.text, /VWAP vs RSI/);
  const prac = answerQuestion("How do I practice that?", { lastTopic: "strategy-b" }, "en");
  assert.equal(prac.reasoning, "practice");
  assert.match(prac.text, /Training Mode/);
  assert.match(prac.text, /Simulation only/);
  const first = answerQuestion("Give me an example", { lastTopic: "vwap" }, "en");
  const another = answerQuestion("Give me another example", { lastTopic: "vwap" }, "en");
  assert.match(another.text, /Another simulated case/);
  assert.notEqual(another.text, first.text);
  const otro = answerQuestion("Dame otro ejemplo", { lastTopic: "ema" }, "es");
  assert.match(otro.text, /Otro caso simulado/);
});

test("every reasoning follow-up chip actually answers (no dead chips)", () => {
  const teach = answerQuestion("Teach me VWAP step by step", {}, "en");
  for (const chip of teach.followups) {
    const r = answerQuestion(chip, { lastTopic: "vwap" }, "en");
    assert.ok(r.text.length > 60, chip + " -> " + r.text.slice(0, 80));
  }
  const teachEs = answerQuestion("Enséñame VWAP paso a paso", {}, "es");
  for (const chip of teachEs.followups) {
    const r = answerQuestion(chip, { lastTopic: "vwap" }, "es");
    assert.ok(r.text.length > 60, chip + " -> " + r.text.slice(0, 80));
  }
});

function weakProfile() {
  let pr = defaultProfile();
  pr = learnFrom(pr, { type: "preference", level: "beginner", lang: "en" });
  pr = learnFrom(pr, { type: "ask", topic: "vwap" });
  pr = learnFrom(pr, { type: "ask", topic: "vwap" });
  pr = learnFrom(pr, { type: "ask", topic: "vwap" });
  pr = learnFrom(pr, { type: "quiz", topic: "vwap", correct: false });
  pr = learnFrom(pr, { type: "module", module: 1 });
  pr = learnFrom(pr, { type: "journal", decision: "wait" });
  return pr;
}

test("personalized study plan from local memory: weak topic first EN/ES", () => {
  const pr = weakProfile();
  const en = answerQuestion("Make me a study plan", { profile: pr }, "en");
  assert.equal(en.reasoning, "personalized-study-plan");
  assert.match(en.text, /Personalized study plan \(from your local profile/);
  assert.match(en.text, /Strengthen your weak topic first: VWAP \(Module 4\)/);
  assert.match(en.text, /Module 2/, "next unseen module in order");
  assert.match(en.text, /Beginner level saved/);
  assert.match(en.text, /quiz mark here: 0\/1/);
  assert.match(en.spoken, /strengthen VWAP first/);
  assert.ok(en.spoken.length <= 280);
  const es = answerQuestion("Mi plan de estudio personalizado", { profile: pr }, "es");
  assert.match(es.text, /Plan de estudio personalizado/);
  assert.match(es.text, /Refuerza primero tu tema débil: VWAP/);
  // Plan follow-up chip teaches the weak topic in three steps
  const chip = en.followups[0];
  assert.match(chip, /Teach me VWAP step by step/);
  assert.equal(answerQuestion(chip, { profile: pr }, "en").reasoning, "concept-example-check");
});

test("starter study plan is honest when no local memory exists", () => {
  const r = answerQuestion("Make me a study plan", {}, "en");
  assert.match(r.text, /no memory of you in this browser yet/);
  assert.match(r.text, /Module 1/);
  const plan = personalizedStudyPlan(null, "es", null);
  assert.match(plan.text, /Plan de estudio M&Q/);
});

test("distinct warm male Teacher voice profile EN/ES + robust selection", () => {
  assert.ok(TEACHER_VOICE.en.pitch < 1 && TEACHER_VOICE.es.pitch < 1, "warm/deep pitch");
  assert.notEqual(TEACHER_VOICE.en.rate, TEACHER_VOICE.es.rate, "ES measured slower");
  assert.ok(TEACHER_VOICE.es.rate < TEACHER_VOICE.en.rate);
  assert.equal(voiceProfileFor("en").langTag, "en-US");
  assert.equal(voiceProfileFor("es").langTag, "es-MX");
  assert.ok(voiceProfileFor("en", 0.8).rate < voiceProfileFor("en").rate, "slower scales");
  assert.ok(voiceProfileFor("en", 5).rate <= 1.15, "rate clamped");
  const V = (name, lang, extra) => Object.assign({ name, lang, voiceURI: name }, extra || {});
  // Male preferred over female + novelty voices rejected
  assert.equal(pickVoiceFrom([V("Microsoft Zira", "en-US"), V("Zarvox", "en-US"),
    V("Google UK English Male", "en-GB")], "en").name, "Google UK English Male");
  // Natural/neural quality wins among male voices
  assert.equal(pickVoiceFrom([V("Microsoft Eric", "en-US"),
    V("Microsoft David Natural", "en-US")], "en").name, "Microsoft David Natural");
  // Spanish male, accent-insensitive, over female same-language
  assert.equal(pickVoiceFrom([V("Google español", "es-ES"), V("Paulina", "es-MX"),
    V("Microsoft Raúl", "es-MX")], "es").name, "Microsoft Raúl");
  // Substring trap: "America" is not "Eric"; audible female fallback still picked
  assert.equal(pickVoiceFrom([V("America", "en-US"), V("Microsoft Aria", "en-US")], "en").name, "America");
  assert.equal(pickVoiceFrom([V("Microsoft Zira", "en-US")], "en").name, "Microsoft Zira");
  // Wrong language never forced
  assert.equal(pickVoiceFrom([V("Microsoft David", "en-US")], "es"), null);
});

test("gateway structure ready, nothing configured, no private leakage", () => {
  const pr = learnFrom(weakProfile(), { type: "correction", text: "SECRET NOTE TEXT" });
  const gw = buildGatewayRequest("quantum basket weaving", { role: "lesson", lastTopic: "vwap", profile: pr }, "en");
  assert.equal(gw.v, 2);
  assert.equal(gw.kind, "teacher-open-question");
  assert.deepEqual(gw.structure, ["concept", "example", "check"]);
  assert.equal(gw.constraints.noSignals, true);
  assert.equal(gw.constraints.simulationOnly, true);
  assert.equal(gw.constraints.label, "AI INTERPRETATION");
  assert.ok(gw.weakTopics.includes("vwap"));
  assert.doesNotMatch(JSON.stringify(gw), /SECRET NOTE TEXT/, "corrections never leave");
  const src = fs.readFileSync(path.join(__dirname, "..", "assets", "teacher-widget.js"), "utf8");
  assert.doesNotMatch(src, /MQTeacherGatewayUrl\s*=/, "no gateway configured/added");
  assert.match(src, /scripted-reasoning-v2/, "honest scripted engine label");
  assert.match(src, /teacher-advanced-v2-dec20/);
});

test("reasoning never bypasses guardrails", () => {
  for (const q of ["Teach me how to buy now with VWAP", "Why should I buy VWAP now?",
                   "How do I sell now using EMA?"]) {
    const r = answerQuestion(q, {}, "en");
    assert.match(r.text, /never give signals/, q + " -> " + r.text.slice(0, 100));
    assert.notEqual(r.reasoning, "concept-example-check", q);
  }
});

test("new suggestion + role-action chips all answer substantively EN/ES", () => {
  for (const lang of ["en", "es"]) {
    for (const q of SUGGESTIONS[lang]) {
      const r = answerQuestion(q, {}, lang);
      assert.ok(r.text.length > 40, q + " -> " + r.text.slice(0, 80));
      assert.ok(r.spoken.length <= 420, q + " spoken");
    }
    for (const role of ["lesson", "coach", "research"])
      for (const q of ROLE_ACTIONS[lang][role]) {
        const r = answerQuestion(q, { role }, lang);
        assert.ok(r.text.length > 40, q + " -> " + r.text.slice(0, 80));
      }
  }
});

test("detectTopics finds both sides in order", () => {
  assert.deepEqual(detectTopics("compare vwap and rsi"), ["vwap", "rsi"]);
  assert.deepEqual(detectTopics("compara dom y vwap"), ["dom", "vwap"]);
});
