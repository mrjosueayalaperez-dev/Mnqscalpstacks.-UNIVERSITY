/* M&Q University — Persistent Floating Teacher (Phase 2 preview)
   Honest status: SCRIPTED FALLBACK. No live AI is connected in this build.
   Answers about the simulator are generated ONLY from structured context
   supplied via window.MQTeacher.setContext({...}); when context is missing
   the teacher says so instead of inventing chart observations.
   Free education · simulation only · no broker · no profit promises. */
(function () {
  "use strict";
  var STORE = "mqu.teacher.session.v1";
  var state = { lang: "en", lesson: null, phase: null, context: null, history: [], muted: false, minimized: false };
  try { var saved = JSON.parse(sessionStorage.getItem(STORE) || "null"); if (saved) state = Object.assign(state, saved); } catch (e) {}
  function persist() { try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} }

  var T = {
    en: { title: "M&Q Teacher", mode: "SCRIPTED FALLBACK — live AI not connected", ask: "Ask… e.g. Why are we waiting here?",
      send: "Ask", mic: "Mic", stop: "Stop", sim: "Take me to the simulator", noCtx: "I don't have simulator context for this exercise yet, so I won't invent what the chart shows. Open the simulator exercise, or describe what you see.",
      listening: "Listening…", speaking: "Speaking", idle: "Ready", unsupportedMic: "Mic isn't supported in this browser — type your question instead.",
      greeting: "Hello, I am your M&Q University teacher. Education before execution. Knowledge is the legacy." },
    es: { title: "Maestro M&Q", mode: "MODO GUIADO — IA en vivo no conectada", ask: "Pregunta… ej. ¿Por qué estamos esperando?",
      send: "Preguntar", mic: "Micrófono", stop: "Detener", sim: "Llévame al simulador", noCtx: "Todavía no tengo el contexto de este ejercicio del simulador, así que no inventaré lo que muestra el gráfico. Abre el ejercicio o descríbeme lo que ves.",
      listening: "Escuchando…", speaking: "Hablando", idle: "Listo", unsupportedMic: "El micrófono no funciona en este navegador — escribe tu pregunta.",
      greeting: "Hola, soy tu maestro de M&Q University. Educación antes que ejecución. El conocimiento es el legado." }
  };
  function t() { return T[state.lang] || T.en; }

  /* ---- Context-grounded answers (pure; unit-testable) ---- */
  function answerQuestion(q, ctx, lang) {
    q = String(q || "").toLowerCase(); lang = lang === "es" ? "es" : "en";
    var es = lang === "es";
    if (/simulator|simulador/.test(q)) return { action: "goto-simulator",
      text: es ? "Vamos al simulador. Sigo contigo en el cuadro pequeño y te guío por voz; tú presionas la decisión." :
                 "Let's go to the simulator. I stay with you in the small tile and guide by voice; you press the decision." };
    if (/why.*(wait|waiting)|por qué.*esper|waiting here|esperando/.test(q)) {
      if (!ctx || !ctx.scenario) return { text: T[lang].noCtx };
      if (ctx.scenario === "wait") return { text: es ?
        "Estamos esperando porque " + (ctx.reasonEs || "el precio no ha confirmado el límite del rango") +
        ". Rango simulado: " + ctx.rangeLow + " a " + ctx.rangeHigh + ", último cierre " + ctx.lastClose +
        ". Sin confirmación y sin acuerdo de temporalidades, ESPERAR es la decisión disciplinada. No perseguimos velas encendidas." :
        "We are waiting because " + (ctx.reason || "price has not confirmed the range boundary") +
        ". Simulated range: " + ctx.rangeLow + " to " + ctx.rangeHigh + ", last close " + ctx.lastClose +
        ". Without confirmation and timeframe agreement, WAIT is the disciplined decision. We do not chase burning candles." };
      if (ctx.scenario === "confirm") return { text: es ?
        "Aquí no esperamos por esperar: " + (ctx.reasonEs || "hay confirmación en el límite") +
        ". Aun así, esto es un ejercicio simulado, no una señal en vivo. Tú decides: Confirmar, Esperar o Rechazar." :
        "Here we are not waiting without reason: " + (ctx.reason || "confirmation is present at the boundary") +
        ". Still, this is a simulated exercise, not a live signal. Your call: Confirm, Wait, or Reject." };
      if (ctx.scenario === "reject") return { text: es ?
        "Este escenario se rechaza porque " + (ctx.reasonEs || "el movimiento está sobreextendido") +
        ". Perseguirlo rompe la disciplina. RECHAZAR y registrar el porqué también es progreso." :
        "This scenario is a reject because " + (ctx.reason || "the move is over-extended") +
        ". Chasing it breaks discipline. REJECT and journal why — that is progress too." };
    }
    if (/risk|riesgo|369|600|stop/.test(q)) return { text: es ?
      "Regla educativa en papel: 1 MNQ, riesgo planificado máximo $369, límite diario en papel $600, stop predefinido y nunca ampliar el stop. MNQ mueve $2 por punto por contrato. No es consejo para una cuenta real." :
      "Educational paper rule: 1 MNQ, $369 maximum planned risk, $600 daily paper limit, preset stop, never widen the stop. MNQ moves $2 per point per contract. Not advice for a real account." };
    if (/vwap|ema|rsi/.test(q)) return { text: es ?
      "EMA es un promedio ponderado exponencialmente, no un promedio simple. VWAP depende de su ancla y sesión (en M&Q enseñamos la sesión 9:30 AM–4:00 PM ET; verifica el ajuste de tu plataforma). EMA, VWAP y RSI son contexto de apoyo, nunca permiso por sí solos." :
      "EMA is exponentially weighted, not a simple average. VWAP depends on its anchor and session (M&Q teaches the 9:30 AM–4:00 PM ET session; check your platform setting). EMA, VWAP and RSI are supporting context, never permission by themselves." };
    if (/profit|ganancia|guarantee|garant|live|broker|real money|dinero real/.test(q)) return { text: es ?
      "Sin promesas de ganancias y sin bróker aquí. M&Q University es educación gratuita y simulación. Los futuros implican riesgo sustancial de pérdida." :
      "No profit promises and no broker here. M&Q University is free education and simulation only. Futures involve substantial risk of loss." };
    if (/free|gratis|cost|costo|price|precio/.test(q)) return { text: es ?
      "La educación en M&Q University es gratuita. Sin suscripción. El conocimiento es el legado." :
      "M&Q University education is free. No subscription. Knowledge is the legacy." };
    if (/repeat|again|repite|otra vez/.test(q)) {
      var last = state.history.filter(function (h) { return h.role === "teacher"; }).pop();
      return { text: last ? last.text : t().greeting };
    }
    if (/simpler|simple|explain|explica|example|ejemplo/.test(q)) return { text: es ?
      "En simple: marca el rango de 15 minutos, espera en el límite, exige confirmación y acuerdo de temporalidades, y planifica el riesgo antes de entrar. Si falta una pieza, ESPERA." :
      "Simply: mark the 15-minute range, wait at the boundary, require confirmation and timeframe agreement, and plan risk before entry. If one piece is missing, WAIT." };
    return { text: es ?
      "Buena pregunta. Empieza con límite, confirmación, acuerdo de temporalidades y riesgo. Si falta uno, ESPERA y registra el porqué. (Modo guiado: todavía no soy IA conversacional en vivo.)" :
      "Good question. Start with boundary, confirmation, timeframe agreement, then risk. If one is missing, WAIT and journal why. (Scripted mode: I am not live conversational AI yet.)" };
  }

  /* ---- Voice out (browser TTS; honest fallback) ---- */
  function pickVoice() {
    if (!("speechSynthesis" in window)) return null;
    var male = ["david","christopher","eric","jorge","raul","raúl","pablo","daniel","male","masculino"];
    var female = ["zira","aria","jenny","paulina","lucia","sabina","female","femenina","google español","google us english"];
    var best = null, bs = -1e9;
    speechSynthesis.getVoices().forEach(function (v) {
      if (!v.lang.toLowerCase().startsWith(state.lang)) return;
      var s = 0, n = (v.name + " " + v.voiceURI).toLowerCase();
      male.forEach(function (h) { if (n.indexOf(h) >= 0) s += 90; });
      female.forEach(function (h) { if (n.indexOf(h) >= 0) s -= 110; });
      if (s > bs) { bs = s; best = v; }
    });
    return best;
  }
  var statusEl = null;
  function setStatus(s) { if (statusEl) statusEl.textContent = s; }
  function speak(text) {
    if (state.muted || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    var v = pickVoice();
    String(text).split(/(?<=[.!?])\s+/).forEach(function (part) {
      if (!part.trim()) return;
      var u = new SpeechSynthesisUtterance(part);
      u.lang = state.lang === "es" ? "es-MX" : "en-US";
      if (v) u.voice = v;
      u.pitch = 0.78; u.rate = state.lang === "es" ? 0.86 : 0.88;
      u.onstart = function () { setStatus(t().speaking); };
      u.onend = function () { setStatus(t().idle); };
      speechSynthesis.speak(u);
    });
  }
  function stopSpeaking() { if ("speechSynthesis" in window) speechSynthesis.cancel(); setStatus(t().idle); }

  /* ---- Floating tile UI (~1.5in, draggable, expand/minimize/hide) ---- */
  function build() {
    if (document.getElementById("mq-teacher")) return;
    var base = (document.currentScript && document.currentScript.src || "").replace(/assets\/teacher-widget\.js.*$/, "");
    var css = document.createElement("style");
    css.textContent =
      "#mq-teacher{position:fixed;right:14px;bottom:14px;z-index:9999;font-family:Georgia,serif;color:#f2efe6}" +
      "#mq-teacher .tile{width:144px;height:144px;border-radius:50%;overflow:hidden;border:3px solid #d4af37;box-shadow:0 8px 28px #000a;cursor:grab;background:#121216;position:relative}" +
      "#mq-teacher .tile img{width:100%;height:100%;object-fit:cover;object-position:top center;display:block}" +
      "#mq-teacher .badge{position:absolute;left:50%;transform:translateX(-50%);bottom:6px;background:#000c;color:#f0d27a;font-size:10px;padding:2px 8px;border-radius:99px;white-space:nowrap}" +
      "#mq-teacher .panel{display:none;width:min(340px,92vw);background:#121216;border:1px solid #d4af37;border-radius:14px;padding:12px;margin-bottom:10px;box-shadow:0 12px 36px #000c}" +
      "#mq-teacher.open .panel{display:block}" +
      "#mq-teacher.min .tile{width:64px;height:64px}" +
      "#mq-teacher button{background:#d4af37;color:#111;border:0;border-radius:8px;padding:8px 11px;font-weight:700;cursor:pointer;margin:3px}" +
      "#mq-teacher button.ghost{background:transparent;color:#f0d27a;border:1px solid #d4af37}" +
      "#mq-teacher button:focus-visible,#mq-teacher input:focus-visible{outline:3px solid #fff;outline-offset:2px}" +
      "#mq-teacher input{width:100%;box-sizing:border-box;background:#0a0a0c;color:#fff;border:1px solid #444;border-radius:8px;padding:10px;margin:6px 0}" +
      "#mq-teacher .mode{font-size:11px;letter-spacing:.06em;color:#f0d27a}" +
      "#mq-teacher .log{max-height:180px;overflow:auto;font-size:.92rem;margin:8px 0}" +
      "@keyframes mqTeacherSway{0%,100%{transform:translate(-3px,0) rotate(-1.1deg) scale(1.05)}50%{transform:translate(3px,-2px) rotate(1.1deg) scale(1.05)}}" +
      "#mq-teacher .tile img{transform-origin:50% 85%;animation:mqTeacherSway 7s ease-in-out infinite;will-change:transform}" +
      "@media (prefers-reduced-motion:reduce){#mq-teacher .tile img{animation:none!important;transform:none}}" +
      "#mq-teacher .log p{margin:.4em 0}@media(max-width:480px){#mq-teacher .tile{width:112px;height:112px}}";
    document.head.appendChild(css);
    var root = document.createElement("div");
    root.id = "mq-teacher";
    root.innerHTML =
      '<div class="panel" role="dialog" aria-label="M&Q Teacher">' +
      '<div class="mode" id="mq-mode"></div><div class="log" id="mq-log" aria-live="polite"></div>' +
      '<label class="mode" id="mq-status"></label>' +
      '<input id="mq-q" type="text" autocomplete="off">' +
      '<div><button id="mq-ask"></button><button class="ghost" id="mq-mic"></button>' +
      '<button class="ghost" id="mq-stop"></button><button class="ghost" id="mq-lang">ES</button></div>' +
      '<div><button id="mq-sim" style="width:100%"></button></div>' +
      '<div><button class="ghost" id="mq-mute">Mute</button><button class="ghost" id="mq-min">Minimize</button>' +
      '<button class="ghost" id="mq-hide">Hide</button></div></div>' +
      '<div class="tile" id="mq-tile" role="button" tabindex="0" aria-label="Open M&Q Teacher">' +
      '<img alt="M&Q University teacher" src="' + base + 'gv2-en.jpg"><span class="badge">M&Q Teacher</span></div>';
    document.body.appendChild(root);
    statusEl = root.querySelector("#mq-status");
    var log = root.querySelector("#mq-log"), input = root.querySelector("#mq-q");
    function render() {
      root.querySelector("#mq-mode").textContent = t().mode;
      root.querySelector("#mq-ask").textContent = t().send;
      root.querySelector("#mq-mic").textContent = "🎙 " + t().mic;
      root.querySelector("#mq-stop").textContent = t().stop;
      root.querySelector("#mq-sim").textContent = "▶ " + t().sim;
      root.querySelector("#mq-lang").textContent = state.lang === "en" ? "ES" : "EN";
      input.placeholder = t().ask; setStatus(t().idle);
      log.innerHTML = state.history.slice(-8).map(function (h) {
        return "<p><b>" + (h.role === "teacher" ? t().title : "You") + ":</b> " +
          h.text.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</p>";
      }).join("");
      log.scrollTop = log.scrollHeight;
    }
    function say(text) {
      state.history.push({ role: "teacher", text: text }); state.history = state.history.slice(-30);
      persist(); render(); speak(text);
    }
    function ask(q) {
      q = String(q || "").trim(); if (!q) return;
      state.history.push({ role: "student", text: q }); persist(); render();
      var r = answerQuestion(q, state.context, state.lang);
      say(r.text);
      if (r.action === "goto-simulator") gotoSimulator();
    }
    function gotoSimulator() {
      var el = document.getElementById("simulator") || document.querySelector("[data-simulator]");
      persist();
      if (el) { el.scrollIntoView({ behavior: "smooth" }); if (el.focus) el.focus(); }
      else location.href = base + "learning-center.html#simulator";
    }
    var tile = root.querySelector("#mq-tile");
    tile.addEventListener("click", function () {
      root.classList.toggle("open");
      if (root.classList.contains("open") && !state.history.length) say(t().greeting);
    });
    tile.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tile.click(); } });
    /* drag (pointer events; does not block tap-to-open under 6px movement) */
    var drag = null;
    tile.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, y: e.clientY, r: innerWidth - root.getBoundingClientRect().right, b: innerHeight - root.getBoundingClientRect().bottom, moved: false }; });
    addEventListener("pointermove", function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true;
      if (drag.moved) { root.style.right = Math.max(4, drag.r - dx) + "px"; root.style.bottom = Math.max(4, drag.b - dy) + "px"; }
    });
    addEventListener("pointerup", function () { if (drag && drag.moved) setTimeout(function () { drag = null; }, 50); else drag = null; });
    tile.addEventListener("click", function (e) { if (drag && drag.moved) e.stopImmediatePropagation(); }, true);
    root.querySelector("#mq-ask").onclick = function () { ask(input.value); input.value = ""; };
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") root.querySelector("#mq-ask").click(); });
    root.querySelector("#mq-stop").onclick = stopSpeaking;
    root.querySelector("#mq-sim").onclick = function () { ask(state.lang === "es" ? "Maestro, llévame al simulador" : "Teacher, take me to the simulator"); };
    root.querySelector("#mq-lang").onclick = function () { state.lang = state.lang === "en" ? "es" : "en"; persist(); render(); };
    root.querySelector("#mq-mute").onclick = function () { state.muted = !state.muted; if (state.muted) stopSpeaking(); this.textContent = state.muted ? "Unmute" : "Mute"; persist(); };
    root.querySelector("#mq-min").onclick = function () { root.classList.toggle("min"); };
    root.querySelector("#mq-hide").onclick = function () { root.classList.remove("open"); };
    root.querySelector("#mq-mic").onclick = function () {
      var R = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!R) { say(t().unsupportedMic); return; }
      var r = new R(); r.lang = state.lang === "es" ? "es-MX" : "en-US";
      setStatus(t().listening);
      r.onresult = function (e) { ask(e.results[0][0].transcript); };
      r.onerror = function () { setStatus(t().idle); say(t().unsupportedMic); };
      r.start();
    };
    if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = function () {};
    render();
    window.MQTeacher = {
      setContext: function (ctx) { state.context = ctx; persist(); },
      getContext: function () { return state.context; },
      setLesson: function (lesson, phase) { state.lesson = lesson; state.phase = phase; persist(); },
      ask: ask, say: say, stop: stopSpeaking,
      mode: "scripted-fallback"
    };
  }
  if (typeof module !== "undefined" && module.exports) { module.exports = { answerQuestion: answerQuestion }; return; }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
