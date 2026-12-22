/* Teacher avatar-alive (Dec 21, founder: frozen/still avatar).
   Run: node --test tests/teacher-avatar-alive.test.js
   Gentle idle breathing/sway, speaking nod + lip-sync, listening
   lean, thinking tilt, visual talk on every say(), reduced motion. */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { aliveMotion, AVATAR_ALIVE } = require("../assets/teacher-widget.js");
const src = fs.readFileSync(
  path.join(__dirname, "..", "assets", "teacher-widget.js"), "utf8");

test("avatar-alive marker is exported and in the shipped source", () => {
  assert.equal(AVATAR_ALIVE, "avatar-alive");
  assert.match(src, /avatar-alive/);
  assert.match(src, /mq-avatar-alive/);
  assert.match(src, /avatarAlive: "avatar-alive-dec21"/);
});

test("idle: gentle breathing sway — alive, small, warm (not frozen, not cartoon)", () => {
  const a = aliveMotion("idle", 0, 0);
  const b = aliveMotion("idle", 1200, 0); /* breath peak */
  const c = aliveMotion("idle", 4800, 0);
  // He actually moves over a breath cycle.
  assert.ok(Math.abs(b.y - a.y) > 0.7, "breathing moves him vertically");
  assert.ok(Math.abs(c.x - a.x) > 0.5 || Math.abs(c.rot - a.rot) > 0.5,
    "sway moves him sideways/rotationally");
  for (let t = 0; t <= 16000; t += 250) {
    const m = aliveMotion("idle", t, 0);
    assert.ok(Math.abs(m.x) <= 1.6 && Math.abs(m.y) <= 0.9, "idle stays gentle");
    assert.ok(Math.abs(m.rot) <= 1.4, "idle tilt stays gentle");
    assert.ok(m.scale >= 1.04 && m.scale <= 1.06, "breathing scale is subtle");
  }
});

test("speaking: head nods with mouth openness, every talk", () => {
  const closed = aliveMotion("speaking", 1000, 0);
  const open = aliveMotion("speaking", 1000, 1);
  assert.ok(open.y > closed.y + 0.9, "open mouth nods the head down");
  assert.ok(open.rot > closed.rot + 0.4, "open mouth tilts with emphasis");
  const later = aliveMotion("speaking", 1600, 0.6);
  assert.notDeepEqual(
    [later.x, later.y, later.rot].map((v) => v.toFixed(3)),
    [open.x, open.y, open.rot].map((v) => v.toFixed(3)),
    "speaking motion keeps changing while he talks");
  for (let t = 0; t <= 8000; t += 200) {
    const m = aliveMotion("speaking", t, 0.8);
    assert.ok(Math.abs(m.x) <= 1.8 && Math.abs(m.rot) <= 2.6,
      "speaking stays professional, never wild");
  }
});

test("listening leans in, thinking tilts — distinct from idle and each other", () => {
  const idle = aliveMotion("idle", 500, 0);
  const listen = aliveMotion("listening", 500, 0);
  const think = aliveMotion("thinking", 500, 0);
  assert.ok(listen.rot < -1.2, "listening leans toward the student");
  assert.ok(listen.scale > idle.scale, "listening leans closer");
  assert.ok(listen.y < idle.y, "listening leans in/up attentively");
  assert.ok(think.rot > 1.6, "thinking tilts the other way");
  assert.ok(think.y > listen.y, "thinking settles back vs listening");
});

test("visual talk runs on every talk: muted, blocked, and voice-error paths", () => {
  assert.match(src, /function visualTalk\(text, done\)/);
  assert.match(src, /setFace\("speaking"\); visualStarting = true; lipStart\(text, 1\);/);
  assert.match(src, /real voice\/audio start supersedes any visual-talk timer/);
  assert.match(src, /return visualTalk\(text, opts\.onEnd\);/, "muted still conversates visually");
  assert.match(src, /visualTalk\(text, userOnEnd\);/, "blocked TTS still conversates visually");
  assert.match(src, /Finish the visual talk first/, "voice error finishes visual talk before listen handover");
  assert.match(src, /if \(visualTalkTimer\) \{ clearTimeout\(visualTalkTimer\)/,
    "stop/sleep cancels visual talk cleanly");
  // Real voice path unchanged: utterance start drives lip-sync.
  assert.match(src, /lipStart\(chunk, rate\);/);
  assert.match(src, /lipBoundary\(ev\.charIndex\)/);
});

test("alive loop drives every attached photo; sidepic/rail photos attached too", () => {
  assert.match(src, /function aliveTick\(\)/);
  assert.match(src, /f\.wrap\.style\.transform = tr;/);
  assert.match(src, /aliveMotion\(lip\.state, performance\.now\(\), lip\.open\)/);
  assert.match(src, /document\.querySelector\("\.sidepic img"\)/);
  assert.match(src, /document\.querySelector\("\.teacher-rail img"\)/);
  assert.match(src, /railImg, sideImg\]\.forEach/, "press-to-wake covers the new photos");
  assert.match(src, /classList\.toggle\("mq-idle", s === "idle"\)/);
});

test("prefers-reduced-motion stills him; professional layout untouched", () => {
  assert.match(src, /matchMedia\("\(prefers-reduced-motion: reduce\)"\)/);
  assert.match(src,
    /@media \(prefers-reduced-motion:reduce\)\{\.mq-lipwrap\.mq-avatar-alive\{animation:none!important;transform:none!important\}\}/);
  assert.match(src, /#mq-teacher \.tile\{width:144px;height:144px/,
    "floating tile size unchanged");
  assert.match(src, /Premium 2027/, "professional glass/gold layout kept");
});

test("EN/ES alive note, honest scripted label kept", () => {
  assert.match(src, /Alive: gentle breathing and sway; he nods and lip-syncs as he talks/);
  assert.match(src, /Vivo: respiración y balanceo suaves; asiente y mueve los labios al hablar/);
  assert.match(src, /Scripted fallback — not live AI/);
  assert.match(src, /Modo guiado — no es IA en vivo/);
});
