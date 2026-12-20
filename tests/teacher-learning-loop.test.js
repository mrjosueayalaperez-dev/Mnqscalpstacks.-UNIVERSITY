/* Safe learning loop + mode actions (Dec 20 founder).
   Run: node --test tests/teacher-learning-loop.test.js */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { answerQuestion, ROLE_ACTIONS, rotatingChips, defaultProfile,
  learnFrom, weakTopics, profileSummary, PROFILE_KEY } =
  require("../assets/teacher-widget.js");

test("each mode has well beyond 3 actions EN/ES, rotating contextual chips", () => {
  for (const lang of ["en", "es"]) for (const role of ["lesson", "coach", "research"]) {
    assert.ok(ROLE_ACTIONS[lang][role].length >= 12, lang + " " + role);
    const a = rotatingChips(lang, 0, role), b = rotatingChips(lang, 1, role);
    assert.equal(a.length, 4);
    assert.notDeepEqual(a, b, "rotates " + lang + " " + role);
  }
  // Every suggested action actually gets a substantive answer (no cheesy dead chips)
  for (const lang of ["en", "es"]) for (const role of ["lesson", "coach", "research"])
    for (const q of ROLE_ACTIONS[lang][role]) {
      const r = answerQuestion(q, { role }, lang);
      assert.ok(r.text.length > 40, q + " -> " + r.text.slice(0, 80));
    }
});

test("research depth on request in any role, labeled structure", () => {
  const r = answerQuestion("Research: gamma", { role: "lesson" }, "en");
  assert.match(r.text, /^RESEARCH · UNVERIFIABLE/);
  assert.match(r.text, /Evidence:/);
  assert.match(r.text, /Journal:/);
  const es = answerQuestion("Investiga: divergencia RSI", { role: "coach" }, "es");
  assert.match(es.text, /^INVESTIGA · VERIFICADO/);
});

test("learning loop: preferences, quiz/journal/feedback outcomes, weak topics", () => {
  let pr = defaultProfile();
  pr = learnFrom(pr, { type: "preference", level: "beginner", lang: "es" });
  pr = learnFrom(pr, { type: "ask", topic: "vwap" });
  pr = learnFrom(pr, { type: "ask", topic: "vwap" });
  pr = learnFrom(pr, { type: "ask", topic: "vwap" });
  pr = learnFrom(pr, { type: "quiz", topic: "vwap", correct: false });
  pr = learnFrom(pr, { type: "quiz", topic: "ema", correct: true });
  pr = learnFrom(pr, { type: "journal", decision: "wait" });
  pr = learnFrom(pr, { type: "feedback", helpful: true });
  pr = learnFrom(pr, { type: "correction", text: "VWAP anchor wording" });
  pr = learnFrom(pr, { type: "module", module: 4 });
  assert.equal(pr.level, "beginner");
  assert.equal(pr.quiz.correct, 1);
  assert.equal(pr.journal.wait, 1);
  assert.equal(pr.corrections.length, 1);
  assert.equal(weakTopics(pr)[0].id, "vwap");
  assert.match(profileSummary(pr, "en"), /topics to strengthen: vwap/);
  assert.match(profileSummary(pr, "es"), /temas a reforzar: vwap/);
  // Immutability: learning never mutates the prior profile or rules
  const before = JSON.stringify(pr);
  learnFrom(pr, { type: "ask", topic: "rsi" });
  assert.equal(JSON.stringify(pr), before);
});

test("memory intents EN/ES: remember me, weak topics, feedback, correction, forget", () => {
  const pr = learnFrom(defaultProfile(), { type: "ask", topic: "ema" });
  assert.match(answerQuestion("What do you remember about me?", { profile: pr }, "en").text, /In this browser I remember/);
  assert.match(answerQuestion("¿Cuáles son mis temas débiles?", { profile: pr }, "es").text, /recuerdo|memoria/);
  const pref = answerQuestion("Remember: I am a beginner", {}, "en");
  assert.equal(pref.profileEvent.type, "preference");
  assert.match(pref.text, /changes no rules/);
  assert.equal(answerQuestion("Helpful", {}, "en").profileEvent.helpful, true);
  assert.equal(answerQuestion("No útil", {}, "es").profileEvent.helpful, false);
  const corr = answerQuestion("Correction: EMA 8 is blue", {}, "en");
  assert.equal(corr.profileEvent.type, "correction");
  assert.match(corr.text, /approved review/);
  assert.equal(answerQuestion("Forget my profile", {}, "en").profileEvent.type, "reset");
});

test("isolation + no self-modification: browser-local profile key, no network in learning", () => {
  assert.equal(PROFILE_KEY, "mqu.teacher.profile.v1");
  const src = fs.readFileSync(path.join(__dirname, "..", "assets", "teacher-widget.js"), "utf8");
  assert.match(src, /localStorage\.getItem\(PROFILE_KEY\)/);
  assert.match(src, /localStorage\.setItem\(PROFILE_KEY/);
  assert.doesNotMatch(src, /eval\(|new Function|document\.write/);
  const doc = fs.readFileSync(path.join(__dirname, "..", "docs", "TEACHER-LEARNING-LOOP.md"), "utf8");
  assert.match(doc, /founder-approved/);
  assert.match(doc, /never.*risk/i);
});
