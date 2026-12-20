/* M&Q University — Teacher Intelligence (floating teacher, Dec 19 2026)
   Honest status: SCRIPTED FALLBACK. No live AI is connected in this build,
   and no API key ever belongs in this browser file. When live intelligence
   is approved later it must run server-side (M&Q AI Connect carries the
   agent workload; this avatar is the student interface only) — if Connect
   is unavailable the teacher must say so, never fabricate agent results.
   Conversational Q&A (voice + text, EN/ES) grounded ONLY in: the published
   curriculum below, the page/lesson the student is on, and structured
   simulator context supplied via window.MQTeacher.setContext({...}).
   When context is missing the teacher says so instead of inventing chart
   observations, prices, signals, or results.
   Three Teacher intelligences in one distinct character (NOT THE
   ENFORCER): 1 LESSON teaches the curriculum deep, 2 COACH guides the
   simulator/Training Mode step by step (the student presses every
   decision), 3 RESEARCH answers concepts as evidence -> interpretation
   -> risk -> journal with VERIFIED / ESTIMATED / DELAYED / PROPOSED /
   UNVERIFIABLE / AI INTERPRETATION labels (EN/ES).
   The Teacher NEVER gives execution or buy/sell instructions; execution
   belongs to THE ENFORCER. Teacher Intelligence lives here in the
   University (education). THE ENFORCER lives separately in the Command Center
   dashboard slot (paper, operator viewing) — students practice in
   simulation here; the teacher never trades and never gives signals.
   Permissions: education-only. The teacher has no access to any student
   journal, operator controls, or trading/account systems, and cannot
   place trades. Source: answers are drawn from the published M&Q
   University Phase I curriculum (module cited in the answer).
   Availability: if live intelligence/context is unknown or unavailable,
   the teacher labels it unavailable and never fabricates an answer.
   Conversation tuning (Dec 20, founder feedback "off track / too much"):
   exact intent first, direct answer first, concise spoken summary
   (answer.spoken), full lesson/detail only when the student asks for
   it (deeply / more detail / example / research), no curriculum or
   record dumps unless asked, stay on the asked topic, and end with a
   short follow-up offer. LESSON / COACH / RESEARCH, labels, lip-sync,
   hands-free and student isolation are unchanged.
   Avatar press (Dec 20, founder): no talk/hands-free/mic bar —
   pressing the Teacher avatar wakes him (greet + lip-sync +
   hands-free listening); pressing again sleeps/stops him.
   Any-question expansion (Dec 20, founder: "only 3 choices, cannot
   answer other questions — give more intelligence"): the three roles
   are an optional lens, never a menu. Broad EN/ES intents — every
   module, Strategy A/B, Six Gates, $369/$600 risk, EMA8/21, VWAP,
   RSI, bubbles, DOM, gamma, journal, simulator how-to, session
   times, MNQ tick/margin math, psychology, study plans, quizzes,
   beginner explanations, comparisons, glossary, follow-ups — plus a
   rich open-question fallback that teaches the closest verified
   concept and asks a clarifying question instead of dead-ending.
   Suggestion chips rotate and are secondary: ask anything, in your
   own words, by voice or text. Each mode (LESSON / COACH / RESEARCH)
   carries 12+ contextual actions, rotating — never only 3 choices.
   Safe learning loop (Dec 20): per-student browser-local profile
   (language, level, progress, weak topics, quiz/journal outcomes,
   feedback, corrections) scoped to this browser profile only; it
   personalizes recommendations and NEVER self-modifies knowledge,
   curriculum, or risk rules — knowledge updates ship only as
   founder-approved code changes (docs/TEACHER-LEARNING-LOOP.md). A configured read-only gateway (none
   is configured on any University page today) is consulted only for
   truly open questions; known answers stay instant and scripted.
   Free education · simulation only · no broker · no profit promises. */
(function () {
  "use strict";
  var STORE = "mqu.teacher.session.v2";
  var state = { lang: "en", lesson: null, phase: null, context: null, page: null, history: [], muted: false, minimized: false, role: "lesson", handsFree: false, awake: false, rate: 1, lastTopic: null, followups: null };
  try { var saved = JSON.parse(sessionStorage.getItem(STORE) || "null"); if (saved) state = Object.assign(state, saved); } catch (e) {}
  function persist() { try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} }
  function norm(s) {
    s = String(s || "").toLowerCase();
    try { s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) {}
    return s;
  }

  /* ---- Published curriculum (Phase I, 8 modules — mirrors phase-1/) ---- */
  var MODULES = [
    { n: 1, file: "module-1-futures-fundamentals.html",
      en: "Futures Fundamentals: ES & MNQ", es: "Fundamentos de Futuros: ES y MNQ",
      topicEn: "what a futures contract is, the ES/MNQ families, point and tick value, and why leverage demands respect",
      topicEs: "qué es un contrato de futuros, las familias ES/MNQ, el valor del punto y del tick, y por qué el apalancamiento exige respeto" },
    { n: 2, file: "module-2-candlesticks.html",
      en: "Candlestick Structure & Price Action", es: "Estructura de Velas y Acción del Precio",
      topicEn: "reading candle bodies and wicks in context — momentum, rejection, indecision — never shape alone",
      topicEs: "leer cuerpos y mechas en contexto — impulso, rechazo, indecisión — nunca la forma sola" },
    { n: 3, file: "module-3-ema.html",
      en: "EMA 9, EMA 21 & EMA 200", es: "EMA 9, EMA 21 y EMA 200",
      topicEn: "exponentially weighted averages as trend context, not as permission to enter",
      topicEs: "promedios ponderados exponencialmente como contexto de tendencia, no como permiso para entrar" },
    { n: 4, file: "module-4-vwap-rsi.html",
      en: "VWAP & RSI 14", es: "VWAP y RSI 14",
      topicEn: "VWAP anchored to the 9:30 AM–4:00 PM ET session and RSI 14 as supporting context only",
      topicEs: "VWAP anclado a la sesión 9:30 AM–4:00 PM ET y RSI 14 solo como contexto de apoyo" },
    { n: 5, file: "module-5-market-structure.html",
      en: "Market Structure, Support & Resistance", es: "Estructura del Mercado, Soporte y Resistencia",
      topicEn: "swing highs/lows, zones, and the 15-minute range boundaries Strategy B waits at",
      topicEs: "máximos/mínimos swing, zonas, y los límites del rango de 15 minutos donde espera la Estrategia B" },
    { n: 6, file: "module-6-risk-management.html",
      en: "Risk Management & Position Sizing", es: "Gestión de Riesgo y Tamaño de Posición",
      topicEn: "planned risk before entry: 1 MNQ, $369 maximum planned risk, $600 daily paper limit, stop never widened",
      topicEs: "riesgo planificado antes de entrar: 1 MNQ, $369 de riesgo máximo planificado, $600 de límite diario en papel, nunca ampliar el stop" },
    { n: 7, file: "module-7-psychology.html",
      en: "Trading Psychology & Discipline", es: "Psicología y Disciplina",
      topicEn: "patience, journaling every decision, and measuring process instead of chasing outcomes",
      topicEs: "paciencia, registrar cada decisión, y medir el proceso en vez de perseguir resultados" },
    { n: 8, file: "module-8-simulation.html",
      en: "Simulation Practice & Quizzes", es: "Práctica en Simulación y Evaluaciones",
      topicEn: "structured simulation practice, the journal template, and knowledge checks — practice before performance",
      topicEs: "práctica estructurada en simulación, la plantilla del diario, y evaluaciones — práctica antes que rendimiento" }
  ];
  function moduleHref(m, lang) { return "phase-1/" + (lang === "es" ? "es/" : "") + m.file; }

  /* ---- Page / lesson context detection (pure; unit-testable) ---- */
  function detectPageContext(pathname) {
    var p = String(pathname || "").toLowerCase();
    var esPage = p.indexOf("/phase-1/es/") >= 0 || /[?&]lang=es/.test(p);
    var mm = p.match(/module-([1-8])-/);
    if (mm) {
      var m = MODULES[Number(mm[1]) - 1];
      return { page: "module", module: m.n, langHint: esPage ? "es" : "en",
        labelEn: "Phase I · Module " + m.n + " — " + m.en,
        labelEs: "Fase I · Módulo " + m.n + " — " + m.es };
    }
    if (p.indexOf("phase-1") >= 0) return { page: "phase-1", module: null, langHint: esPage ? "es" : "en",
      labelEn: "Phase I — Market Foundations (8 modules)", labelEs: "Fase I — Fundamentos del Mercado (8 módulos)" };
    if (p.indexOf("training-mode") >= 0) return { page: "training-mode", module: null, langHint: null,
      labelEn: "Training Mode — simulated Command Center classroom", labelEs: "Modo de Entrenamiento — aula simulada del Command Center" };
    if (p.indexOf("teacher-studio") >= 0) return { page: "teacher-studio", module: null, langHint: null,
      labelEn: "3D Teacher Studio — spoken lessons", labelEs: "Estudio del Maestro 3D — lecciones habladas" };
    if (p.indexOf("learning-center") >= 0) return { page: "learning-center", module: null, langHint: null,
      labelEn: "Learning Center — lessons, simulator, Risk Lab", labelEs: "Centro de Aprendizaje — lecciones, simulador, Laboratorio de Riesgo" };
    if (p.indexOf("platform") >= 0) return { page: "platform", module: null, langHint: esPage ? "es" : null,
      labelEn: "MNQ Professor platform — lessons + simulator", labelEs: "Plataforma MNQ Professor — lecciones + simulador" };
    return { page: "university", module: null, langHint: esPage ? "es" : null,
      labelEn: "M&Q University — free futures education", labelEs: "M&Q University — educación gratuita de futuros" };
  }

  var T = {
    en: { title: "M&Q Teacher", mode: "TEACHER INTELLIGENCE · SCRIPTED FALLBACK — live AI not connected",
      ask: "Ask me anything… e.g. Why does VWAP matter?", send: "Ask", stop: "Stop",
      sim: "Take me to the simulator", trader: "THE ENFORCER — dashboard slot (paper, operator viewing)",
      context: "Context", listening: "Listening…", speaking: "Speaking", idle: "Ready",
      unsupportedMic: "Mic isn't supported in this browser — type your question instead.",
      micDenied: "Mic permission was not granted — type your question instead.",
      noCtx: "I don't have simulator context for this exercise yet, so I won't invent what the chart shows. Open the simulator exercise, or describe what you see.",
      roles: { lesson: "1 · LESSON", coach: "2 · COACH", research: "3 · RESEARCH" },
      roleDesc: { lesson: "Teach me the curriculum, deep.", coach: "Guide my simulator practice step by step — I press the decision.", research: "Evidence, interpretation, risk, journal — labeled." },
      thinking: "Thinking…", repeat: "Repeat", slower: "Slower", you: "You",
      pressWake: "Press the M&Q Teacher to wake him — he greets you and listens hands-free",
      pressSleep: "Press the M&Q Teacher again to sleep and stop listening",
      mute: "Mute", unmute: "Unmute", minimize: "Minimize", hide: "Hide", face: "M&Q Teacher — not THE ENFORCER",
      wake: "Hello, I am your M&Q teacher. Ask me anything — a lesson, an indicator, risk, or what to study next. By voice or text.",
      voiceTap: "Tap the teacher once to enable voice — browsers block autoplay sound.",
      voiceNone: "No voice started on this device — read my answer above, check volume, or press my picture again to retry.",
      mutedNote: "Muted — tap Unmute or tap my picture to wake me with voice.",
      lipNote: "Lip-sync: word-timed estimate, boundary-synced when your device reports it. Scripted fallback — not live AI.",
      chipsLabel: "Ideas only — or ask anything in your own words:",
      anyQ: "Ask me anything — any lesson, indicator, strategy, risk rule, or study question. The 3 roles above are an optional lens, not a menu.", awake: "Awake — hands-free listening after I speak. Tap my picture again or Stop to sleep.",
      asleep: "Asleep. Tap my picture once to wake me — I greet you and listen hands-free.",
      chips: ["What is the curriculum?", "Explain VWAP deeply", "Why are we waiting here?", "What are the risk rules?"],
      roleChips: { lesson: ["Explain VWAP deeply", "What is DOM depth?", "Teach me journaling", "What should I study next?"],
        coach: ["Guide me step by step", "Why are we waiting here?", "Confirm, wait, or reject?", "Take me to the simulator"],
        research: ["Research: bubbles and big trades", "Research: RSI divergence", "Research: gamma", "Research: position sizing"] },
      greeting: "Hello, I am your M&Q teacher. Ask me anything — a module, VWAP, risk, or a study plan." },
    es: { title: "Maestro M&Q", mode: "INTELIGENCIA DOCENTE · MODO GUIADO — IA en vivo no conectada",
      ask: "Pregúntame lo que sea… ej. ¿Por qué importa VWAP?", send: "Preguntar", stop: "Detener",
      sim: "Llévame al simulador", trader: "EL EJECUTOR (THE ENFORCER) — espacio del panel (paper, vista del operador)",
      context: "Contexto", listening: "Escuchando…", speaking: "Hablando", idle: "Listo",
      unsupportedMic: "El micrófono no funciona en este navegador — escribe tu pregunta.",
      micDenied: "No se concedió permiso de micrófono — escribe tu pregunta.",
      noCtx: "Todavía no tengo el contexto de este ejercicio del simulador, así que no inventaré lo que muestra el gráfico. Abre el ejercicio o descríbeme lo que ves.",
      roles: { lesson: "1 · LECCIÓN", coach: "2 · GUÍA", research: "3 · INVESTIGA" },
      roleDesc: { lesson: "Enséñame el currículo, a fondo.", coach: "Guía mi práctica en el simulador paso a paso — yo presiono la decisión.", research: "Evidencia, interpretación, riesgo, diario — etiquetado." },
      thinking: "Pensando…", repeat: "Repetir", slower: "Más lento", you: "Tú",
      pressWake: "Presiona al Maestro M&Q para despertarlo — te saluda y escucha manos libres",
      pressSleep: "Presiona al Maestro M&Q otra vez para dormirlo y dejar de escuchar",
      mute: "Silenciar", unmute: "Activar voz", minimize: "Minimizar", hide: "Ocultar", face: "Maestro M&Q — no es EL EJECUTOR",
      wake: "Hola, soy tu maestro M&Q. Pregúntame lo que sea — una lección, un indicador, riesgo o qué estudiar después. Por voz o texto.",
      voiceTap: "Toca al maestro una vez para activar la voz — el navegador bloquea el sonido automático.",
      voiceNone: "No arrancó la voz en este dispositivo — lee mi respuesta arriba, revisa el volumen o presiona mi foto otra vez para reintentar.",
      mutedNote: "Silenciado — toca Activar voz o toca mi foto para despertarme con voz.",
      lipNote: "Sincronización labial: estimación por palabras, sincronizada por límites cuando tu dispositivo los reporta. Modo guiado — no es IA en vivo.",
      chipsLabel: "Solo ideas — o pregunta lo que sea con tus palabras:",
      anyQ: "Pregúntame lo que sea — cualquier lección, indicador, estrategia, regla de riesgo o duda de estudio. Los 3 roles de arriba son una lente opcional, no un menú.", awake: "Despierto — escucho manos libres después de hablar. Toca mi foto otra vez o Detener para dormir.",
      asleep: "Dormido. Toca mi foto una vez para despertarme — te saludo y escucho manos libres.",
      chips: ["¿Cuál es el currículo?", "Explica VWAP a fondo", "¿Por qué estamos esperando?", "¿Cuáles son las reglas de riesgo?"],
      roleChips: { lesson: ["Explica VWAP a fondo", "¿Qué es la profundidad DOM?", "Enséñame el diario", "¿Qué debo estudiar después?"],
        coach: ["Guíame paso a paso", "¿Por qué estamos esperando?", "¿Confirmar, esperar o rechazar?", "Llévame al simulador"],
        research: ["Investiga: burbujas y operaciones grandes", "Investiga: divergencia RSI", "Investiga: gamma", "Investiga: tamaño de posición"] },
      greeting: "Hola, soy tu maestro M&Q. Pregúntame lo que sea — un módulo, VWAP, riesgo o un plan." }
  };
  function t() { return T[state.lang] || T.en; }

  /* Rotating suggestion ideas (secondary — ask anything instead). */
  var SUGGESTIONS = {
    en: ["What can I ask you?", "Explain VWAP like a beginner", "EMA 8 vs EMA 21 — what changes?",
      "What are the Six Gates?", "How much is a 10-point MNQ move?", "Make me a study plan",
      "What is a tick?", "Quiz me on risk", "How does Training Mode work?", "What is slippage?",
      "Strategy A or Strategy B?", "Why do we wait at the boundary?", "What is DOM depth?",
      "Teach me journaling", "What times does the session run?", "I keep chasing — help",
      "Module 5 in simple words", "What is gamma, honestly?", "Long vs short, explained",
      "What should I study next?"],
    es: ["¿Qué te puedo preguntar?", "Explica VWAP como principiante", "EMA 8 vs EMA 21 — ¿qué cambia?",
      "¿Cuáles son las Seis Puertas?", "¿Cuánto vale un movimiento de 10 puntos en MNQ?", "Hazme un plan de estudio",
      "¿Qué es un tick?", "Hazme una pregunta de riesgo", "¿Cómo funciona el Modo de Entrenamiento?", "¿Qué es el deslizamiento?",
      "¿Estrategia A o Estrategia B?", "¿Por qué esperamos en el límite?", "¿Qué es la profundidad DOM?",
      "Enséñame el diario", "¿A qué hora es la sesión?", "Sigo persiguiendo el precio — ayuda",
      "Módulo 5 en palabras simples", "¿Qué es gamma, con honestidad?", "Largo vs corto, explicado",
      "¿Qué debo estudiar después?"]
  };
  function rotatingChips(lang, count, role) {
    var pool = SUGGESTIONS[lang === "es" ? "es" : "en"];
    if (role && ROLE_ACTIONS[lang === "es" ? "es" : "en"][role])
      pool = ROLE_ACTIONS[lang === "es" ? "es" : "en"][role].concat(pool);
    var start = ((count || 0) * 4) % pool.length, out = [];
    for (var i = 0; i < 4; i++) out.push(pool[(start + i) % pool.length]);
    return out;
  }
  /* Each mode well beyond 3 actions (founder Dec 20): contextual,
     rotating suggestions; the student can always ignore them and ask
     anything in their own words. */
  var ROLE_ACTIONS = {
    en: {
      lesson: ["Explain VWAP like a beginner", "Module 5 in simple words", "What are the Six Gates?",
        "Teach me journaling", "What is a tick?", "EMA 8 vs EMA 21 — what changes?",
        "Make me a study plan", "Quiz me on risk", "What should I study next?",
        "Long vs short, explained", "What is slippage?", "Explain the curriculum deeply",
        "What are my weak topics?", "Remember: I am a beginner"],
      coach: ["Guide me step by step", "Why do we wait at the boundary?", "Confirm, wait, or reject?",
        "Take me to the simulator", "How does Training Mode work?", "What do I journal after a WAIT?",
        "I keep chasing — help", "Check my risk: 20-point stop", "What times does the session run?",
        "Quiz me on Strategy B", "What should I practice next?", "Explain my last decision framework",
        "What are my weak topics?", "Helpful"],
      research: ["Research: bubbles and big trades", "Research: RSI divergence", "Research: gamma",
        "Research: position sizing", "Research: DOM depth", "Research: VWAP anchor evidence",
        "Research: EMA crosses", "Research: session volume", "Research: options greeks",
        "Research: news events and spreads", "Research: drawdown and expectancy",
        "Research: trend vs range", "What can I ask you?", "Not helpful"]
    },
    es: {
      lesson: ["Explica VWAP como principiante", "Módulo 5 en palabras simples", "¿Cuáles son las Seis Puertas?",
        "Enséñame el diario", "¿Qué es un tick?", "EMA 8 vs EMA 21 — ¿qué cambia?",
        "Hazme un plan de estudio", "Hazme una pregunta de riesgo", "¿Qué debo estudiar después?",
        "Largo vs corto, explicado", "¿Qué es el deslizamiento?", "Explica el currículo a fondo",
        "¿Cuáles son mis temas débiles?", "Recuerda: soy principiante"],
      coach: ["Guíame paso a paso", "¿Por qué esperamos en el límite?", "¿Confirmar, esperar o rechazar?",
        "Llévame al simulador", "¿Cómo funciona el Modo de Entrenamiento?", "¿Qué registro después de un ESPERA?",
        "Sigo persiguiendo el precio — ayuda", "Revisa mi riesgo: stop de 20 puntos", "¿A qué hora es la sesión?",
        "Hazme una pregunta de Estrategia B", "¿Qué debo practicar después?", "Explica mi marco de decisión",
        "¿Cuáles son mis temas débiles?", "Útil"],
      research: ["Investiga: burbujas y operaciones grandes", "Investiga: divergencia RSI", "Investiga: gamma",
        "Investiga: tamaño de posición", "Investiga: profundidad DOM", "Investiga: evidencia del ancla VWAP",
        "Investiga: cruces EMA", "Investiga: volumen de sesión", "Investiga: griegas de opciones",
        "Investiga: noticias y spreads", "Investiga: drawdown y expectativa",
        "Investiga: tendencia vs rango", "¿Qué te puedo preguntar?", "No útil"]
    }
  };

  /* ---- Safe learning loop (pure; unit-testable) ----
     Profile lives ONLY in this browser profile (localStorage key
     below), never sent anywhere, never shared between students on
     separate profiles/devices. It records preferences and outcomes
     to personalize recommendations. It cannot change curriculum,
     answers, or risk rules: corrections/feedback are stored as
     student notes for founder-approved review, not applied. */
  var PROFILE_KEY = "mqu.teacher.profile.v1";
  function defaultProfile() {
    return { v: 1, lang: null, level: null, topics: {}, quiz: { asked: 0, correct: 0 },
      journal: { wait: 0, confirm: 0, reject: 0 }, feedback: { helpful: 0, notHelpful: 0 },
      corrections: [], modulesSeen: [], lastTopic: null, asks: 0 };
  }
  function learnFrom(profile, ev) {
    var pr = Object.assign(defaultProfile(), profile || {});
    pr.topics = Object.assign({}, pr.topics); pr.quiz = Object.assign({}, pr.quiz);
    pr.journal = Object.assign({}, pr.journal); pr.feedback = Object.assign({}, pr.feedback);
    pr.corrections = (pr.corrections || []).slice(-20); pr.modulesSeen = (pr.modulesSeen || []).slice();
    if (!ev || !ev.type) return pr;
    if (ev.type === "ask") { pr.asks++; if (ev.topic) { pr.lastTopic = ev.topic;
      var t = pr.topics[ev.topic] || { asks: 0, quizWrong: 0, quizRight: 0 }; t.asks++; pr.topics[ev.topic] = t; } }
    if (ev.type === "quiz") { pr.quiz.asked++; if (ev.correct) pr.quiz.correct++;
      if (ev.topic) { var qt = pr.topics[ev.topic] || { asks: 0, quizWrong: 0, quizRight: 0 };
        if (ev.correct) qt.quizRight++; else qt.quizWrong++; pr.topics[ev.topic] = qt; } }
    if (ev.type === "journal" && pr.journal[ev.decision] !== undefined) pr.journal[ev.decision]++;
    if (ev.type === "feedback") { if (ev.helpful) pr.feedback.helpful++; else pr.feedback.notHelpful++; }
    if (ev.type === "correction" && ev.text) pr.corrections.push(String(ev.text).slice(0, 280));
    if (ev.type === "preference") { if (ev.lang) pr.lang = ev.lang; if (ev.level) pr.level = ev.level; }
    if (ev.type === "module" && ev.module && pr.modulesSeen.indexOf(ev.module) < 0) pr.modulesSeen.push(ev.module);
    return pr;
  }
  function weakTopics(profile) {
    var pr = profile || defaultProfile();
    return Object.keys(pr.topics || {}).map(function (id) {
      var t = pr.topics[id];
      return { id: id, score: (t.quizWrong || 0) * 3 + Math.max(0, (t.asks || 0) - 2) - (t.quizRight || 0) * 2 };
    }).filter(function (x) { return x.score > 0; })
      .sort(function (a, b) { return b.score - a.score; }).slice(0, 3);
  }
  function profileSummary(profile, lang) {
    var es = lang === "es", pr = profile || defaultProfile();
    var weak = weakTopics(pr).map(function (x) { return x.id; });
    if (!pr.asks && !pr.quiz.asked)
      return es ? "Todavía no tengo memoria de estudio tuya en este navegador. Pregúntame, responde evaluaciones y dime «útil» o «no útil» — aprendo tus temas débiles localmente, sin enviar nada fuera y sin cambiar reglas."
                : "I have no study memory of you in this browser yet. Ask me, answer quizzes, and tap Helpful / Not helpful — I learn your weak topics locally, sending nothing out and changing no rules.";
    return (es ? "En este navegador recuerdo: " : "In this browser I remember: ") +
      (pr.level ? (es ? "nivel " : "level ") + pr.level + ", " : "") +
      pr.asks + (es ? " preguntas, " : " questions, ") +
      (es ? "evaluaciones " : "quizzes ") + pr.quiz.correct + "/" + pr.quiz.asked +
      (weak.length ? (es ? ", temas a reforzar: " : ", topics to strengthen: ") + weak.join(", ") : "") +
      (es ? ". Siguiente paso sugerido: " : ". Suggested next step: ") +
      (weak.length ? (es ? "repasar " + weak[0] + " con un ejemplo y una pregunta." : "review " + weak[0] + " with an example and a quiz.")
                   : (es ? "seguir el currículo en orden y practicar en el simulador." : "continue the curriculum in order and practice in the simulator.")) +
      (es ? " Di «olvida mi perfil» para borrarlo." : ' Say "forget my profile" to erase it.');
  }

  function twoIntelligences(es, detail) {
    if (detail) return es ?
      "Dos inteligencias, dos trabajos separados. Yo soy la Inteligencia Docente: vivo aquí en M&Q University, enseño el currículo en inglés y español, y te guío en la simulación. EL EJECUTOR (THE ENFORCER) vive aparte, en el espacio del panel Command Center: es el lado de paper trading del operador, alimentado por sus agentes, y no es un aula para estudiantes. Aquí nunca doy señales ni opero; los estudiantes practican solo en simulación. Ese panel es solo para vista del fundador/operador y no está enlazado desde las páginas de estudiantes." :
      "Two intelligences, two separate jobs. I am the Teacher Intelligence: I live here in M&Q University, teach the curriculum in English and Spanish, and guide you in simulation. THE ENFORCER lives separately, in the Command Center dashboard slot: that is the operator's paper-trading side, fed by its agents, and it is not a student classroom. Here I never give signals and never trade; students practice in simulation only. That dashboard is founder/operator viewing only and is not linked from student pages.";
    return es ?
      "Yo soy la Inteligencia Docente: enseño aquí en la Universidad y te guío en simulación solamente; nunca doy señales. EL EJECUTOR (THE ENFORCER) es aparte — el lado paper del operador, no un aula, y no está enlazado desde páginas de estudiantes." :
      "I am the Teacher Intelligence: I teach here in the University and guide you in simulation only; I never give signals. THE ENFORCER is separate — the operator's paper side, not a classroom, and not linked from student pages.";
  }
  /* Detail is opt-in: only these intents unlock the full lesson text. */
  function wantsDetail(q) {
    return /(deeply|deep dive|in detail|more detail|full lesson|teach me|explain fully|step by step|research:|a fondo|en detalle|mas detalle|leccion completa|ensename|explica completo|paso a paso|investiga:)/.test(q);
  }

  /* ---- Context-grounded answers (pure; unit-testable) ----
     ctx: structured simulator context and/or { pageContext }.
     Never fabricates prices, signals, agent results, or profit. */
  function answerCore(rawQ, ctx, lang) {
    var q = norm(rawQ); lang = lang === "es" ? "es" : "en";
    var es = lang === "es";
    ctx = ctx || {};
    var page = ctx.pageContext || null;
    var wantsGo = /(take me|open|go to|show me|visit|llevame|abre|ir a|muestrame|visita)/.test(q);

    /* Guardrails first: live price / signal / personal advice. */
    if (/(current price|price of mnq|precio actual|precio del mnq|where is mnq|donde esta el mnq|live quote|cotizacion en vivo)/.test(q) ||
        /(should i (buy|sell|long|short|enter|trade)|debo (comprar|vender|entrar|operar)|give me a signal|dame una senal|signal now|senal ahora|buy or sell|comprar o vender)/.test(q)) {
      return { plain: true, noOffer: true, text: es ?
        "No tengo precios en vivo y nunca doy señales. La ejecución pertenece a EL EJECUTOR (THE ENFORCER), no al Maestro. ¿Revisamos el marco — límite, confirmación, acuerdo y riesgo?" :
        "I have no live prices and I never give signals. Execution belongs to THE ENFORCER, not the Teacher. Shall we review the framework: boundary, confirmation, agreement, risk?" };
    }
    if (/(profit|ganancia|guarantee|garant|get rich|hacerme rico|live trading|broker|brokers|real money|dinero real|financial advice|consejo financiero)/.test(q) &&
        !/(no profit|sin promesas|risk of loss|riesgo de perdida)/.test(q)) {
      return { plain: true, noOffer: true, text: es ?
        "Sin promesas de ganancias, sin bróker y sin consejo financiero personal: esto es educación gratuita y simulación. Los futuros implican riesgo sustancial de pérdida." :
        "No profit promises, no broker, no personal financial advice: this is free education and simulation. Futures involve substantial risk of loss." };
    }
    if (/(live ai|ia en vivo|are you ai|eres ia|ai connect|conectad.*ia|api key|clave api|chatgpt|real ai)/.test(q)) {
      return { plain: true, noOffer: true, text: wantsDetail(q) ? (es ?
        "Honestidad primero: hoy funciono en modo guiado (scripted fallback), sin IA conversacional en vivo y sin claves en tu navegador. Cuando se apruebe la inteligencia en vivo, correrá del lado del servidor — M&Q AI Connect carga el trabajo de los agentes y yo soy solo tu interfaz. Si Connect no está disponible o algo es desconocido, te lo diré y lo etiquetaré como no disponible; nunca inventaré resultados de agentes. Soy solo educación: sin acceso a tu diario, controles del operador ni sistemas de trading. Fuente: currículo publicado de la Fase I de M&Q University." :
        "Honesty first: today I run in scripted fallback mode, with no live conversational AI and no keys in your browser. When live intelligence is approved, it will run server-side — M&Q AI Connect carries the agent workload and I am only your interface. If Connect is unavailable or something is unknown, I will say so and label it unavailable; I will never fabricate agent results. I am education-only: no access to your journal, operator controls, or trading systems. Source: the published M&Q University Phase I curriculum.") : (es ?
        "Honesto: hoy estoy en modo guiado (scripted fallback), sin IA en vivo y sin claves en tu navegador. Nunca inventaré resultados de agentes." :
        "Honest answer: today I run in scripted fallback mode, no live AI and no keys in your browser. I will never fabricate agent results.") };
    }
    if (/(two intelligences|dos inteligencias|the enforcer|enforcer|el ejecutor|ejecutor|trader intelligence|inteligencia trader|teacher intelligence|inteligencia docente|dashboard|command center|panel de control)/.test(q)) {
      return { text: twoIntelligences(es, wantsDetail(q)), topic: "enforcer",
        action: wantsGo ? "goto-trader" : null, href: "training-mode.html#p-real-dashboard" };
    }
    if (/(agents|agentes)/.test(q)) {
      return { text: es ?
        "Los agentes alimentan al EJECUTOR en el panel del operador, no a esta aula. Aquí yo enseño desde el currículo publicado y nunca invento resultados de agentes." :
        "The agents feed THE ENFORCER on the operator dashboard, not this classroom. Here I teach from the published curriculum and never invent agent results.",
        topic: "enforcer" };
    }
    if (/(simulator|simulador|training mode|modo de entrenamiento|practice|practicar)/.test(q) && wantsGo) {
      return { plain: true, action: "goto-simulator", href: "training-mode.html", text: es ?
        "Vamos al Modo de Entrenamiento. Sigo contigo en el cuadro pequeño de la esquina y te guío por voz; tú presionas la decisión. Solo simulación." :
        "Let's go to Training Mode. I stay with you in the small corner tile and guide by voice; you press the decision. Simulation only." };
    }
    if (/(where am i|what lesson|this lesson|this module|what are we studying|donde estoy|que leccion|esta leccion|este modulo|que estamos estudiando)/.test(q)) {
      if (page && page.module) {
        var cur = MODULES[page.module - 1];
        var nxt = MODULES[page.module] || null;
        return { text: es ?
          "Estás en " + page.labelEs + ". Aquí estudiamos " + cur.topicEs + "." +
            (nxt ? " Cuando termines y apruebes la evaluación, sigue el Módulo " + nxt.n + " — " + nxt.es + "." :
                   " Es el último módulo de la Fase I: después, práctica en simulación y diario.") :
          "You are in " + page.labelEn + ". Here we study " + cur.topicEn + "." +
            (nxt ? " When you finish and pass the knowledge check, next is Module " + nxt.n + " — " + nxt.en + "." :
                   " This is the last Phase I module: after it, simulation practice and journaling."),
          action: nxt && wantsGo ? "goto-href" : null, href: nxt ? moduleHref(nxt, lang) : null };
      }
      if (page) return { text: es ?
        "Estás en: " + page.labelEs + ". Pregúntame por el currículo, las reglas de riesgo o el simulador, y te guío desde aquí." :
        "You are in: " + page.labelEn + ". Ask me about the curriculum, the risk rules, or the simulator, and I will guide you from here." };
      return { text: es ?
        "No tengo el contexto de tu página en este momento, así que no inventaré dónde estás. Abre una lección de la Fase I y pregúntame de nuevo." :
        "I don't have your page context right now, so I won't invent where you are. Open a Phase I lesson and ask me again." };
    }
    if (/(guide me|step by step|guiame|paso a paso)/.test(q)) {
      return { label: ctx.scenario ? "ESTIMATED" : "UNVERIFIABLE", topic: "coach",
        text: ctx.scenario ? (es ?
          "Con este ejercicio: marca el límite, busca confirmación envolvente, revisa el acuerdo 15m/5m/1m y el riesgo planificado." :
          "With this exercise: mark the boundary, look for engulfing confirmation, check 15m/5m/1m agreement and planned risk.") : (es ?
          "Abre un ejercicio del simulador y te guío sobre ese gráfico; sin ese contexto no invento lo que muestra." :
          "Open a simulator exercise and I will guide you on that chart; without that context I will not invent what it shows.") };
    }
    if (/(anchor|ancla)/.test(q) && /(vwap|why|por que|matter|importa)/.test(q)) return { topic: "vwap", text: es ?
      "El ancla importa porque VWAP promedia desde ese punto: la sesión 9:30 AM–4:00 PM ET da el promedio de hoy; otro ancla da otra línea y otra historia. Declara siempre tu ancla." :
      "The anchor matters because VWAP averages from that point: the 9:30 AM–4:00 PM ET session gives today's average; a different anchor gives a different line and a different story. Always state your anchor." };
    if (/ema ?9.*ema ?21|ema ?9 or|ema ?9 o/.test(q)) return { topic: "ema", text: es ?
      "Ninguna manda sola: la EMA 9 reacciona más rápido y la EMA 21 marca el ritmo corto. Ordenadas e inclinadas = contexto de tendencia; planas y enredadas = rango. El cruce solo nunca es la configuración." :
      "Neither rules alone: EMA 9 reacts faster, EMA 21 sets the short rhythm. Stacked and sloping = trend context; flat and tangled = range. The cross alone is never the setup." };
    var modAsk = q.match(/(?:module|modulo)\s*([1-8])/);
    if (modAsk) {
      var m2 = MODULES[Number(modAsk[1]) - 1];
      return { text: es ?
        "Módulo " + m2.n + " — " + m2.es + ": estudiamos " + m2.topicEs + ". Ve en orden: cada módulo se apoya en el anterior." :
        "Module " + m2.n + " — " + m2.en + ": we study " + m2.topicEn + ". Go in order — each module builds on the one before it.",
        action: wantsGo ? "goto-href" : null, href: moduleHref(m2, lang) };
    }
    if (/(study next|estudiar despues|what.*study|que.*estudi|next lesson|siguiente leccion|where.*start|por donde empie)/.test(q) &&
        !/(curriculum|curriculo|all modules|todos los modulos|list|lista)/.test(q)) {
      if (page && page.module && page.module < 8) {
        var nm2 = MODULES[page.module];
        return { topic: "curriculum", noOffer: true,
          followups: es ? ["Abre el módulo " + nm2.n, "El currículo", "Llévame al simulador"] : ["Open module " + nm2.n, "The curriculum", "Take me to the simulator"],
          text: es ?
          "Tu siguiente paso: Módulo " + nm2.n + " — " + nm2.es + " (" + nm2.topicEs + "). Termina primero la evaluación de este módulo." :
          "Your next step: Module " + nm2.n + " — " + nm2.en + " (" + nm2.topicEn + "). Finish this module's knowledge check first.",
          action: wantsGo ? "goto-href" : null, href: moduleHref(nm2, lang) };
      }
      if (page && page.module === 8) return { topic: "curriculum", noOffer: true, text: es ?
        "Estás en el último módulo: tu siguiente paso es práctica en simulación y diario." :
        "You are in the last module: your next step is simulation practice and journaling." };
      return { topic: "curriculum", noOffer: true, text: es ?
        "Empieza por el Módulo 1 — " + MODULES[0].es + ", y sigue en orden. ¿Quieres la lista completa de los 8 módulos?" :
        "Start with Module 1 — " + MODULES[0].en + ", then go in order. Want the full list of all 8 modules?",
        action: wantsGo ? "goto-href" : null, href: moduleHref(MODULES[0], lang) };
    }
    if (/(curriculum|curriculo|modules|modulos|phases|fases)/.test(q)) {
      var list = MODULES.map(function (m) { return m.n + ". " + (es ? m.es : m.en); }).join(" · ");
      var advice = "";
      if (page && page.module && page.module < 8) {
        var nm = MODULES[page.module];
        advice = es ? " Tú estás en el Módulo " + page.module + "; tu siguiente paso es el Módulo " + nm.n + " — " + nm.es + "." :
                      " You are in Module " + page.module + "; your next step is Module " + nm.n + " — " + nm.en + ".";
      } else if (page && page.module === 8) {
        advice = es ? " Tú estás en el último módulo: termina con práctica en simulación y diario." :
                      " You are in the last module: finish with simulation practice and journaling.";
      }
      return { keepFull: true, topic: "curriculum", noOffer: true,
        followups: es ? ["¿Qué debo estudiar después?", "Módulo 1", "Llévame al simulador"] : ["What should I study next?", "Module 1", "Take me to the simulator"],
        spoken: es ? "La Fase I tiene 8 módulos gratuitos en orden, desde Fundamentos de Futuros hasta Simulación. Te dejé la lista completa en pantalla." :
                     "Phase I has 8 free modules in order, from Futures Fundamentals to Simulation. I put the full list on screen for you.",
        text: (es ?
        "Fase I — Fundamentos del Mercado, 8 módulos gratuitos en orden: " + list + ". Después vienen las fases de análisis técnico, estrategia y riesgo, y simulación y dominio." + advice :
        "Phase I — Market Foundations, 8 free modules in order: " + list + ". Later phases cover technical analysis, strategy and risk, then simulation and mastery." + advice),
        action: wantsGo ? "goto-href" : null, href: "phase-1/" + (es ? "es/" : "") + "index.html" };
    }
    if (/(why.*(wait|waiting)|por que.*esper|waiting here|esperando|should we wait|debemos esperar)/.test(q)) {
      if (!ctx.scenario) return { text: T[lang].noCtx };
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
      return { text: T[lang].noCtx };
    }
    if (/(strategy b|estrategia b|outer range|rango exterior|range boundary|limite del rango|breakout|ruptura)/.test(q)) return { topic: "strategy-b", text: es ?
      "Estrategia B — Extremos del Rango Exterior (solo papel/simulación): espera en el límite del rango de 15 minutos, exige confirmación envolvente y acuerdo 15m/5m/1m, o ESPERA. VWAP, EMA21 y RSI14 son solo apoyo. Objetivo educativo: el límite opuesto del rango. Si la ruptura ya corrió lejos, no persigas: ESPERA. Riesgo: 1 MNQ, $369 máximo planificado, $600 límite diario en papel." :
      "Strategy B — Outer Range Extremes (paper/simulation only): wait at the 15-minute range boundary, require engulfing confirmation and 15m/5m/1m agreement, or WAIT. VWAP, EMA21 and RSI14 are supporting context only. Educational target: the opposite range boundary. If a breakout has already run far, do not chase: WAIT. Risk: 1 MNQ, $369 maximum planned, $600 daily paper limit." };
    if (/(strategy a|estrategia a|six gates|seis puertas)/.test(q)) return { topic: "strategy-a", text: es ?
      "Estrategia A — las Seis Puertas, en orden: 1 Ubicación, 2 Actividad, 3 Cierre de Vela, 4 Retesteo, 5 Alineación, 6 Riesgo. Debe pasar todas; una puerta que falla significa ESPERAR. La divergencia entre ES y MNQ es evidencia de la Puerta 5: una advertencia que exige confirmación extra, no un rechazo automático." :
      "Strategy A — the Six Gates, in order: 1 Location, 2 Activity, 3 Candle Close, 4 Retest, 5 Alignment, 6 Risk. A setup must pass every gate; a gate that fails means WAIT. ES/MNQ divergence is Gate 5 evidence: a warning requiring extra confirmation, not an automatic rejection." };
    if (/(engulf|envolvente|candlestick|vela|price action|accion del precio)/.test(q)) return { topic: "engulfing", text: es ?
      "Una vela envolvente es aquella cuyo cuerpo cubre por completo el cuerpo de la vela anterior en dirección contraria: compradores o vendedores tomando el control de forma visible. En la Estrategia B se exige como confirmación en el límite del rango — el contexto manda, la forma sola nunca basta. Eso es el Módulo 2." :
      "An engulfing candle is one whose body fully covers the previous candle's body in the opposite direction — buyers or sellers visibly taking over. Strategy B requires it as confirmation at the range boundary — context rules, shape alone is never enough. That is Module 2." };
    if (/(support|resistance|soporte|resistencia|market structure|estructura del mercado|swing)/.test(q)) return { topic: "structure", text: es ?
      "Soporte y resistencia son zonas donde el precio reaccionó antes, no líneas mágicas. Marcamos máximos y mínimos swing, dibujamos la zona con unos puntos de ancho, y exigimos confirmación al llegar. Sin un nivel con significado no hay configuración. Eso es el Módulo 5." :
      "Support and resistance are zones where price reacted before, not magic lines. We mark swing highs and lows, draw the zone a few points wide, and require confirmation on arrival. Without a meaningful level there is no setup. That is Module 5." };
    if (/(ema ?8|ema8)/.test(q)) return { topic: "ema", text: es ?
      "La EMA 8 es una media exponencial rápida de 8 periodos: en el panel va en azul y su cruce con la EMA 21 muestra dirección como contexto, nunca permiso para entrar. En el currículo de la Universidad enseñamos EMA 9/21/200 (Módulo 3); la lógica es la misma: contexto, no señal." :
      "EMA 8 is a fast 8-period exponential average: on the dashboard it is the blue line, and its cross with EMA 21 shows direction as context, never permission to enter. The University curriculum teaches EMA 9/21/200 (Module 3); the logic is the same: context, not a signal." };
    var know = knowledgeFor(q);
    if (know) return { text: es ? know.es : know.en, label: know.label, topic: know.id };
    if (/(risk|riesgo|369|600|stop|position siz|tamano de posicion|contracts|contratos)/.test(q)) return { topic: "sizing", text: es ?
      "Regla educativa en papel: 1 MNQ, riesgo planificado máximo $369 por operación incluyendo comisiones y deslizamiento estimados, límite diario en papel $600, stop predefinido y nunca ampliar el stop para que quepa. MNQ mueve $2 por punto por contrato (tick de 0.25 = $0.50). Si el riesgo no cabe, la respuesta es cero contratos: ESPERAR. No es consejo para una cuenta real. Módulo 6." :
      "Educational paper rule: 1 MNQ, $369 maximum planned risk per trade including estimated fees and slippage, $600 daily paper limit, preset stop, and never widen the stop to make it fit. MNQ moves $2 per point per contract (0.25 tick = $0.50). If the risk does not fit, the answer is zero contracts: WAIT. Not advice for a real account. Module 6." };
    if (/(vwap|ema|rsi|indicator|indicador)/.test(q)) return { text: es ?
      "EMA es un promedio ponderado exponencialmente, no un promedio simple (Módulo 3: EMA 9/21/200). VWAP depende de su ancla y sesión (en M&Q enseñamos la sesión 9:30 AM–4:00 PM ET; verifica el ajuste de tu plataforma) y RSI 14 mide impulso (Módulo 4). EMA, VWAP y RSI son contexto de apoyo, nunca permiso por sí solos." :
      "EMA is exponentially weighted, not a simple average (Module 3: EMA 9/21/200). VWAP depends on its anchor and session (M&Q teaches the 9:30 AM–4:00 PM ET session; check your platform setting) and RSI 14 measures momentum (Module 4). EMA, VWAP and RSI are supporting context, never permission by themselves." };
    if (/(futures|futuros|what is mnq|que es mnq|tick|point value|valor del punto|contract|contrato)/.test(q)) return { text: es ?
      "Un contrato de futuros es un acuerdo sobre el precio futuro de un índice. MNQ es el micro del Nasdaq-100: una décima parte del NQ, $2 por punto por contrato, tick mínimo de 0.25 puntos ($0.50). ES sigue al S&P 500; la única comparación honesta 10-a-1 es NQ/MNQ o ES/MES. Módulo 1." :
      "A futures contract is an agreement about the future price of an index. MNQ is the Nasdaq-100 micro: one tenth of NQ, $2 per point per contract, minimum tick 0.25 points ($0.50). ES follows the S&P 500; the only honest 10-to-1 comparison is NQ/MNQ or ES/MES. Module 1." };
    if (/(psychology|psicologia|discipline|disciplina|journal|diario|patience|paciencia|emotion|emocion|fear|miedo|greed|codicia)/.test(q)) return { topic: "journal", text: es ?
      "Disciplina antes que ganancia: registra cada decisión — también los ESPERA y los rechazos — con el porqué. Una operación, gane o pierda, no prueba nada por sí sola; el proceso es lo que se repite. No perseguimos velas encendidas. Módulos 7 y 8." :
      "Discipline before profit: journal every decision — including WAITs and rejects — with the reason why. One trade, win or lose, proves nothing by itself; the process is what repeats. We do not chase burning candles. Modules 7 and 8." };
    if (/(free|gratis|cost|costo|subscription|suscripcion|tuition|matricula)/.test(q)) return { text: es ?
      "La educación en M&Q University es gratuita. Sin suscripción. El conocimiento es el legado." :
      "M&Q University education is free. No subscription. Knowledge is the legacy." };
    if (/^(hi|hello|hey|hola|buenas|buenos dias|good morning|good afternoon)\b/.test(q)) return { plain: true, noOffer: true, text: T[lang].greeting };
    if (/(thank|gracias)/.test(q)) return { plain: true, noOffer: true, text: es ?
      "Con gusto. ¿Seguimos con este tema o pasamos a otro?" :
      "You are welcome. Shall we stay on this topic, or move to another?" };
    if (/(repeat|again|repite|otra vez)/.test(q)) {
      var last = (ctx.history || []).filter(function (h) { return h.role === "teacher"; }).pop();
      return { text: last ? last.text : T[lang].greeting };
    }
    if (/(help|ayuda)/.test(q)) return { plain: true, text: es ?
      "Puedo explicarte un tema (ej. «¿qué es VWAP?»), decirte tu siguiente módulo, o guiarte en el simulador. ¿Cuál quieres?" :
      "I can explain a topic (e.g. \"what is VWAP?\"), tell you your next module, or guide you in the simulator. Which one?",
      followups: es ? ["Explica VWAP a fondo", "¿Qué debo estudiar después?", "Llévame al simulador"]
                    : ["Explain VWAP deeply", "What should I study next?", "Take me to the simulator"] };
    return openFallback(rawQ, lang);
  }



  /* ---- Any-question layer (Dec 20) ----
     Capabilities, comparisons, MNQ math, study plans, beginner mode,
     and an open fallback that never dead-ends: it teaches the closest
     verified concept when keywords partially match, states honestly
     what is unverifiable, and asks a clarifying question with fresh
     rotating ideas. openQuestion:true lets a configured read-only
     gateway (none configured today) try first, with this as fallback. */
  function openFallback(rawQ, lang) {
    var es = lang === "es";
    var q = norm(rawQ);
    var stop = "tell about what when where which with that this para como cuando donde quiero saber explica explain please gracias thank".split(" ");
    var words = q.replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(function (w) { return w.length > 3 && stop.indexOf(w) < 0; });
    var best = null, bestScore = 0;
    KNOWLEDGE.forEach(function (k) {
      var hay = norm(k.en + " " + k.es + " " + k.id);
      var score = 0;
      words.forEach(function (w) { if (hay.indexOf(w) >= 0) score++; });
      if (score > bestScore) { bestScore = score; best = k; }
    });
    var chips = rotatingChips(lang, words.length + q.length);
    if (best && bestScore >= 2) {
      return { label: best.label, topic: best.id, openQuestion: true, noOffer: true, keepFull: true,
        followups: chips,
        text: (es ? "Lo más cercano verificado a tu pregunta es esto: " : "The closest verified teaching to your question is this: ") +
          firstSentences(es ? best.es : best.en, 2, 320) +
          (es ? " Si querías decir otra cosa, dime el tema con tus palabras — módulo, indicador, estrategia, riesgo o simulador — y te respondo directo." :
                " If you meant something else, name the topic in your own words — module, indicator, strategy, risk, or simulator — and I will answer directly.") };
    }
    return { label: "UNVERIFIABLE", openQuestion: true, noOffer: true, keepFull: true, followups: chips,
      text: es ?
        "Buena pregunta — y honesto: en modo guiado no tengo una respuesta verificada para eso todavía, así que no la invento. Puedo enseñarte cualquier módulo 1-8, EMA/VWAP/RSI, burbujas, DOM, gamma, Estrategia A o B, las Seis Puertas, riesgo $369/$600, el diario, el simulador o un plan de estudio. ¿Quieres decir uno de esos? Dime cuál se acerca, o reformúlala con el tema — te respondo directo, sin menú." :
        "Good question — and honestly: in scripted mode I do not have a verified answer for that yet, so I will not invent one. I can teach the curriculum — any module 1-8, EMA/VWAP/RSI, bubbles, DOM, gamma, Strategy A or B, the Six Gates, $369/$600 risk, journaling, the simulator, or a study plan. Do you mean one of those? Tell me which is closest, or re-ask naming the topic — I answer directly, no menu." };
  }
  function answerOpen(rawQ, ctx, lang) {
    var es = lang === "es", q = norm(rawQ);
    if (/(what do you remember|que recuerdas de mi|my weak topics|mis temas debiles|my progress|mi progreso|what.*learned about me)/.test(q))
      return { plain: true, noOffer: true, keepFull: true, topic: "profile",
        followups: rotatingChips(lang, 2, ctx.role), text: profileSummary(ctx.profile, lang) };
    if (/(forget my profile|olvida mi perfil|reset my (learning|profile)|borra mi perfil|erase my memory)/.test(q))
      return { plain: true, noOffer: true, topic: "profile", profileEvent: { type: "reset" },
        text: es ? "Perfil de aprendizaje borrado en este navegador. Empezamos de cero — pregúntame lo que sea."
                 : "Learning profile erased in this browser. We start fresh — ask me anything." };
    if (/(remember|recuerda).*(beginner|principiante|simple|advanced|avanzado)/.test(q) || /^(i am a beginner|soy principiante)/.test(q)) {
      var lvl = /(advanced|avanzado)/.test(q) ? "advanced" : "beginner";
      return { plain: true, noOffer: true, topic: "profile",
        profileEvent: { type: "preference", level: lvl, lang: lang },
        text: es ? "Guardado en este navegador: te explico como " + (lvl === "beginner" ? "principiante, en palabras simples" : "avanzado, con más detalle") + ". No cambia ninguna regla — solo cómo te enseño."
                 : "Saved in this browser: I will teach you as " + (lvl === "beginner" ? "a beginner, in simple words" : "advanced, with more detail") + ". It changes no rules — only how I teach you." };
    }
    if (/^(helpful|util|that helped|eso ayudo)[.!]?$/.test(q.trim()))
      return { plain: true, noOffer: true, topic: ctx.lastTopic || "profile",
        profileEvent: { type: "feedback", helpful: true },
        text: es ? "Gracias — lo registro localmente para enseñarte mejor. ¿Seguimos con este tema o uno nuevo?"
                 : "Thank you — I log that locally to teach you better. Stay on this topic, or a new one?" };
    if (/^(not helpful|no util|that did not help|eso no ayudo|wrong|incorrecto)[.!]?$/.test(q.trim()))
      return { plain: true, noOffer: true, topic: ctx.lastTopic || "profile",
        profileEvent: { type: "feedback", helpful: false },
        text: es ? "Entendido, y gracias por decirlo. Lo registro localmente; dime «más simple» o el tema exacto y lo reexplico distinto. Las correcciones de contenido se revisan y aprueban antes de cambiar cualquier respuesta."
                 : "Understood, and thank you for saying so. I log it locally; say 'simpler' or name the exact topic and I will re-explain differently. Content corrections are reviewed and approved before any answer changes." };
    var corr = String(rawQ || "").match(/^\s*(?:correction|correccion|corrección)\s*:\s*(.+)$/i);
    if (corr)
      return { plain: true, noOffer: true, topic: "profile",
        profileEvent: { type: "correction", text: corr[1] },
        text: es ? "Corrección guardada localmente para revisión aprobada — no cambio respuestas ni reglas por mi cuenta. Gracias por cuidar la exactitud."
                 : "Correction saved locally for approved review — I do not change answers or rules on my own. Thank you for guarding accuracy." };
    if (/(what can (i|you) ask|what can you (do|teach|answer)|que (te )?puedo preguntar|que puedes (hacer|ensenar|responder)|capabilities|capacidades)/.test(q))
      return { plain: true, noOffer: true, keepFull: true, followups: rotatingChips(lang, 1), text: es ?
        "Pregúntame lo que sea, con tus palabras: cualquier módulo 1-8, EMA 8/21, VWAP, RSI, burbujas, DOM, gamma, Estrategia A o B, las Seis Puertas, riesgo $369/$600, matemática de ticks, horarios de sesión, psicología, el diario, cómo usar el simulador, un plan de estudio, o «hazme una pregunta». Los 3 roles son una lente opcional, no un menú. Honesto: modo guiado, sin IA en vivo, sin señales — solo educación y simulación." :
        "Ask me anything, in your own words: any module 1-8, EMA 8/21, VWAP, RSI, bubbles, DOM, gamma, Strategy A or B, the Six Gates, $369/$600 risk, tick math, session times, psychology, journaling, how to use the simulator, a study plan, or \"quiz me\". The 3 roles are an optional lens, not a menu. Honest label: scripted mode, no live AI, no signals — education and simulation only." };
    var mathPts = q.match(/(\d+(?:\.\d+)?)[\s-]*(points?|puntos?|pts?)/);
    if (mathPts && /(how much|worth|cuanto|vale|dollar|dolar|\$)/.test(q)) {
      var pts = parseFloat(mathPts[1]), dollars = pts * 2;
      return { label: "VERIFIED", topic: "tick-point", text: es ?
        pts + " puntos en MNQ = $" + dollars.toFixed(2) + " por contrato ($2 por punto; tick de 0.25 = $0.50), antes de comisiones y deslizamiento. Con 1 contrato en papel, ese es tu riesgo de precio si el stop está a " + pts + " puntos — compáralo siempre con el límite de $369." :
        pts + " MNQ points = $" + dollars.toFixed(2) + " per contract ($2 per point; 0.25 tick = $0.50), before fees and slippage. With the 1-contract paper rule, that is your price risk if your stop sits " + pts + " points away — always compare it to the $369 cap." };
    }
    if (/(study plan|plan de estudio|how should i study|como debo estudiar|study schedule|horario de estudio)/.test(q))
      return { keepFull: true, label: "VERIFIED", topic: "curriculum", noOffer: true,
        followups: es ? ["Módulo 1", "Hazme una pregunta", "Llévame al simulador", "¿Qué debo estudiar después?"]
                      : ["Module 1", "Quiz me", "Take me to the simulator", "What should I study next?"],
        spoken: es ? "Plan simple: un módulo por sesión, en orden, con su evaluación y diez minutos de simulación registrada. Te dejé el plan en pantalla." :
                     "Simple plan: one module per sitting, in order, with its knowledge check and ten minutes of journaled simulation. I put the plan on screen.",
        text: es ?
        "Plan de estudio M&Q: 1) Un módulo por sesión, en orden 1 a 8 — nunca saltes el riesgo (Módulo 6) ni la psicología (Módulo 7). 2) Cierra cada módulo con su evaluación; si fallas, repite el módulo, no el examen. 3) Diez minutos de Modo de Entrenamiento después de cada módulo, registrando cada Confirmar/Esperar/Rechazar y el porqué. 4) Una revisión semanal del diario: cumplimiento de reglas primero, resultado después. Práctica antes que rendimiento — el conocimiento es el legado." :
        "M&Q study plan: 1) One module per sitting, in order 1 to 8 — never skip risk (Module 6) or psychology (Module 7). 2) Close each module with its knowledge check; if you miss, repeat the module, not just the quiz. 3) Ten minutes of Training Mode after each module, journaling every Confirm/Wait/Reject and why. 4) One weekly journal review: rule-following first, outcome second. Practice before performance — knowledge is the legacy." };
    if (/(session times|horario de la sesion|what times|a que hora|when does.*(session|market)|cuando.*(sesion|mercado)|last entry|ultima entrada|flatten|aplanar)/.test(q))
      return { label: "VERIFIED", topic: "session", text: es ?
        "Horarios que enseña M&Q (ET): sesión principal 9:30 AM–4:00 PM, el ancla de VWAP. Reglas de práctica en papel: última entrada del día 3:15 PM, plano 3:30 PM; sesión nocturna desde 6:00 PM, última entrada 3:45 AM, plano 4:00 AM. MNQ opera casi todo el día en Globex con una pausa diaria — verifica siempre el horario actual de la bolsa. Solo educación/simulación." :
        "Times M&Q teaches (ET): main session 9:30 AM-4:00 PM, the VWAP anchor. Paper-practice rules: day last entry 3:15 PM, flat by 3:30 PM; evening session from 6:00 PM, last entry 3:45 AM, flat by 4:00 AM. MNQ trades nearly around the clock on Globex with a daily pause — always verify current exchange hours. Education/simulation only." };
    if (/(why.*wait|por que.*esper)/.test(q) && /(boundary|limite|range|rango)/.test(q) && !(ctx && ctx.scenario))
      return { label: "VERIFIED", topic: "strategy-b", text: es ?
        "Esperamos en el límite porque ahí la decisión es comprobable: el rango de 15m marca dónde compradores y vendedores ya pelearon. En el centro no hay ubicación, solo ruido. En el límite exigimos envolvente, acuerdo 15m/5m/1m y riesgo dentro del límite — o ESPERA. Esperar es la configuración hasta que la evidencia diga otra cosa." :
        "We wait at the boundary because there the decision is testable: the 15m range marks where buyers and sellers already fought. Mid-range there is no location, only noise. At the boundary we require engulfing confirmation, 15m/5m/1m agreement and risk inside the cap — or WAIT. Waiting is the setup until evidence says otherwise." };
    var cmp = /( vs | versus | contra |difference between|diferencia entre|or better|o mejor|strategy a.*\bor\b.*strategy b|estrategia a.*\bo\b.*estrategia b|ema.*\bor\b.*vwap|dom.*\bor\b.*bubble|trend.*\bor\b.*range)/.test(q);
    if (cmp && /(strategy a|estrategia a)/.test(q) && /(strategy b|estrategia b)/.test(q))
      return { label: "VERIFIED", topic: "strategy-a", text: es ?
        "Estrategia A (Seis Puertas) es el marco atendido completo: Ubicación, Actividad, Cierre, Retesteo, Alineación, Riesgo — debe pasar todas. Estrategia B (Extremos del Rango Exterior) es la disciplina de límite en papel/simulación: límite de 15m, envolvente, acuerdo 15m/5m/1m o ESPERA, objetivo el límite opuesto. A juzga la configuración; B espera en el extremo. Ninguna es una señal de mi parte." :
        "Strategy A (Six Gates) is the full attended framework: Location, Activity, Candle Close, Retest, Alignment, Risk — every gate must pass. Strategy B (Outer Range Extremes) is the paper/simulation boundary discipline: 15m boundary, engulfing, 15m/5m/1m agreement or WAIT, target the opposite boundary. A judges the setup; B waits at the extreme. Neither is a signal from me." };
    if (cmp && /ema/.test(q) && /vwap/.test(q))
      return { label: "VERIFIED", topic: "vwap", text: es ?
        "EMA sigue el precio con peso exponencial (tendencia/ritmo); VWAP sigue dónde se negoció el volumen hoy desde su ancla de sesión (quién está cómodo). EMA responde «¿hacia dónde fluye?»; VWAP responde «¿quién va ganando?». Ambos son contexto de apoyo — deciden límite, confirmación, acuerdo y riesgo. Módulos 3 y 4." :
        "EMA follows price with exponential weight (trend/rhythm); VWAP follows where volume actually traded today from its session anchor (who is comfortable). EMA answers \"which way is it flowing?\"; VWAP answers \"who is winning?\". Both are supporting context — boundary, confirmation, agreement and risk decide. Modules 3 and 4." };
    if (cmp && /(dom|depth|profundidad)/.test(q) && /(bubble|burbuja|big trade)/.test(q))
      return { label: "UNVERIFIABLE", topic: "dom", text: es ?
        "DOM es intención en reposo (órdenes esperando, se pueden retirar); burbujas son operaciones grandes ya ejecutadas (tamaño que sí se negoció). Intención vs evidencia. Honesto: aquí no hay feed con licencia de ninguno de los dos — en el simulador son ilustraciones ESTIMADAS de enseñanza." :
        "DOM is resting intention (orders waiting, can be pulled); bubbles are big trades already executed (size that actually traded). Intention versus evidence. Honest label: no licensed feed for either here — in the simulator both are ESTIMATED teaching illustrations." };
    if (cmp && /(trend|tendencia)/.test(q) && /(range|rango)/.test(q))
      return { label: "VERIFIED", topic: "trend-range", text: es ?
        "Tendencia: máximos y mínimos avanzando en una dirección — los retrocesos son la historia. Rango: rotación entre piso y techo — los límites son la historia, y ahí espera la Estrategia B. Operar un rango como tendencia (perseguir el centro) es el error caro clásico. Módulo 5." :
        "Trend: highs and lows marching one direction — pullbacks are the story. Range: rotation between floor and ceiling — the boundaries are the story, and that is where Strategy B waits. Trading a range like a trend (chasing the middle) is the classic expensive mistake. Module 5." };
    if (/(beginner|principiante|simple words|palabras simples|like i'?m new|como si fuera nuevo|explain.*simple|explica.*simple)/.test(q)) {
      var knowB = knowledgeFor(q);
      var modB = q.match(/(?:module|modulo)\s*([1-8])/);
      if (modB) { var mb = MODULES[Number(modB[1]) - 1];
        return { label: "VERIFIED", topic: "curriculum", text: es ?
          "En simple, Módulo " + mb.n + " — " + mb.es + ": " + mb.topicEs + ". Una idea a la vez; cuando puedas explicarla en una frase, sigue al siguiente módulo." :
          "Simply put, Module " + mb.n + " — " + mb.en + ": " + mb.topicEn + ". One idea at a time; when you can explain it in one sentence, move to the next module." }; }
      if (knowB) return { label: knowB.label, topic: knowB.id, text: (es ? "En simple: " : "Simply put: ") +
        firstSentences(es ? knowB.es : knowB.en, 2, 300) +
        (es ? " Cuatro preguntas siempre: ¿dónde está el límite?, ¿hay confirmación?, ¿acuerdan las temporalidades?, ¿cabe el riesgo? Si una falla, ESPERA." :
              " Always four questions: where is the boundary, is there confirmation, do timeframes agree, does the risk fit? If one fails, WAIT.") };
      return { label: "VERIFIED", topic: "curriculum", text: es ?
        "En simple: M&Q te enseña a esperar en el límite de un rango, exigir confirmación y acuerdo de temporalidades, y arriesgar solo lo planificado — o ESPERAR. Empieza por el Módulo 1 y dime el tema que quieres en palabras simples." :
        "Simply put: M&Q teaches you to wait at a range boundary, require confirmation and timeframe agreement, and risk only what was planned — or WAIT. Start with Module 1 and name any topic you want in simple words." };
    }
    return null;
  }

  /* Natural conversation: topic follow-ups (chips are secondary — the
     student can always just talk or type), thread memory via
     ctx.lastTopic / ctx.history, clarifying questions instead of
     silence, and honest labels on every answer. */
  function topicFollowups(topic, lang, role) {
    var es = lang === "es";
    var byTopic = {
      vwap: es ? ["Dame un ejemplo de VWAP", "¿Por qué importa el ancla?", "Hazme una pregunta de VWAP", "¿Qué estudio después?"]
               : ["Give me a VWAP example", "Why does the anchor matter?", "Quiz me on VWAP", "What should I study next?"],
      ema: es ? ["Dame un ejemplo de EMA", "¿EMA 9 o EMA 21?", "Hazme una pregunta de EMA", "¿Qué estudio después?"]
              : ["Give me an EMA example", "EMA 9 or EMA 21?", "Quiz me on EMA", "What should I study next?"],
      rsi: es ? ["Dame un ejemplo de RSI", "Explica la divergencia otra vez", "Hazme una pregunta de RSI", "¿Qué estudio después?"]
              : ["Give me an RSI example", "Explain divergence again", "Quiz me on RSI", "What should I study next?"],
      sizing: es ? ["Dame un ejemplo de tamaño", "¿Cuántos contratos con $369?", "Hazme una pregunta de riesgo", "¿Qué estudio después?"]
                 : ["Give me a sizing example", "How many contracts with $369?", "Quiz me on risk", "What should I study next?"],
      journal: es ? ["¿Qué escribo en el diario?", "Dame un ejemplo de diario", "Hazme una pregunta del diario", "¿Qué estudio después?"]
                  : ["What do I write in the journal?", "Give me a journal example", "Quiz me on journaling", "What should I study next?"],
      enforcer: es ? ["Explica más a fondo", "¿Cuáles son las reglas de riesgo?", "Llévame al simulador", "¿Qué debo estudiar después?"]
                   : ["Explain more deeply", "What are the risk rules?", "Take me to the simulator", "What should I study next?"],
      curriculum: es ? ["El currículo", "Módulo 1", "Llévame al simulador", "¿Cuáles son las reglas de riesgo?"]
                     : ["The curriculum", "Module 1", "Take me to the simulator", "What are the risk rules?"],
      "strategy-b": es ? ["Dame un ejemplo", "¿Por qué estamos esperando?", "¿Cuáles son las reglas de riesgo?", "Hazme una pregunta"]
                       : ["Give me an example", "Why are we waiting here?", "What are the risk rules?", "Quiz me"],
      "strategy-a": es ? ["Explica más a fondo", "¿Qué es la Estrategia B?", "Hazme una pregunta", "¿Qué estudio después?"]
                       : ["Explain more deeply", "What is Strategy B?", "Quiz me", "What should I study next?"]
    };
    if (topic && byTopic[topic]) return byTopic[topic].slice();
    if (topic) return es ? ["Explica más a fondo", "Dame un ejemplo", "Hazme una pregunta", "¿Qué estudio después?"]
                          : ["Explain more deeply", "Give me an example", "Quiz me", "What should I study next?"];
    return T[lang].roleChips[role || "lesson"].slice();
  }
  function lastTeacherTextOf(ctx) {
    var h = ((ctx && ctx.history) || []).filter(function (x) { return x.role === "teacher"; });
    return h.length ? h[h.length - 1].text : null;
  }
  function answerQuestion(rawQ, ctx, lang) {
    ctx = ctx || {}; lang = lang === "es" ? "es" : "en";
    var q = norm(rawQ);
    /* Exact-intent flags: detail/structure only when actually asked. */
    ctx = Object.assign({}, ctx, {
      detail: wantsDetail(q) || /(explain more|explica mas|tell me more|cuentame mas)/.test(q),
      researchAsk: /(research:|investiga:|research\b|investiga\b)/.test(q),
      coachSteps: /(guide me|step by step|confirm,? wait|why are we waiting|guiame|paso a paso|confirmar,? esperar|por que estamos esperando)/.test(q)
    });
    if (/(example|ejemplo)/.test(q)) {
      var exTopic = (knowledgeFor(q) || {}).id || ctx.lastTopic;
      var examples = {
        vwap: lang === "es" ? "Ejemplo VWAP: sesión simulada, VWAP en 27,500 y precio en 27,560. El comprador promedio va ganando 60 puntos: contexto alcista, no permiso. Si el precio llega al límite superior del rango sin confirmación envolvente, la decisión sigue siendo ESPERA." :
          "VWAP example: simulated session, VWAP at 27,500 and price at 27,560. The average buyer is up 60 points: bullish context, not permission. If price reaches the upper range boundary without engulfing confirmation, the decision is still WAIT.",
        ema: lang === "es" ? "Ejemplo EMA: EMA 9 sobre EMA 21 y ambas subiendo = contexto de tendencia; planas y enredadas = rango, donde manda el límite. El cruce solo nunca es la configuración." :
          "EMA example: EMA 9 above EMA 21, both rising = trend context; flat and tangled = range, where the boundary rules. The cross alone is never the setup.",
        rsi: lang === "es" ? "Ejemplo RSI: precio hace un máximo más alto pero RSI baja de 68 a 61: divergencia, advertencia de impulso cansado. Exige confirmación extra; no es venta automática." :
          "RSI example: price makes a higher high but RSI falls from 68 to 61: divergence, a tiring-momentum warning. Require extra confirmation; it is not an automatic sell.",
        sizing: lang === "es" ? "Ejemplo de tamaño (costos de marcador, NO APROBADO, solo educación): stop de 15 puntos = $30 de riesgo de precio por MNQ antes de costos. Con la regla en papel de 1 MNQ y $369 máximo planificado, si el riesgo total no cabe, cero contratos: ESPERA." :
          "Sizing example (placeholder costs, NOT APPROVED, education only): a 15-point stop = $30 price risk per MNQ before costs. With the paper rule of 1 MNQ and $369 maximum planned, if total risk does not fit, zero contracts: WAIT.",
        journal: lang === "es" ? "Ejemplo de diario: «10:15, límite superior, sin envolvente, 15m/5m en conflicto, decisión ESPERA, riesgo $0. Proceso correcto.» Eso cuenta como progreso medible." :
          "Journal example: \"10:15, upper boundary, no engulfing, 15m/5m conflict, decision WAIT, risk $0. Correct process.\" That counts as measurable progress."
      };
      if (examples[exTopic])
        return frameAnswer({ text: examples[exTopic], label: "ESTIMATED", topic: exTopic, noOffer: true }, ctx.role, lang, ctx);
    }
    /* Follow-up memory: "explain more / example / why" reuses last topic. */
    if (/(explain more|more detail|explica mas|mas detalle)/.test(q) && ctx.lastTopic && !knowledgeFor(q)) {
      for (var i = 0; i < KNOWLEDGE.length; i++) if (KNOWLEDGE[i].id === ctx.lastTopic)
        return frameAnswer({ text: lang === "es" ? KNOWLEDGE[i].es : KNOWLEDGE[i].en, label: KNOWLEDGE[i].label, topic: KNOWLEDGE[i].id }, ctx.role, lang, ctx);
    }
    var esQ = lang === "es";
    if (/(speak spanish|habla espanol|en espanol|spanish please)/.test(q))
      return { text: "Claro, seguimos en español. Pregúntame lo que sea de la Universidad — te escucho manos libres.", action: "lang-es", role: ctx.role || "lesson", label: "VERIFIED" };
    if (/(speak english|habla ingles|en ingles|english please)/.test(q))
      return { text: "Of course, we continue in English. Ask me anything about the University — I am listening hands-free.", action: "lang-en", role: ctx.role || "lesson", label: "VERIFIED" };
    if (/(quiz me|test me|ask me a question|hazme una pregunta|examiname|preguntame)/.test(q)) {
      var quizTopic = (knowledgeFor(q) || {}).id || ctx.lastTopic || "vwap";
      if (/(strategy b|estrategia b)/.test(q)) quizTopic = "strategy-b";
      if (/(strategy a|estrategia a|six gates|seis puertas)/.test(q)) quizTopic = "strategy-a";
      var quizzes = {
        vwap: esQ ? "Pregunta: el precio está sobre el VWAP de sesión. ¿Eso es permiso para entrar, o solo contexto? Responde con tus palabras." :
                    "Quiz: price is above session VWAP. Is that permission to enter, or only context? Answer in your own words.",
        ema: esQ ? "Pregunta: la EMA 9 cruza sobre la EMA 21 en el centro del rango. ¿Configuración válida o ESPERA? ¿Por qué?" :
                   "Quiz: EMA 9 crosses above EMA 21 mid-range. Valid setup or WAIT? Why?",
        rsi: esQ ? "Pregunta: RSI marca 72 en una tendencia fuerte. ¿Vendes por eso solo? Explica." :
                   "Quiz: RSI reads 72 in a strong trend. Do you sell on that alone? Explain.",
        sizing: esQ ? "Pregunta: tu stop es de 20 puntos en MNQ. ¿Cuánto riesgo de precio es por contrato, antes de costos?" :
                      "Quiz: your MNQ stop is 20 points. How much price risk is that per contract, before costs?",
        journal: esQ ? "Pregunta: ¿qué registras después de una decisión de ESPERA, y por qué cuenta como progreso?" :
                       "Quiz: what do you journal after a WAIT decision, and why does it count as progress?",
        dom: esQ ? "Pregunta: ves 500 contratos en reposo en el DOM. ¿Eso garantiza un muro? ¿Por qué sí o no?" :
                   "Quiz: you see 500 contracts resting in the DOM. Does that guarantee a wall? Why or why not?",
        gamma: esQ ? "Pregunta: un panel muestra un número gamma sin datos, modelo ni hora. ¿Evidencia o interpretación?" :
                     "Quiz: a panel shows a gamma number with no data, model, or timestamp. Evidence or interpretation?",
        "strategy-b": esQ ? "Pregunta: precio en el centro del rango, sin envolvente. ¿Confirmar, esperar o rechazar? ¿Por qué?" :
                            "Quiz: price mid-range, no engulfing candle. Confirm, wait, or reject? Why?",
        "strategy-a": esQ ? "Pregunta: nombra las Seis Puertas en orden. ¿Qué pasa si una falla?" :
                            "Quiz: name the Six Gates in order. What happens if one fails?",
        bubbles: esQ ? "Pregunta: burbujas de compras grandes en el centro del rango. ¿Qué prueban y qué no prueban?" :
                       "Quiz: big buy bubbles mid-range. What do they prove, and what do they not prove?",
        session: esQ ? "Pregunta: ¿cuál es el ancla de sesión de VWAP en M&Q y por qué importa?" :
                       "Quiz: what is M&Q's VWAP session anchor, and why does it matter?",
        psychology: esQ ? "Pregunta: perdiste dos veces siguiendo las reglas. ¿Qué haces: venganza, tamaño doble, o diario y límite diario?" :
                          "Quiz: you lost twice following the rules. What next: revenge, double size, or journal and the daily limit?"
      };
      return frameAnswer({ text: quizzes[quizTopic] || quizzes.vwap, label: "VERIFIED", topic: quizTopic,
        noOffer: true, followups: esQ ? ["Solo contexto, nunca permiso", "Dame un ejemplo", "¿Qué estudio después?"]
                       : ["Only context, never permission", "Give me an example", "What should I study next?"] },
        ctx.role, lang, ctx);
    }
    if (/(only context|never permission|solo contexto|nunca permiso)/.test(q))
      return frameAnswer({ text: esQ ? "Correcto. VWAP, EMA y RSI son contexto de apoyo; deciden el límite, la confirmación, el acuerdo de temporalidades y el riesgo planificado — o ESPERA. Bien razonado." :
        "Correct. VWAP, EMA and RSI are supporting context; boundary, confirmation, timeframe agreement and planned risk decide — or WAIT. Well reasoned.",
        label: "VERIFIED", topic: "vwap", noOffer: true }, ctx.role, lang, ctx);
    if (/(simpler|more simple|like i am new|mas simple|como principiante|no entiendo)/.test(q)) {
      var simple = ctx.lastTopic && knowledgeFor(ctx.lastTopic);
      var base = simple ? (esQ ? simple.es : simple.en) : (lastTeacherTextOf(ctx) || "");
      return frameAnswer({ text: (esQ ? "En simple: " : "Simply put: ") +
        (base ? base.split(". ")[0] + ". " : "") +
        (esQ ? "Piensa en cuatro preguntas: ¿dónde está el límite?, ¿hay confirmación?, ¿acuerdan las temporalidades?, ¿cabe el riesgo? Si una falla, ESPERA." :
               "Think of four questions: where is the boundary, is there confirmation, do timeframes agree, does the risk fit? If one fails, WAIT."),
        label: "VERIFIED", topic: ctx.lastTopic || null, noOffer: true }, ctx.role, lang, ctx);
    }
    if (/(continue|keep going|and then|sigue|continua|y luego)/.test(q) && !/(next lesson|siguiente leccion|study next|estudiar despues)/.test(q)) {
      if (ctx.lastTopic) {
        for (var ci = 0; ci < KNOWLEDGE.length; ci++) if (KNOWLEDGE[ci].id === ctx.lastTopic)
          return frameAnswer({ text: (esQ ? "Seguimos con el mismo tema: " : "Continuing the same topic: ") +
            firstSentences(esQ ? KNOWLEDGE[ci].es : KNOWLEDGE[ci].en, 1, 220),
            label: KNOWLEDGE[ci].label, topic: KNOWLEDGE[ci].id }, ctx.role, lang, ctx);
      }
      if (ctx.lastFull) return frameAnswer({ text: esQ ? "Seguimos donde íbamos." : "Continuing where we left off.",
        label: "AI INTERPRETATION" }, ctx.role, lang, ctx);
      return frameAnswer({ text: esQ ? "Claro. ¿Seguimos con el currículo, un módulo por número, o el simulador?" :
        "Of course. Shall we continue with the curriculum, a module by number, or the simulator?",
        label: "AI INTERPRETATION", noOffer: true,
        followups: esQ ? ["El currículo", "Módulo 3", "Llévame al simulador"] : ["The curriculum", "Module 3", "Take me to the simulator"] },
        ctx.role, lang, ctx);
    }
    /* "More detail" with no named topic expands the LAST answer only. */
    if (ctx.detail && ctx.lastFull && !knowledgeFor(q) &&
        /(more|mas|detail|detalle|deeply|a fondo|expand|amplia)/.test(q) &&
        !/(module|modulo|curriculum|curriculo|enforcer|ejecutor|simulator|simulador)/.test(q)) {
      return frameAnswer({ text: ctx.lastFull, label: ctx.lastLabel || "VERIFIED",
        topic: ctx.lastTopic || null }, ctx.role, lang, ctx);
    }
    if (/^(that|it|this|eso|esto|ese|esa|y eso|and that|what about (it|that))\??[.!]?$/.test(q.trim()) && !ctx.lastTopic)
      return frameAnswer({ text: esQ ? "Quiero responderte bien: ¿te refieres a una lección, a un indicador (EMA, VWAP, RSI) o al simulador? Dime cuál y te explico al instante." :
        "I want to answer you well: do you mean a lesson, an indicator (EMA, VWAP, RSI), or the simulator? Tell me which and I will explain right away.",
        label: "AI INTERPRETATION", noOffer: true,
        followups: esQ ? ["Explica VWAP a fondo", "El currículo", "Llévame al simulador"] : ["Explain VWAP deeply", "The curriculum", "Take me to the simulator"] },
        ctx.role, lang, ctx);
    if (/^(stop|para|detente|silencio)[.!]?$/.test(q.trim()))
      return { text: lang === "es" ? "Detenido. Escribe o presiona mi foto cuando quieras seguir." : "Stopped. Type or press my picture when you want to continue.", action: "stop", role: ctx.role || "lesson" };
    if (/(slower|mas lento|despacio)/.test(q))
      return { text: lang === "es" ? "Más lento. Repito la última respuesta despacio." : "Slower. Repeating the last answer slowly.", action: "slower", role: ctx.role || "lesson" };
    if (/(hands.?free|manos libres)/.test(q))
      return { text: lang === "es" ? "Despierto y escuchando manos libres. Presiona mi foto otra vez o di «para» para dormir." : "Awake and listening hands-free. Press my picture again or say \"stop\" to sleep.", action: "handsfree", role: ctx.role || "lesson" };
    var open = answerOpen(rawQ, ctx, lang);
    if (open) return frameAnswer(open, ctx.role, lang, ctx);
    return frameAnswer(answerCore(rawQ, ctx, lang), ctx.role, lang, ctx);
  }
  /* ---- Expanded local knowledge (beyond Phase I basics, EN/ES) ----
     label: VERIFIED = published curriculum / contract math;
     ESTIMATED = interpretation of supplied/simulated context;
     DELAYED = data known to lag real time (state the delay, never call
     it live); PROPOSED = a setting/idea not approved for use;
     UNVERIFIABLE = needs a licensed live feed or data we do not have;
     AI INTERPRETATION = the Teacher's reading of context, not evidence. */
  var KNOWLEDGE = [
    { id: "delayed-feed", label: "DELAYED", re: /(delayed|delay|lagging|stale (data|tape|feed)|retraso|demora|datos viejos)/,
      en: "DELAYED means the data lags real time. A delayed tape can teach structure, but it cannot confirm a live entry: state the measured delay, never call delayed data live, and WAIT when freshness cannot be proven. In this University the tape is simulated, so treat every price here as teaching data, not a market quote.",
      es: "RETRASADO significa que los datos van detrás del tiempo real. Una cinta retrasada puede enseñar estructura, pero no puede confirmar una entrada en vivo: declara el retraso medido, nunca llames en vivo a un dato retrasado, y ESPERA cuando no se pueda probar la frescura. En esta Universidad la cinta es simulada, así que trata cada precio aquí como dato didáctico, no como cotización del mercado." },
    { id: "proposed-settings", label: "PROPOSED", re: /(proposed|proposal|edge zone|min(imum)? range|propuesto|propuesta|zona de borde|rango minimo)/,
      en: "PROPOSED means an idea or setting that is NOT APPROVED for use yet — for example placeholder costs, an edge-zone width, or a minimum-range filter. Study it, journal it in simulation, but do not trade on it until the founder approves it and it is labeled VERIFIED. Education only.",
      es: "PROPUESTO significa una idea o ajuste que aún NO ESTÁ APROBADO para uso — por ejemplo costos de marcador, un ancho de zona de borde o un filtro de rango mínimo. Estúdialo, regístralo en simulación, pero no operes con él hasta que el fundador lo apruebe y se etiquete VERIFICADO. Solo educación." },
    { id: "ai-interpretation", label: "AI INTERPRETATION", re: /(your opinion|what do you think|interpretation|interpretacion|que opinas|tu opinion)/,
      en: "AI INTERPRETATION is my reading of the context you described — it is not evidence and not a signal. Evidence is what the chart and rules show; interpretation is one possible story about it. State both separately, name what would prove the story wrong, and let the gates decide: boundary, confirmation, agreement, planned risk — or WAIT.",
      es: "INTERPRETACIÓN IA es mi lectura del contexto que describiste — no es evidencia ni una señal. La evidencia es lo que muestran el gráfico y las reglas; la interpretación es una historia posible sobre eso. Declara ambas por separado, nombra qué probaría que la historia es falsa, y deja que decidan las compuertas: límite, confirmación, acuerdo, riesgo planificado — o ESPERA." },
    { id: "vwap", label: "VERIFIED", re: /(\bvwap\b|volume weighted|precio promedio ponderado)/,
      en: "VWAP is the volume-weighted average price: where the average contract actually traded, not just where price visited. M&Q teaches the 9:30 AM-4:00 PM ET session anchor; a different anchor gives a different line, so always state your anchor. Above VWAP, buyers who traded today are on average in profit; below it, they are underwater — that is context about who is comfortable, never permission to enter. In Strategy B, VWAP is supporting evidence only: boundary plus engulfing confirmation plus 15m/5m/1m agreement decide, or WAIT. Module 4.",
      es: "VWAP es el precio promedio ponderado por volumen: dónde se negoció en promedio cada contrato, no solo dónde visitó el precio. M&Q enseña el ancla de la sesión 9:30 AM-4:00 PM ET; otro ancla da otra línea, así que declara siempre tu ancla. Sobre VWAP, los compradores de hoy están en promedio en ganancia; debajo, están bajo el agua — eso es contexto de quién está cómodo, nunca permiso para entrar. En la Estrategia B, VWAP es solo apoyo: deciden el límite, la confirmación envolvente y el acuerdo 15m/5m/1m, o ESPERA. Módulo 4." },
    { id: "ema", label: "VERIFIED", re: /(\bema\b|exponential moving|media movil exponencial|moving average)/,
      en: "EMA is an exponentially weighted moving average — recent closes count more, which is why EMA 9 reacts faster than EMA 21, and EMA 200 describes the long trend, not today's entry. Stacked, sloping EMAs describe trend context; flat, tangled EMAs describe a range, where boundary discipline matters more. An EMA cross alone is not a setup and never overrides a missing boundary or confirmation. Module 3.",
      es: "EMA es una media móvil ponderada exponencialmente — los cierres recientes pesan más, por eso la EMA 9 reacciona más rápido que la EMA 21, y la EMA 200 describe la tendencia larga, no la entrada de hoy. EMAs ordenadas e inclinadas describen contexto de tendencia; EMAs planas y enredadas describen un rango, donde manda la disciplina del límite. Un cruce de EMA solo no es una configuración y nunca reemplaza un límite o una confirmación que falta. Módulo 3." },
    { id: "rsi", label: "VERIFIED", re: /(\brsi\b|relative strength|divergence|divergencia)/,
      en: "RSI 14 measures momentum on a 0-100 scale: how strong recent gains are versus recent losses. Divergence — price makes a new extreme, RSI does not — is a warning that momentum is tiring, and in M&Q it is Gate 5 evidence requiring extra confirmation, never an automatic rejection and never an entry by itself. In a strong trend RSI can stay 'overbought' for hours; the number describes momentum, it does not schedule reversals. Module 4.",
      es: "RSI 14 mide el impulso en una escala 0-100: qué tan fuertes son las ganancias recientes contra las pérdidas recientes. La divergencia — el precio hace un nuevo extremo, RSI no — es una advertencia de que el impulso se cansa, y en M&Q es evidencia de la Puerta 5 que exige confirmación extra, nunca un rechazo automático ni una entrada por sí sola. En una tendencia fuerte RSI puede quedarse 'sobrecomprado' por horas; el número describe impulso, no programa reversiones. Módulo 4." },
    { id: "dom", label: "UNVERIFIABLE", re: /(dom|depth of market|order book|profundidad|libro de ordenes|liquidity|liquidez)/,
      en: "DOM (depth of market) shows resting limit orders at each price — bids below, offers above. Large resting size can act like a wall, but orders can be pulled before price arrives, so displayed depth is intention, not a promise. Honest label: this University has no licensed live depth feed, so I cannot show you true DOM here; any depth shown in our simulator is ESTIMATED teaching data, not real orders. Learn the concept, journal what you observe in simulation, and never size a trade on depth you cannot verify.",
      es: "El DOM (profundidad de mercado) muestra órdenes límite en reposo en cada precio — compras abajo, ventas arriba. Un tamaño grande en reposo puede actuar como muro, pero las órdenes se pueden retirar antes de que llegue el precio, así que la profundidad mostrada es intención, no promesa. Etiqueta honesta: esta Universidad no tiene un feed en vivo con licencia de profundidad, así que no puedo mostrarte DOM real aquí; cualquier profundidad en nuestro simulador es dato didáctico ESTIMADO, no órdenes reales. Aprende el concepto, registra lo que observes en simulación y nunca dimensionas una operación sobre profundidad que no puedas verificar." },
    { id: "bubbles", label: "UNVERIFIABLE", re: /(bubble|burbuja|big trade|operaciones grandes|order flow|flujo de ordenes|tape|footprint)/,
      en: "Bubbles / big-trade prints mark unusually large executed trades on the chart — evidence that size actually traded at a price, unlike DOM which only shows resting intention. A cluster of large buys at a range boundary can support a confirmation story; the same prints mid-range prove little. Honest label: true big-trade data needs a licensed feed this University does not have, so bubble displays here are ESTIMATED teaching illustrations. Evidence first, interpretation second, and never a buy/sell instruction from me.",
      es: "Las burbujas / operaciones grandes marcan operaciones ejecutadas inusualmente grandes en el gráfico — evidencia de que tamaño real se negoció a un precio, a diferencia del DOM que solo muestra intención en reposo. Un grupo de compras grandes en el límite del rango puede apoyar una historia de confirmación; las mismas impresiones en el centro prueban poco. Etiqueta honesta: los datos reales de operaciones grandes necesitan un feed con licencia que esta Universidad no tiene, así que las burbujas aquí son ilustraciones didácticas ESTIMADAS. Evidencia primero, interpretación después, y nunca una instrucción de compra/venta de mi parte." },
    { id: "gamma", label: "UNVERIFIABLE", re: /(gamma|dealer|options exposure|exposicion de opciones)/,
      en: "Gamma exposure describes how options dealers may hedge as price moves, which can dampen or amplify ranges. It is a real concept, but computing it needs options-chain data and a model with assumptions. Honest label: UNVERIFIABLE here — we have no licensed options feed and I will not present a gamma number as fact. If a dashboard panel shows gamma, ask: what data, what model, what timestamp? Until those are answered, treat it as interpretation, not evidence.",
      es: "La exposición gamma describe cómo los dealers de opciones podrían cubrirse cuando se mueve el precio, lo que puede amortiguar o amplificar rangos. Es un concepto real, pero calcularlo necesita datos de la cadena de opciones y un modelo con supuestos. Etiqueta honesta: NO VERIFICABLE aquí — no tenemos feed de opciones con licencia y no presentaré un número gamma como hecho. Si un panel muestra gamma, pregunta: ¿qué datos, qué modelo, qué hora? Hasta responder eso, trátalo como interpretación, no evidencia." },
    { id: "volume", label: "VERIFIED", re: /(volume|volumen|participation|participacion)/,
      en: "Volume is participation: how many contracts actually changed hands. A breakout on expanding volume has more agreement behind it than one on thin volume; a boundary rejection with a volume climax tells a different story than a quiet drift. Volume confirms or questions a move — it does not choose direction by itself. Compare volume to the same time of day, because the open and close are naturally busier than midday.",
      es: "El volumen es participación: cuántos contratos cambiaron de manos en realidad. Una ruptura con volumen creciente tiene más acuerdo detrás que una con volumen débil; un rechazo en el límite con clímax de volumen cuenta otra historia que una deriva tranquila. El volumen confirma o cuestiona un movimiento — no elige dirección por sí solo. Compara el volumen con la misma hora del día, porque la apertura y el cierre son naturalmente más activos que el mediodía." },
    { id: "sizing", label: "VERIFIED", re: /(position sizing|tamano de posicion|how many contracts|cuantos contratos|size my|dimensionar)/,
      en: "Here the answer is exactly 1 MNQ with $369 maximum planned risk. Position sizing is division, not courage: contracts = risk budget divided by per-contract risk, rounded DOWN. Per-contract risk = stop distance in points x $2 per point (MNQ) plus estimated fees and slippage. Example with placeholder costs — NOT APPROVED, education only: a 15-point stop is $30 of price risk per MNQ contract before costs. Paper rules here: exactly 1 MNQ, $369 maximum planned risk including costs, $600 daily paper limit. If the math says zero contracts, the answer is WAIT — never widen the stop to make it fit. Module 6.",
      es: "Aquí la respuesta es exactamente 1 MNQ con $369 de riesgo máximo planificado. El tamaño de posición es división, no valentía: contratos = presupuesto de riesgo dividido entre riesgo por contrato, redondeado hacia ABAJO. Riesgo por contrato = distancia del stop en puntos x $2 por punto (MNQ) más comisiones y deslizamiento estimados. Ejemplo con costos de marcador — NO APROBADO, solo educación: un stop de 15 puntos es $30 de riesgo de precio por contrato MNQ antes de costos. Reglas en papel aquí: exactamente 1 MNQ, $369 de riesgo máximo planificado incluyendo costos, $600 de límite diario en papel. Si la matemática dice cero contratos, la respuesta es ESPERAR — nunca amplíes el stop para que quepa. Módulo 6." },
    { id: "journal", label: "VERIFIED", re: /(journal|diario|log my|registrar|review my trades|revisar mis operaciones)/,
      en: "Journal every decision — entries, WAITs, and rejects — with the evidence you saw, the rule you applied, planned risk, and what actually happened. Review by process, not by outcome: a rule-following loss is good execution; a rule-breaking win is a warning. Track rule-following rate separately from profit; the journal is where discipline becomes evidence you can measure. Modules 7 and 8.",
      es: "Registra cada decisión — entradas, ESPERA y rechazos — con la evidencia que viste, la regla que aplicaste, el riesgo planificado y lo que pasó en realidad. Revisa por proceso, no por resultado: una pérdida siguiendo las reglas es buena ejecución; una ganancia rompiendo reglas es una advertencia. Mide el cumplimiento de reglas separado de la ganancia; el diario es donde la disciplina se vuelve evidencia medible. Módulos 7 y 8." },
    { id: "psychology", label: "VERIFIED", re: /(revenge|venganza|fomo|tilt|overtrad|sobreoper|chasing|perseguir|fear|miedo|greed|codicia|psychology|psicologia|emotion|emocion)/,
      en: "The expensive emotions have names: FOMO buys the move you missed, revenge trading tries to win back a loss immediately, and overtrading turns boredom into commissions. The M&Q answer is procedural, not motivational: predefine risk, journal the decision including WAITs, and stop at the daily paper limit. A disciplined WAIT is a successful decision. We do not chase burning candles. Module 7.",
      es: "Las emociones caras tienen nombre: el FOMO compra el movimiento que perdiste, operar por venganza intenta recuperar una pérdida de inmediato, y sobreoperar convierte el aburrimiento en comisiones. La respuesta M&Q es procedimental, no motivacional: predefine el riesgo, registra la decisión incluyendo los ESPERA, y detente en el límite diario en papel. Un ESPERA disciplinado es una decisión exitosa. No perseguimos velas encendidas. Módulo 7." },
    { id: "session", label: "VERIFIED", re: /(session|sesion|market hours|horario|when.*(open|trade)|cuando.*(abre|operar)|overnight|globex)/,
      en: "MNQ trades nearly around the clock on CME Globex with a daily pause, but M&Q teaching anchors to the 9:30 AM-4:00 PM ET cash session, when volume and VWAP meaning are strongest. Thin overnight hours move on less participation, so the same pattern carries weaker evidence. Paper practice here follows session discipline: planned entries only inside the session window, flat by the close. Always verify current exchange hours before relying on them.",
      es: "MNQ opera casi todo el día en CME Globex con una pausa diaria, pero la enseñanza M&Q se ancla a la sesión 9:30 AM-4:00 PM ET, cuando el volumen y el significado de VWAP son más fuertes. Las horas nocturnas delgadas se mueven con menos participación, así que el mismo patrón lleva evidencia más débil. La práctica en papel aquí sigue disciplina de sesión: entradas planificadas solo dentro de la ventana de sesión, plano al cierre. Verifica siempre el horario actual de la bolsa antes de confiar en él." },

    { id: "join", label: "VERIFIED", re: /(how.*(join|enroll|sign up|start)|join|enroll|sign up|inscrib|unirme|registr|como empiezo|how do i start)/,
      en: "Start free, in order: open Phase I Module 1, work each module and its knowledge check, then practice in Training Mode simulation. No subscription and no broker account are needed for University education. Tell me 'module 1' or 'take me to the simulator' and I will guide you.",
      es: "Empieza gratis y en orden: abre el Módulo 1 de la Fase I, trabaja cada módulo y su evaluación, y luego practica en la simulación del Modo de Entrenamiento. No necesitas suscripción ni cuenta de bróker para la educación de la Universidad. Dime «módulo 1» o «llévame al simulador» y te guío." },
    { id: "certificate", label: "UNVERIFIABLE", re: /(certificate|certification|diploma|certificado|certificacion|accredit)/,
      en: "Honest label: I have no verified information that M&Q University issues an accredited certificate today, so I will not promise one. What is verifiable here is the curriculum, knowledge checks, simulation practice and your journal — knowledge is the legacy. For anything official, ask the founder through the University contact channels.",
      es: "Etiqueta honesta: no tengo información verificada de que M&Q University emita hoy un certificado acreditado, así que no prometo uno. Lo verificable aquí es el currículo, las evaluaciones, la práctica en simulación y tu diario — el conocimiento es el legado. Para algo oficial, pregunta al fundador por los canales de contacto de la Universidad." },
    { id: "margin-leverage", label: "VERIFIED", re: /(margin|margen|leverage|apalancamiento|notional|nocional)/,
      en: "Margin is the deposit a broker requires to hold a position — it is not the contract price and not your risk. Your risk is defined by stop distance times contract size: MNQ is $2 per point, so a 20-point stop is $40 of price risk per contract before costs. Leverage magnifies both directions, which is why Module 1 and Module 6 come before any strategy. Simulation only here.",
      es: "El margen es el depósito que un bróker exige para mantener una posición — no es el precio del contrato ni tu riesgo. Tu riesgo lo define la distancia del stop por el tamaño del contrato: MNQ es $2 por punto, así que un stop de 20 puntos es $40 de riesgo de precio por contrato antes de costos. El apalancamiento magnifica en ambas direcciones, por eso el Módulo 1 y el 6 van antes que cualquier estrategia. Aquí solo simulación." },
    { id: "trend-range", label: "VERIFIED", re: /(trend|tendencia|range market|mercado en rango|pullback|retroceso|volatility|volatilidad)/,
      en: "Trend means swing highs and lows marching one direction; range means price rotating between a floor and a ceiling. Strategy B is a range-boundary discipline: wait at the 15-minute boundary, require engulfing confirmation and timeframe agreement, or WAIT. A pullback is a temporary move against the trend — where it stops (higher low or lower high) is the evidence, not the pullback itself. Volatility only says how far price travels; it never says which direction.",
      es: "Tendencia significa máximos y mínimos swing avanzando en una dirección; rango significa precio rotando entre un piso y un techo. La Estrategia B es disciplina de límite de rango: espera en el límite de 15 minutos, exige confirmación envolvente y acuerdo de temporalidades, o ESPERA. Un retroceso es un movimiento temporal contra la tendencia — dónde se detiene (mínimo más alto o máximo más bajo) es la evidencia, no el retroceso en sí. La volatilidad solo dice cuánto viaja el precio; nunca dice la dirección." },
    { id: "prop-eval", label: "UNVERIFIABLE", re: /(prop firm|prop-firm|evaluation|evaluacion|apex|funded account|cuenta fondeada)/,
      en: "Honest label: prop-firm rules differ by firm and change, and I cannot verify any firm's current terms from this page — always get the firm's written rules before paying anything. What M&Q teaches here is simulation discipline: planned risk, journaling, and WAIT as a valid decision. The Teacher never trades, never automates, and never gives signals; any evaluation is the student's own manual responsibility.",
      es: "Etiqueta honesta: las reglas de las prop firms difieren por firma y cambian, y no puedo verificar los términos actuales de ninguna firma desde esta página — consigue siempre las reglas por escrito antes de pagar algo. Lo que M&Q enseña aquí es disciplina en simulación: riesgo planificado, diario y ESPERA como decisión válida. El Maestro nunca opera, nunca automatiza y nunca da señales; cualquier evaluación es responsabilidad manual del estudiante." },
    { id: "studio-surfaces", label: "VERIFIED", re: /(teacher studio|estudio del maestro|learning center|centro de aprendizaje|risk lab|laboratorio de riesgo|morning brief|resumen de la manana)/,
      en: "Your University surfaces: Phase I modules (the curriculum), the Learning Center (lessons, simulator, Risk Lab), the 3D Teacher Studio (spoken lessons), and Training Mode (simulated Command Center classroom where you press Confirm, Wait, or Reject). I stay with you in the corner tile on every page — one tap wakes me, I greet you, and I listen hands-free.",
      es: "Tus superficies de la Universidad: los módulos de la Fase I (el currículo), el Centro de Aprendizaje (lecciones, simulador, Laboratorio de Riesgo), el Estudio del Maestro 3D (lecciones habladas) y el Modo de Entrenamiento (aula simulada del Command Center donde presionas Confirmar, Esperar o Rechazar). Yo sigo contigo en el cuadro de la esquina en cada página — un toque me despierta, te saludo y escucho manos libres." },
    { id: "confirm-wait-reject", label: "VERIFIED", re: /(confirm.*wait.*reject|confirmar.*esperar.*rechazar|decision framework|marco de decision)/,
      en: "Confirm / Wait / Reject is the decision framework: CONFIRM only at a range boundary with engulfing confirmation, 15m/5m/1m agreement, and planned risk inside the cap. WAIT when a piece is missing — mid-range, no confirmation, conflicting timeframes. REJECT when the move is over-extended or chasing would break discipline. You press the decision; I coach the reasoning. Journal all three.",
      es: "Confirmar / Esperar / Rechazar es el marco de decisión: CONFIRMA solo en el límite del rango con confirmación envolvente, acuerdo 15m/5m/1m y riesgo planificado dentro del límite. ESPERA cuando falta una pieza — centro del rango, sin confirmación, temporalidades en conflicto. RECHAZA cuando el movimiento está sobreextendido o perseguir rompería la disciplina. Tú presionas la decisión; yo guío el razonamiento. Registra las tres." }
    ,
    { id: "tick-point", label: "VERIFIED", re: /(what is a tick|que es un tick|tick value|valor del tick|point value|valor del punto|how much.*point|cuanto.*punto)/,
      en: "MNQ math, Module 1: one point = $2 per contract. The minimum tick is 0.25 points, worth $0.50 per contract. So 10 points = $20, 50 points = $100, before fees and slippage. NQ is ten times MNQ ($20 per point); ES/MES is the other honest 10-to-1 pair. Know your dollar-per-point before any strategy.",
      es: "Matemática MNQ, Módulo 1: un punto = $2 por contrato. El tick mínimo es 0.25 puntos, vale $0.50 por contrato. Así, 10 puntos = $20 y 50 puntos = $100, antes de comisiones y deslizamiento. NQ es diez veces MNQ ($20 por punto); ES/MES es el otro par honesto 10-a-1. Conoce tu dólar por punto antes que cualquier estrategia." },
    { id: "slippage-fees", label: "VERIFIED", re: /(slippage|deslizamiento|commission|comision|fees|costos de operacion)/,
      en: "Slippage is the gap between the price you expected and the price you actually got — fast markets widen it. Commissions and exchange fees are charged per contract, per side. That is why the $369 paper cap includes estimated fees and slippage: planned risk is stop distance plus costs, never the stop alone. Placeholder cost numbers are PROPOSED, not approved, until the founder ratifies them.",
      es: "El deslizamiento es la brecha entre el precio que esperabas y el que realmente obtuviste — los mercados rápidos la ensanchan. Las comisiones y tarifas se cobran por contrato y por lado. Por eso el límite en papel de $369 incluye comisiones y deslizamiento estimados: el riesgo planificado es distancia del stop más costos, nunca el stop solo. Los costos de marcador son PROPUESTOS, no aprobados, hasta que el fundador los ratifique." },
    { id: "stop-target", label: "VERIFIED", re: /(stop loss|stop-loss|take profit|take-profit|que es el stop|what is a stop|target|objetivo de ganancia)/,
      en: "A stop is your pre-decided exit if the idea is wrong; a target is where the idea has paid what the structure offered — in Strategy B, the opposite 15-minute range boundary. Both are decided BEFORE entry, from structure, and the stop is never widened to make risk fit. If the distance to the stop breaks the $369 cap, the trade does not exist: WAIT. Module 6.",
      es: "Un stop es tu salida predecidida si la idea es incorrecta; un objetivo es donde la idea pagó lo que la estructura ofrecía — en la Estrategia B, el límite opuesto del rango de 15 minutos. Ambos se deciden ANTES de entrar, desde la estructura, y el stop nunca se amplía para que el riesgo quepa. Si la distancia al stop rompe el límite de $369, la operación no existe: ESPERA. Módulo 6." },
    { id: "long-short", label: "VERIFIED", re: /(long vs short|largo vs corto|what is long|que es largo|going long|going short|posicion larga|posicion corta)/,
      en: "Long means you profit if price rises; short means you profit if price falls — futures allow both because you trade a contract, not shares you must own. Direction is the last question, not the first: boundary, confirmation, agreement and planned risk decide whether either side is even allowed. Simulation only here.",
      es: "Largo significa que ganas si el precio sube; corto, que ganas si baja — los futuros permiten ambos porque operas un contrato, no acciones que debas poseer. La dirección es la última pregunta, no la primera: límite, confirmación, acuerdo y riesgo planificado deciden si algún lado está permitido. Aquí solo simulación." },
    { id: "bid-ask", label: "VERIFIED", re: /(\bbid\b|\bask\b|\bspread\b|oferta y demanda|precio de compra y venta)/,
      en: "The bid is the highest price a buyer currently offers; the ask is the lowest price a seller currently accepts; the spread is the gap between them. You generally buy at the ask and sell at the bid, so a wide spread is an instant cost — one more reason thin hours and fast news demand extra caution.",
      es: "El bid es el precio más alto que un comprador ofrece ahora; el ask es el precio más bajo que un vendedor acepta ahora; el spread es la brecha entre ambos. En general compras al ask y vendes al bid, así que un spread ancho es un costo instantáneo — una razón más para exigir cautela extra en horas delgadas y noticias rápidas." },
    { id: "order-types", label: "VERIFIED", re: /(limit order|market order|stop order|orden limite|orden de mercado|orden stop|order types|tipos de orden)/,
      en: "Order types, plainly: a market order executes now at the best available price (speed, no price control); a limit order executes only at your price or better (price control, may never fill); a stop order becomes a market order once price touches your trigger — that is how most protective stops work. In simulation, practice which order matches your plan before you need it live. Education only.",
      es: "Tipos de orden, en simple: una orden de mercado se ejecuta ahora al mejor precio disponible (rapidez, sin control de precio); una orden límite se ejecuta solo a tu precio o mejor (control de precio, puede nunca llenarse); una orden stop se convierte en orden de mercado cuando el precio toca tu gatillo — así funcionan la mayoría de los stops protectores. En simulación, practica qué orden corresponde a tu plan antes de necesitarla en vivo. Solo educación." },
    { id: "expiry-roll", label: "VERIFIED", re: /(expir|vencimiento|rollover|roll over|contract month|mes del contrato|front month)/,
      en: "Futures contracts expire on a set date; most traders roll to the next contract month before expiry, which is why charts use continuous symbols like MNQ1! that stitch contracts together. A roll can shift displayed prices slightly, so an old level drawn on a stitched chart deserves a fresh check. Module 1 covers the contract families.",
      es: "Los contratos de futuros vencen en una fecha fija; la mayoría rueda al siguiente mes antes del vencimiento, por eso los gráficos usan símbolos continuos como MNQ1! que cosen contratos. Un roll puede desplazar ligeramente los precios mostrados, así que un nivel viejo en un gráfico cosido merece revisión fresca. El Módulo 1 cubre las familias de contratos." },
    { id: "drawdown-expectancy", label: "VERIFIED", re: /(drawdown|win rate|tasa de acierto|expectancy|expectativa|r multiple|multiplo r|backtest|prueba historica)/,
      en: "Win rate alone proves nothing: expectancy = (win rate x average win) minus (loss rate x average loss), measured in R — multiples of your planned risk. Drawdown is the peak-to-trough fall of your equity; surviving it is a sizing question, not a courage question. Backtests describe the past with hindsight built in, so M&Q trusts journaled simulation process first. Modules 6-8.",
      es: "La tasa de acierto sola no prueba nada: expectativa = (acierto x ganancia media) menos (pérdida x pérdida media), medida en R — múltiplos de tu riesgo planificado. El drawdown es la caída desde el pico hasta el valle de tu capital; sobrevivirlo es cuestión de tamaño, no de valentía. Los backtests describen el pasado con ventaja de retrospectiva, por eso M&Q confía primero en el proceso de simulación registrado. Módulos 6-8." },
    { id: "candle-parts", label: "VERIFIED", re: /(wick|mecha|doji|hammer|martillo|candle body|cuerpo de la vela|pin bar)/,
      en: "A doji is a candle with a tiny body: indecision. The body shows where price opened and closed; wicks show how far it traveled and got rejected. A long wick at a range boundary is rejection evidence; the same wick mid-range is mostly noise. Shape plus location plus confirmation — never shape alone. Module 2.",
      es: "Un doji es una vela de cuerpo diminuto: indecisión. El cuerpo muestra dónde abrió y cerró el precio; las mechas muestran hasta dónde viajó y fue rechazado. Una mecha larga en el límite del rango es evidencia de rechazo; la misma mecha en el centro es mayormente ruido. Forma más ubicación más confirmación — nunca la forma sola. Módulo 2." },
    { id: "news-events", label: "VERIFIED", re: /(fomc|\bcpi\b|inflation report|noticias|news event|\bfed\b|powell|jobs report|nonfarm|empleo)/,
      en: "Scheduled news — FOMC decisions, CPI inflation, jobs reports — can move MNQ violently in seconds and widen spreads and slippage. The disciplined student move is procedural: know the calendar, expect the range to break or fake, and let WAIT be the default around releases. I have no live news feed here, so verify event times from an official calendar. Education only.",
      es: "Las noticias programadas — decisiones del FOMC, inflación CPI, reportes de empleo — pueden mover MNQ violentamente en segundos y ensanchar spreads y deslizamiento. El movimiento disciplinado es procedimental: conoce el calendario, espera que el rango se rompa o finja, y deja ESPERA como defecto alrededor de los anuncios. No tengo feed de noticias en vivo aquí, así que verifica los horarios en un calendario oficial. Solo educación." },
    { id: "opening-range", label: "VERIFIED", re: /(opening range|rango de apertura|premarket|premercado|first 15|primeros 15)/,
      en: "The opening range is the high-low box of the first minutes after the 9:30 AM ET open; many M&Q exercises mark the 15-minute range because its boundaries become the locations Strategy B waits at. A boundary is a location to demand confirmation, not a line that owes you a bounce. Module 5.",
      es: "El rango de apertura es la caja máximo-mínimo de los primeros minutos tras la apertura 9:30 AM ET; muchos ejercicios M&Q marcan el rango de 15 minutos porque sus límites se vuelven las ubicaciones donde espera la Estrategia B. Un límite es una ubicación para exigir confirmación, no una línea que te debe un rebote. Módulo 5." },
    { id: "correlation", label: "VERIFIED", re: /(correlat|es and mnq|es y mnq|divergence between|divergencia entre|ten to one|10.to.1|diez a uno)/,
      en: "MNQ (Nasdaq-100 micro) and ES (S&P 500) usually move together, so when one makes a new extreme and the other refuses, that divergence is Gate 5 alignment evidence — a warning requiring extra confirmation, not an automatic rejection. The only honest 10-to-1 size comparisons are NQ/MNQ and ES/MES; comparing MNQ dollars to ES dollars directly is a category error. Module 1.",
      es: "MNQ (micro del Nasdaq-100) y ES (S&P 500) suelen moverse juntos, así que cuando uno hace un nuevo extremo y el otro se niega, esa divergencia es evidencia de alineación de la Puerta 5 — una advertencia que exige confirmación extra, no un rechazo automático. Las únicas comparaciones honestas 10-a-1 son NQ/MNQ y ES/MES; comparar dólares MNQ con dólares ES directamente es un error de categoría. Módulo 1." },
    { id: "losing-streak", label: "VERIFIED", re: /(losing streak|racha perdedora|keep losing|sigo perdiendo|chasing|persiguiendo|persigo|revenge|venganza)/,
      en: "A losing streak is data, not a verdict on you. Procedure: stop at the daily paper limit, journal every decision including the WAITs you skipped, and shrink to simulation review until rule-following — not profit — is back to standard. Chasing and revenge entries are the streak getting expensive. We do not chase burning candles. Module 7.",
      es: "Una racha perdedora es dato, no un veredicto sobre ti. Procedimiento: detente en el límite diario en papel, registra cada decisión incluyendo los ESPERA que saltaste, y reduce a revisión en simulación hasta que el cumplimiento de reglas — no la ganancia — vuelva al estándar. Perseguir y entrar por venganza es la racha encareciéndose. No perseguimos velas encendidas. Módulo 7." },
    { id: "timeframes", label: "VERIFIED", re: /(timeframe|temporalidad|15m|5m|1m|which chart|que grafico)/,
      en: "Timeframes are zoom levels of the same auction. M&Q reads three: 15m for the range and its boundaries (location), 5m for the developing story, 1m for confirmation detail. Strategy B requires 15m/5m/1m agreement or WAIT — a beautiful 1m candle against the 15m location is still a no. Modules 2 and 5.",
      es: "Las temporalidades son niveles de zoom de la misma subasta. M&Q lee tres: 15m para el rango y sus límites (ubicación), 5m para la historia en desarrollo, 1m para el detalle de confirmación. La Estrategia B exige acuerdo 15m/5m/1m o ESPERA — una vela 1m hermosa contra la ubicación 15m sigue siendo un no. Módulos 2 y 5." },
    { id: "options-greeks", label: "UNVERIFIABLE", re: /(greeks|griegas|delta|theta|options hedging|cobertura con opciones)/,
      en: "Options greeks (delta, gamma, theta, vega) measure how an option's price reacts to underlying price, time and volatility; dealers hedge those exposures in futures, which is the gamma story. Honest label: UNVERIFIABLE numbers here — no licensed options feed in this University, so I teach the concept, never a live greek value. For MNQ students the takeaway is evidence discipline: ask for data, model and timestamp.",
      es: "Las griegas de opciones (delta, gamma, theta, vega) miden cómo reacciona el precio de una opción al precio subyacente, el tiempo y la volatilidad; los dealers cubren esas exposiciones en futuros, que es la historia gamma. Etiqueta honesta: números NO VERIFICABLES aquí — sin feed de opciones con licencia en esta Universidad, enseño el concepto, nunca un valor griego en vivo. Para el estudiante MNQ la lección es disciplina de evidencia: pide datos, modelo y hora." },
    { id: "training-howto", label: "VERIFIED", re: /(how does training|como funciona el (modo de )?entrenamiento|how do i practice|como practico|training mode work|simulator work|funciona el simulador|how to use the simulator|como uso el simulador)/,
      en: "Training Mode is the simulated Command Center classroom: open it, press my picture to wake me, and work each exercise by pressing Confirm, Wait, or Reject yourself — I coach the reasoning by voice, you press every decision. Journal the why after each exercise, including WAITs. Say 'take me to the simulator' and I will bring you there. Simulation only, no broker, no signals.",
      es: "El Modo de Entrenamiento es el aula simulada del Command Center: ábrelo, presiona mi foto para despertarme, y trabaja cada ejercicio presionando tú Confirmar, Esperar o Rechazar — yo guío el razonamiento por voz, tú presionas cada decisión. Registra el porqué después de cada ejercicio, incluyendo los ESPERA. Di «llévame al simulador» y te llevo. Solo simulación, sin bróker, sin señales." }

  ];
  function knowledgeFor(q) {
    for (var i = 0; i < KNOWLEDGE.length; i++) if (KNOWLEDGE[i].re.test(q)) return KNOWLEDGE[i];
    return null;
  }
  var LABELS = ["VERIFIED", "ESTIMATED", "DELAYED", "PROPOSED", "UNVERIFIABLE", "AI INTERPRETATION"];
  function labelText(label, es) {
    if (label === "ESTIMATED") return es ? "ESTIMADO" : "ESTIMATED";
    if (label === "DELAYED") return es ? "RETRASADO" : "DELAYED";
    if (label === "PROPOSED") return es ? "PROPUESTO" : "PROPOSED";
    if (label === "UNVERIFIABLE") return es ? "NO VERIFICABLE" : "UNVERIFIABLE";
    if (label === "AI INTERPRETATION") return es ? "INTERPRETACIÓN IA" : "AI INTERPRETATION";
    return es ? "VERIFICADO" : "VERIFIED";
  }
  /* Concise direct answer: first sentences only, hard cap. The full
     text stays available as r.full for an on-request expansion. */
  function firstSentences(text, maxSentences, maxChars) {
    var parts = String(text || "").replace(/\s+/g, " ").trim()
      .split(/(?<=[.!?…])\s+/).filter(Boolean);
    var out = "";
    for (var i = 0; i < parts.length && i < (maxSentences || 2); i++) {
      if (out && (out + " " + parts[i]).length > (maxChars || 340)) break;
      out = out ? out + " " + parts[i] : parts[i];
      if (out.length >= 170) break;
    }
    if (!out && parts.length) out = parts[0];
    if (out.length > (maxChars || 340)) out = out.slice(0, (maxChars || 340) - 1).trim() + "…";
    return out;
  }
  function followupOffer(es, detail) {
    return detail ?
      (es ? "¿Quieres un ejemplo o una pregunta de práctica?" : "Want an example, or a practice question?") :
      (es ? "¿Quieres un ejemplo o la lección a fondo?" : "Want an example, or the deeper lesson?");
  }
  /* Role framing, tuned Dec 20: direct answer first and concise by
     default; LESSON/COACH/RESEARCH structure appears only when the
     student asked for it (detail / research / step-by-step guide).
     Every answer carries r.spoken (short spoken summary for TTS +
     lip-sync) and r.full (expansion source). Guardrails stay plain. */
  function frameAnswer(r, role, lang, ctx) {
    var es = lang === "es";
    ctx = ctx || {};
    r = r || {}; role = ["lesson", "coach", "research"].indexOf(role) >= 0 ? role : "lesson";
    r.role = role; r.label = r.label || "VERIFIED";
    var full = String(r.text || "");
    r.full = full;
    var detail = !!ctx.detail;
    var direct = (detail || r.keepFull) ? full : firstSentences(full, 3, 360);
    var offer = r.noOffer ? "" : " " + followupOffer(es, detail);
    var spokenBase = r.spoken || firstSentences(direct, 2, 205);
    r.spoken = spokenBase + (r.noOffer ? "" : " " + followupOffer(es, detail));
    if (r.plain || /never give signals|nunca doy señales|No profit promises|Sin promesas de ganancias|scripted fallback mode|modo guiado \(scripted/.test(full)) {
      r.text = direct + (r.noOffer ? "" : offer);
      if (!r.followups) r.followups = topicFollowups(r.topic, lang, role);
      return r;
    }
    if ((role === "research" && detail) || ctx.researchAsk) {
      r.text = (es ? "INVESTIGA · " : "RESEARCH · ") + labelText(r.label, es) + "\n" +
        (es ? "Evidencia: " : "Evidence: ") + full + "\n" +
        (es ? "Interpretación IA: contexto, no instrucción; la ejecución pertenece a EL EJECUTOR (THE ENFORCER). " :
              "AI interpretation: context, not an instruction; execution belongs to THE ENFORCER, never the Teacher. ") +
        (es ? "Riesgo: sin evidencia verificable, ESPERAR. " :
              "Risk: without verifiable evidence, WAIT. ") +
        (es ? "Diario: registra evidencia, etiqueta y decisión." :
              "Journal: log the evidence, the label, and your decision.") + offer;
      r.spoken = (es ? "Investigación, " : "Research, ") + labelText(r.label, es).toLowerCase() + ". " +
        spokenBase + (r.noOffer ? "" : " " + followupOffer(es, true));
    } else if (role === "coach" && ctx.coachSteps) {
      var hasCtx = ctx && ctx.scenario;
      r.text = (es ? "GUÍA · " + labelText(r.label, es) + " · Paso 1: marca los límites del rango de 15m. Paso 2: ¿hay confirmación envolvente en el límite? Paso 3: ¿acuerdan 15m/5m/1m? Paso 4: riesgo planificado dentro del límite, o ESPERA. " :
                    "COACH · " + labelText(r.label, es) + " · Step 1: mark the 15m range boundaries. Step 2: engulfing confirmation at the boundary? Step 3: do 15m/5m/1m agree? Step 4: planned risk inside the cap, or WAIT. ") +
        (hasCtx ? "" : (es ? "Sin contexto del simulador no invento el gráfico: abre el ejercicio o descríbeme lo que ves. " :
                            "Without simulator context I will not invent the chart: open the exercise or describe what you see. ")) +
        direct + (es ? " Tú presionas Confirmar, Esperar o Rechazar — yo nunca opero por ti." :
                       " You press Confirm, Wait, or Reject — I never trade for you.") + offer;
      r.spoken = spokenBase + (es ? " Tú presionas la decisión." : " You press the decision.") +
        (r.noOffer ? "" : " " + followupOffer(es, detail));
    } else {
      var prefix = role === "research" ? (es ? "INVESTIGA · " : "RESEARCH · ") :
                   role === "coach" ? (es ? "GUÍA · " : "COACH · ") :
                                      (es ? "LECCIÓN · " : "LESSON · ");
      r.text = prefix + labelText(r.label, es) + " — " + direct +
        (detail && role === "lesson" ?
          (es ? " Compruébate: ¿puedes explicarlo en una frase y decir qué evidencia lo confirmaría?" :
                " Check yourself: can you explain it in one sentence and name the evidence that would confirm it?") : "") +
        offer;
    }
    if (!r.followups) {
      r.followups = topicFollowups(r.topic, lang, role);
      if (!detail && r.followups.indexOf(es ? "Explica más a fondo" : "Explain more deeply") < 0)
        r.followups = [es ? "Explica más a fondo" : "Explain more deeply"].concat(r.followups).slice(0, 4);
    }
    return r;
  }

  /* ---- Voice out + lip-sync (browser TTS; honest fallback) ----
     No-cost, on-device: device TTS voices only, no keys, no network.
     Audibility fixes (Dec 20, founder: "no voice"):
       1. Never cancel()+speak() in the same tick — Android Chrome
          swallows that utterance. Cancel only when actually speaking,
          then wait a beat before queueing.
       2. volume is always 1; rate/pitch stay in a natural band.
       3. Voices load async: cache + voiceschanged + timed refreshes;
          pick a same-language voice (male teacher preferred) but
          audibility beats gender — a wrong-language voice is never
          forced, and no voice means u.lang lets the device choose.
       4. Silent-failure watchdog + onerror retry once with the device
          default voice; after that, an honest on-screen fallback —
          never silent.
       5. Autoplay unlock: speech attempted before any user gesture is
          queued (not dropped) and flushed on the first tap/keypress,
          with a visible "tap to enable voice" status meanwhile.
       6. Long answers are chunked (<=180 chars) and a keep-alive
          resume() defeats Chrome's long-utterance pause bug.
     Lip-sync: a feathered jaw layer (the teacher's own photo, mouth/
     chin region) + a soft mouth-opening shade, driven per word.
     Word timing comes from utterance boundary events when the device
     reports them; otherwise an honest word-timed estimate from the
     text and rate. Visemes: closed for m/b/p, wide for e/i, round
     for o/u, open for a. Idle / listening / thinking / speaking are
     distinct face states. This is an estimate, labeled as such. */
  function chunkSpeechText(text, max) {
    max = max || 180;
    var sentences = String(text || "").replace(/\s+/g, " ").trim()
      .split(/(?<=[.!?…])\s+/).filter(Boolean);
    var chunks = [];
    sentences.forEach(function (s) {
      while (s.length > max) {
        var cut = s.lastIndexOf(", ", max);
        if (cut < max * 0.4) cut = s.lastIndexOf("; ", max);
        if (cut < max * 0.4) cut = s.lastIndexOf(" ", max);
        if (cut <= 0) cut = max;
        chunks.push(s.slice(0, cut + 1).trim());
        s = s.slice(cut + 1).trim();
      }
      if (s) chunks.push(s);
    });
    return chunks.filter(Boolean);
  }
  function pickVoiceFrom(voices, lang) {
    lang = lang === "es" ? "es" : "en";
    var male = ["david", "christopher", "eric", "guy", "jorge", "raul", "pablo",
      "diego", "carlos", "daniel", "alex", "fred", "male", "masculino", "hombre"];
    var female = ["zira", "aria", "jenny", "samantha", "paulina", "lucia",
      "sabina", "maria", "helena", "female", "femenina", "mujer",
      "google espanol", "google us english"];
    var best = null, bs = -1e9;
    (voices || []).forEach(function (v) {
      if (!v || !v.lang || v.lang.toLowerCase().indexOf(lang) !== 0) return;
      var s = 0, n = norm(v.name + " " + (v.voiceURI || ""));
      male.forEach(function (h) { if (n.indexOf(h) >= 0) s += 90; });
      female.forEach(function (h) { if (n.indexOf(h) >= 0) s -= 110; });
      var vl = v.lang.toLowerCase();
      if (lang === "es" && (vl === "es-mx" || vl === "es-us")) s += 25;
      if (lang === "en" && vl === "en-us") s += 25;
      if (v.localService) s += 8;
      if (v.default) s += 4;
      if (s > bs) { bs = s; best = v; }
    });
    return best;
  }
  function visemeForWord(word) {
    var w = norm(word).replace(/[^a-z]/g, "");
    if (!w) return { open: 0, width: 0.9, round: 0 };
    if (/^[mbp]/.test(w)) return { open: 0.07, width: 0.82, round: 0 };
    var dom = null, i, ch;
    for (i = 0; i < w.length; i++) { ch = w[i]; if ("aeiou".indexOf(ch) >= 0) { dom = ch; break; } }
    if (!dom) return { open: 0.35, width: 0.95, round: 0 };
    if (dom === "a") return { open: 1, width: 0.95, round: 0 };
    if (dom === "e") return { open: 0.58, width: 1.12, round: 0 };
    if (dom === "i") return { open: 0.42, width: 1.18, round: 0 };
    if (dom === "o") return { open: 0.68, width: 0.58, round: 1 };
    return { open: 0.46, width: 0.48, round: 1 };
  }
  function wordSchedule(text, rate) {
    rate = rate || 1;
    var words = [], re = /\S+/g, m, t = 0;
    while ((m = re.exec(String(text || ""))) !== null) {
      var w = m[0];
      var ms = Math.min(540, Math.max(175, 135 + w.replace(/[^A-Za-zÀ-ÿ]/g, "").length * 40)) / rate;
      words.push({ word: w, index: m.index, start: t, ms: ms, viseme: visemeForWord(w) });
      t += ms;
      if (/[,;:]$/.test(w)) t += 130 / rate;
      if (/[.!?…]$/.test(w)) t += 270 / rate;
    }
    return { words: words, total: t };
  }

  var statusEl = null, rootEl = null;
  function setStatus(s) { if (statusEl) statusEl.textContent = s; }

  /* Lip-sync faces: every attached teacher photo on the page. */
  var lipFaces = [];
  var lip = { raf: 0, seq: 0, words: [], total: 0, t0: 0, rate: 1,
    boundary: false, cur: -1, wordT0: 0, open: 0, width: 1, round: 0,
    state: "idle", text: "" };
  function lipRender(open, width, round) {
    lipFaces.forEach(function (f) {
      f.jaw.style.transform = "translateY(" + (open * 2.3).toFixed(2) +
        "%) scaleY(" + (1 + open * 0.045).toFixed(3) + ")";
      f.mouth.style.opacity = (open * 0.52).toFixed(3);
      f.mouth.style.transform = "translate(-50%,-50%) scale(" +
        (width * (1 - round * 0.38)).toFixed(3) + "," + (0.22 + open).toFixed(3) + ")";
    });
  }
  function setLipState(s) {
    lip.state = s;
    lipFaces.forEach(function (f) {
      f.wrap.dataset.face = s;
      f.wrap.classList.toggle("mq-speaking", s === "speaking");
      f.wrap.classList.toggle("mq-listening", s === "listening");
      f.wrap.classList.toggle("mq-thinking", s === "thinking");
    });
    if (s !== "speaking") { lip.open = 0; lipRender(0, 1, 0); }
  }
  function lipAttach(img, mx, my) {
    if (!img || img.dataset.mqLip || typeof document === "undefined") return null;
    img.dataset.mqLip = "1";
    var wrap = document.createElement("div");
    wrap.className = "mq-lipwrap";
    wrap.dataset.face = lip.state;
    img.parentNode.insertBefore(wrap, img);
    wrap.appendChild(img);
    img.style.animation = "none";
    var jaw = document.createElement("img");
    jaw.className = "mq-jaw"; jaw.alt = ""; jaw.setAttribute("aria-hidden", "true");
    jaw.src = img.currentSrc || img.src;
    var mask = "radial-gradient(ellipse 28% 17% at " + mx + "% " + (my + 3) +
      "%, #000 58%, transparent 98%)";
    jaw.style.webkitMaskImage = mask; jaw.style.maskImage = mask;
    jaw.style.transformOrigin = mx + "% " + (my - 8) + "%";
    var mouth = document.createElement("div");
    mouth.className = "mq-mouth"; mouth.setAttribute("aria-hidden", "true");
    mouth.style.left = mx + "%"; mouth.style.top = my + "%";
    wrap.appendChild(jaw); wrap.appendChild(mouth);
    var face = { wrap: wrap, img: img, jaw: jaw, mouth: mouth, mx: mx, my: my };
    lipFaces.push(face);
    lipRender(lip.open, lip.width, lip.round);
    return face;
  }
  function lipTick(seq) {
    if (seq !== lip.seq) return;
    var now = performance.now(), target = { open: 0, width: 1, round: 0 };
    if (lip.words.length) {
      var idx, prog;
      if (lip.boundary && lip.cur >= 0) {
        idx = lip.cur;
        prog = Math.min(1, (now - lip.wordT0) / Math.max(120, lip.words[idx].ms));
      } else {
        var el = now - lip.t0;
        if (el > lip.total + 200) { lip.t0 = now; el = 0; }
        idx = -1;
        for (var i = 0; i < lip.words.length; i++) {
          if (el >= lip.words[i].start && el <= lip.words[i].start + lip.words[i].ms) { idx = i; break; }
        }
        prog = idx >= 0 ? (el - lip.words[idx].start) / lip.words[idx].ms : 0;
      }
      if (idx >= 0) {
        var v = lip.words[idx].viseme;
        var env = 0.38 + 0.62 * Math.sin(Math.PI * Math.min(1, Math.max(0, prog)));
        target = { open: v.open * env, width: v.width, round: v.round };
      }
    }
    lip.open += (target.open - lip.open) * 0.42;
    lip.width += (target.width - lip.width) * 0.34;
    lip.round += (target.round - lip.round) * 0.34;
    lipRender(lip.open, lip.width, lip.round);
    lip.raf = requestAnimationFrame(function () { lipTick(seq); });
  }
  function lipStart(text, rate) {
    lip.seq++;
    var sched = wordSchedule(text, rate || 1);
    lip.words = sched.words; lip.total = sched.total;
    lip.rate = rate || 1; lip.text = String(text || "");
    lip.boundary = false; lip.cur = -1; lip.t0 = performance.now();
    setLipState("speaking");
    if (lip.raf) cancelAnimationFrame(lip.raf);
    var seq = lip.seq;
    lip.raf = requestAnimationFrame(function () { lipTick(seq); });
  }
  function lipBoundary(charIndex) {
    if (!lip.words.length || typeof charIndex !== "number") return;
    var idx = -1;
    for (var i = 0; i < lip.words.length; i++) {
      if (lip.words[i].index <= charIndex) idx = i; else break;
    }
    if (idx >= 0 && idx !== lip.cur) {
      lip.cur = idx; lip.boundary = true; lip.wordT0 = performance.now();
    }
  }
  function lipStop() {
    lip.seq++;
    if (lip.raf) cancelAnimationFrame(lip.raf);
    lip.raf = 0; lip.words = []; lip.cur = -1; lip.boundary = false;
    lip.open = 0; lipRender(0, 1, 0);
    if (lip.state === "speaking") setLipState("idle");
  }
  function setFace(face) {
    setLipState(face);
    if (!rootEl) return;
    rootEl.dataset.face = face;
    rootEl.classList.toggle("speaking", face === "speaking");
    rootEl.classList.toggle("listening", face === "listening");
    rootEl.classList.toggle("thinking", face === "thinking");
    var b = rootEl.querySelector(".badge");
    if (b) b.textContent = t().face + " · " + (face === "listening" ? t().listening : face === "speaking" ? t().speaking : face === "thinking" ? t().thinking : t().idle);
  }

  /* Robust device-TTS speaker shared by every Teacher surface. */
  var voiceCache = [], voiceUnlocked = false, pendingSpeak = null;
  var speakSeq = 0, keepAliveTimer = null;
  function refreshVoices() {
    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window)
        voiceCache = window.speechSynthesis.getVoices() || [];
    } catch (e) { voiceCache = []; }
    return voiceCache;
  }
  function pickVoiceFor(lang) {
    return pickVoiceFrom(voiceCache.length ? voiceCache : refreshVoices(), lang);
  }
  function pickVoice() { return pickVoiceFor(state.lang); }
  function clearKeepAlive() {
    if (keepAliveTimer) { clearInterval(keepAliveTimer); keepAliveTimer = null; }
  }
  function speakCore(text, opts) {
    opts = opts || {};
    var lang = opts.lang === "es" ? "es" : (opts.lang === "en" ? "en" : state.lang);
    if (opts.muted) return false;
    if (typeof window === "undefined" || !("speechSynthesis" in window) ||
        typeof SpeechSynthesisUtterance === "undefined") {
      if (opts.onError) opts.onError("unsupported");
      return false;
    }
    var chunks = chunkSpeechText(text, 180);
    if (!chunks.length) return false;
    var ua = (typeof navigator !== "undefined" && navigator.userActivation) || null;
    if (!voiceUnlocked && ua && !ua.hasBeenActive) {
      pendingSpeak = { text: text, opts: opts };
      if (opts.onBlocked) opts.onBlocked();
      return false;
    }
    voiceUnlocked = true;
    var synth = window.speechSynthesis;
    var seq = ++speakSeq;
    clearKeepAlive();
    var wasSpeaking = synth.speaking || synth.pending;
    if (wasSpeaking) { try { synth.cancel(); } catch (e) {} }
    try { if (synth.paused) synth.resume(); } catch (e) {}
    var rate = Math.min(1.15, Math.max(0.55, opts.rate || (lang === "es" ? 0.92 : 0.95)));
    var pitch = opts.pitch || 0.86;
    var retried = false;
    function queue(usePickedVoice) {
      if (seq !== speakSeq) return;
      var picked = usePickedVoice ? pickVoiceFor(lang) : null;
      var started = false, watchdog = null;
      chunks.forEach(function (chunk, idx) {
        var u = new SpeechSynthesisUtterance(chunk);
        u.volume = 1; u.rate = rate; u.pitch = pitch;
        if (picked) { u.voice = picked; u.lang = picked.lang; }
        else u.lang = lang === "es" ? "es-MX" : "en-US";
        u.onstart = function () {
          if (seq !== speakSeq) return;
          started = true; voiceUnlocked = true;
          if (watchdog) { clearTimeout(watchdog); watchdog = null; }
          lipStart(chunk, rate);
          if (opts.onStart) opts.onStart(picked, chunk, idx);
        };
        u.onboundary = function (ev) {
          if (seq === speakSeq && ev && typeof ev.charIndex === "number")
            lipBoundary(ev.charIndex);
        };
        u.onend = function () {
          if (seq !== speakSeq || idx !== chunks.length - 1) return;
          clearKeepAlive(); lipStop();
          if (opts.onEnd) opts.onEnd();
        };
        u.onerror = function (ev) {
          if (seq !== speakSeq) return;
          var err = ev && ev.error ? String(ev.error) : "";
          if (err === "interrupted" || err === "canceled" || err === "cancelled") return;
          if (!started && !retried) {
            retried = true;
            try { synth.cancel(); } catch (e) {}
            setTimeout(function () { queue(false); }, 80);
            return;
          }
          clearKeepAlive(); lipStop();
          if (opts.onError) opts.onError(err || "error");
        };
        try { synth.speak(u); } catch (e) {
          if (!started && !retried) {
            retried = true;
            setTimeout(function () { queue(false); }, 80);
          } else if (opts.onError) opts.onError("speak-failed");
        }
      });
      keepAliveTimer = setInterval(function () {
        if (seq !== speakSeq) { clearKeepAlive(); return; }
        try { if (synth.paused) synth.resume(); } catch (e) {}
      }, 8000);
      watchdog = setTimeout(function () {
        if (seq !== speakSeq || started) return;
        if (synth.speaking || synth.pending) return;
        if (!retried) {
          retried = true;
          try { synth.cancel(); } catch (e) {}
          setTimeout(function () { queue(false); }, 80);
        } else {
          clearKeepAlive(); lipStop();
          if (opts.onError) opts.onError("silent");
        }
      }, 1700);
    }
    if (wasSpeaking) setTimeout(function () { queue(true); }, 80);
    else queue(true);
    return true;
  }
  function speak(text, opts) {
    opts = opts || {};
    if (state.muted && !opts.force) {
      setStatus(t().mutedNote);
      return false;
    }
    var userOnStart = opts.onStart, userOnEnd = opts.onEnd,
        userOnError = opts.onError, userOnBlocked = opts.onBlocked;
    return speakCore(text, {
      lang: state.lang,
      rate: (state.lang === "es" ? 0.92 : 0.95) * (state.rate || 1),
      pitch: 0.86,
      onStart: function (voice) {
        setStatus(t().speaking + (voice ? " · " + voice.name : ""));
        setFace("speaking");
        if (userOnStart) userOnStart(voice);
      },
      onEnd: function () {
        setStatus(t().idle); setFace("idle");
        if (userOnEnd) userOnEnd();
        else if (state.handsFree && !state.muted && window.__mqTeacherListen)
          setTimeout(window.__mqTeacherListen, 350);
      },
      onBlocked: function () {
        setStatus(t().voiceTap);
        if (userOnBlocked) userOnBlocked();
      },
      onError: function (err) {
        setStatus(t().voiceNone); setFace("idle");
        if (userOnError) userOnError(err);
        else if (state.handsFree && !state.muted && window.__mqTeacherListen)
          setTimeout(window.__mqTeacherListen, 600);
      }
    });
  }
  function stopSpeaking() {
    speakSeq++; pendingSpeak = null; clearKeepAlive();
    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window)
        window.speechSynthesis.cancel();
    } catch (e) {}
    lipStop();
    setFace("idle");
    setStatus(t().idle);
  }
  if (typeof window !== "undefined" && typeof document !== "undefined") {
    refreshVoices();
    if ("speechSynthesis" in window) {
      try {
        if (typeof window.speechSynthesis.addEventListener === "function")
          window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
      } catch (e) {}
      setTimeout(refreshVoices, 300);
      setTimeout(refreshVoices, 1200);
    }
    var unlockOnGesture = function () {
      var was = voiceUnlocked;
      voiceUnlocked = true;
      refreshVoices();
      try {
        if ("speechSynthesis" in window && window.speechSynthesis.paused)
          window.speechSynthesis.resume();
      } catch (e) {}
      if (!was && pendingSpeak) {
        var p = pendingSpeak; pendingSpeak = null;
        speakCore(p.text, p.opts);
      }
    };
    document.addEventListener("pointerdown", unlockOnGesture, true);
    document.addEventListener("keydown", unlockOnGesture, true);
    window.MQTeacherVoice = {
      speak: speakCore, stop: stopSpeaking,
      lipStart: lipStart, lipStop: lipStop, lipBoundary: lipBoundary,
      setState: setLipState, attach: lipAttach,
      refreshVoices: refreshVoices, pickVoiceFor: pickVoiceFor,
      isUnlocked: function () { return voiceUnlocked; },
      chunkSpeechText: chunkSpeechText, version: "lipsync-voice-dec20"
    };
  }

  /* ---- Floating tile UI (~1.5in corner avatar, sway, draggable) ---- */
  function build() {
    if (document.getElementById("mq-teacher")) return;
    var base = (document.currentScript && document.currentScript.src || "").replace(/assets\/teacher-widget\.js.*$/, "");
    state.awake = false; state.handsFree = false; /* one tap wakes, every session */
    state.page = detectPageContext(location.pathname + location.search);
    if (state.page.langHint) state.lang = state.page.langHint;
    var css = document.createElement("style");
    css.textContent =
      "#mq-teacher{position:fixed;right:14px;bottom:14px;z-index:9999;font-family:Georgia,serif;color:#f2efe6}" +
      "#mq-teacher .tile{width:144px;height:144px;border-radius:50%;overflow:hidden;border:3px solid #d4af37;box-shadow:0 8px 28px #000a;cursor:grab;background:#121216;position:relative}" +
      "#mq-teacher .tile img{width:100%;height:100%;object-fit:cover;object-position:top center;display:block}" +
      "#mq-teacher .badge{position:absolute;left:50%;transform:translateX(-50%);bottom:6px;background:#000c;color:#f0d27a;font-size:10px;padding:2px 8px;border-radius:99px;white-space:nowrap}" +
      "#mq-teacher .panel{display:none;width:min(360px,92vw);max-height:82vh;overflow:auto;background:#121216;border:1px solid #d4af37;border-radius:14px;padding:12px;margin-bottom:10px;box-shadow:0 12px 36px #000c}" +
      "#mq-teacher.open .panel{display:block}" +
      "#mq-teacher.min .tile{width:64px;height:64px}" +
      "#mq-teacher button{background:#d4af37;color:#111;border:0;border-radius:8px;padding:8px 11px;font-weight:700;cursor:pointer;margin:3px}" +
      "#mq-teacher button.ghost{background:transparent;color:#f0d27a;border:1px solid #d4af37}" +
      "#mq-teacher button.chip{background:#1c1c22;color:#f2efe6;border:1px solid #555;font-weight:400;font-size:.82rem;padding:6px 9px;border-radius:99px}" +
      "#mq-teacher button:focus-visible,#mq-teacher input:focus-visible,#mq-teacher .tile:focus-visible,[data-mq-press]:focus-visible{outline:3px solid #fff;outline-offset:2px}" +
      "#mq-teacher.awake .tile{border-color:#7fd4ff;box-shadow:0 8px 32px #7fd4ff88}[data-mq-press]{cursor:pointer}" +
      "#mq-teacher input{width:100%;box-sizing:border-box;background:#0a0a0c;color:#fff;border:1px solid #444;border-radius:8px;padding:10px;margin:6px 0}" +
      "#mq-teacher .mode{font-size:11px;letter-spacing:.06em;color:#f0d27a}" +
      "#mq-teacher .ctx{font-size:12px;color:#cfc9b8;margin:4px 0}" +
      "#mq-teacher .log{max-height:200px;overflow:auto;font-size:.92rem;margin:8px 0}" +
      "@keyframes mqTeacherSway{0%,100%{transform:translate(-3px,0) rotate(-1.1deg) scale(1.05)}50%{transform:translate(3px,-2px) rotate(1.1deg) scale(1.05)}}" +
      "#mq-teacher .tile img{transform-origin:50% 85%;animation:mqTeacherSway 7s ease-in-out infinite;will-change:transform}" +
      "#mq-teacher.speaking .tile{border-color:#ffe9a8;box-shadow:0 8px 32px #d4af3788}" +
      "#mq-teacher.speaking .tile img{animation-duration:3.2s}" +
      "#mq-teacher.listening .tile{border-color:#7fd4ff;box-shadow:0 8px 32px #7fd4ff88}" +
      "#mq-teacher.thinking .tile{border-color:#c9a2ff;box-shadow:0 8px 32px #c9a2ff66}" +
      "#mq-teacher.thinking .tile img{filter:brightness(.92)}" +
      "#mq-teacher .tabs{display:flex;gap:4px;margin:6px 0}#mq-teacher .tabs button{flex:1;background:#1c1c22;color:#f2efe6;border:1px solid #555}" +
      "#mq-teacher .tabs button[aria-selected=true]{background:#d4af37;color:#111;border-color:#d4af37}" +
      "#mq-teacher .roleDesc{font-size:12px;color:#cfc9b8;margin:2px 0 6px}" +
      "#mq-teacher video{width:100%;max-height:150px;object-fit:cover;border-radius:10px;background:#000}" +
      "#mq-teacher button[aria-pressed=true]{background:#7fd4ff;color:#111}" +
      "@media (prefers-reduced-motion:reduce){#mq-teacher .tile img{animation:none!important;transform:none}}" +
      "#mq-teacher .log p{margin:.4em 0}@media(max-width:480px){#mq-teacher .tile{width:112px;height:112px}}" +
      /* Lip-sync layers on every Teacher photo (floating, training,
         studio, platform). Jaw = teacher's own mouth/chin region,
         feather-masked; mouth = soft opening shade. */
      ".mq-lipwrap{position:relative;overflow:hidden;transform-origin:50% 85%;animation:mqLipSway 7s ease-in-out infinite;will-change:transform}" +
      "@keyframes mqLipSway{0%,100%{transform:translate(-3px,0) rotate(-1.1deg) scale(1.03)}50%{transform:translate(3px,-2px) rotate(1.1deg) scale(1.03)}}" +
      ".mq-lipwrap>img{display:block;width:100%;height:100%;object-fit:cover;object-position:top center}" +
      ".mq-lipwrap .mq-jaw{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top center;pointer-events:none;will-change:transform}" +
      ".mq-lipwrap .mq-mouth{position:absolute;width:17%;height:7.5%;border-radius:50%;pointer-events:none;opacity:0;mix-blend-mode:multiply;background:radial-gradient(ellipse at center,rgba(74,22,18,.92) 0%,rgba(96,34,28,.55) 55%,transparent 78%);transform:translate(-50%,-50%) scale(1,.22)}" +
      ".mq-lipwrap.mq-speaking{animation-duration:3.4s}" +
      ".mq-lipwrap.mq-listening{filter:brightness(1.07) saturate(1.12)}" +
      ".mq-lipwrap.mq-thinking{filter:brightness(.93) saturate(.92)}" +
      "#mq-teacher .tile .mq-lipwrap{position:absolute;inset:0}" +
      "#mq-teacher .badge{bottom:2px;font-size:9px;opacity:.94;z-index:3}" +
      "#avatarRow .mq-lipwrap>img{width:100%!important;height:100%!important;border:0!important;box-shadow:none!important;animation:none!important}" +
      "#mqSim .teacher-rail .mq-lipwrap>img{width:100%!important;height:100%!important;margin:0!important;border:0!important;animation:none!important}" +
      "#avatarRow .mq-lipwrap{width:144px;height:144px;flex:0 0 144px;border-radius:50%;border:3px solid var(--acc,#d4af37);box-shadow:0 16px 44px rgba(0,0,0,.6)}" +
      "@media(max-width:560px){#avatarRow .mq-lipwrap{width:104px;height:104px;flex-basis:104px}}" +
      "@media(max-width:420px){#avatarRow .mq-lipwrap{width:72px;height:72px;flex-basis:72px}}" +
      ".teacher .frame .mq-lipwrap{width:100%}" +
      ".teacher .frame .mq-lipwrap>img{height:auto;aspect-ratio:4/4.55}" +
      "#avatarBox .mq-lipwrap{width:118px;flex:0 0 118px;border-radius:12px;border:1px solid #24272d}" +
      "#avatarBox .mq-lipwrap>img{height:auto;aspect-ratio:2/3}" +
      "#mqSim .teacher-rail .mq-lipwrap{width:144px;height:144px;max-width:100%;border-radius:4px;margin:0 auto 10px;border:1px solid #24272d}" +
      "@media(max-width:760px){#mqSim .teacher-rail .mq-lipwrap{width:96px;height:96px;margin:0}}" +
      "#mq-teacher .chipsLabel{font-size:11px;color:#9a937e;margin:8px 0 2px}" +
      "#mq-teacher .voiceNote{font-size:11px;color:#cfc9b8;margin:4px 0}" +
      "@media (prefers-reduced-motion:reduce){.mq-lipwrap{animation:none!important;transform:none}}" +
      /* Premium 2027 (founder Dec 20): realistic, quiet luxury — glass,
         hairline gold, subtle state glow. No old-style bars/controls. */
      "#mq-teacher{font-family:Inter,system-ui,-apple-system,'Segoe UI',sans-serif;-webkit-font-smoothing:antialiased}" +
      "#mq-teacher .tile{border:1px solid rgba(212,175,55,.55);box-shadow:0 18px 50px rgba(0,0,0,.55),0 0 0 6px rgba(212,175,55,.08),inset 0 0 0 1px rgba(255,255,255,.12);transition:box-shadow .45s ease,border-color .45s ease,transform .45s ease}" +
      "#mq-teacher .tile:hover{transform:translateY(-1px)}" +
      "#mq-teacher.awake .tile{border-color:rgba(127,212,255,.75);box-shadow:0 18px 50px rgba(0,0,0,.55),0 0 0 6px rgba(127,212,255,.10),0 0 34px rgba(127,212,255,.28)}" +
      "#mq-teacher.listening .tile{border-color:rgba(127,212,255,.95);animation:mqListenGlow 2.6s ease-in-out infinite}" +
      "@keyframes mqListenGlow{0%,100%{box-shadow:0 18px 50px rgba(0,0,0,.55),0 0 0 6px rgba(127,212,255,.10),0 0 26px rgba(127,212,255,.22)}50%{box-shadow:0 18px 50px rgba(0,0,0,.55),0 0 0 9px rgba(127,212,255,.14),0 0 44px rgba(127,212,255,.38)}}" +
      "#mq-teacher.speaking .tile{border-color:rgba(255,233,168,.9);box-shadow:0 18px 50px rgba(0,0,0,.55),0 0 0 6px rgba(212,175,55,.12),0 0 38px rgba(212,175,55,.34)}" +
      "#mq-teacher.thinking .tile{border-color:rgba(201,162,255,.8);box-shadow:0 18px 50px rgba(0,0,0,.55),0 0 30px rgba(201,162,255,.26)}" +
      "#mq-teacher .badge{background:rgba(10,10,14,.62);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(240,210,122,.35);color:#f5e3a8;letter-spacing:.04em;padding:3px 10px}" +
      "#mq-teacher .panel{background:linear-gradient(160deg,rgba(24,24,32,.92),rgba(12,12,17,.94));backdrop-filter:blur(18px) saturate(1.25);-webkit-backdrop-filter:blur(18px) saturate(1.25);border:1px solid rgba(212,175,55,.38);border-radius:22px;padding:16px;box-shadow:0 28px 70px rgba(0,0,0,.62),inset 0 1px 0 rgba(255,255,255,.08)}" +
      "#mq-teacher button{background:linear-gradient(180deg,#e8c766,#c9a227);color:#171204;border-radius:999px;padding:9px 15px;font-weight:650;letter-spacing:.01em;box-shadow:0 6px 18px rgba(201,162,39,.25);transition:transform .18s ease,box-shadow .18s ease,background .18s ease}" +
      "#mq-teacher button:hover{transform:translateY(-1px)}#mq-teacher button:active{transform:translateY(0)}" +
      "#mq-teacher button.ghost{background:rgba(255,255,255,.04);color:#f0d27a;border:1px solid rgba(212,175,55,.42);box-shadow:none}" +
      "#mq-teacher button.chip{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.14);color:#f2efe6}" +
      "#mq-teacher .tabs{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.10);border-radius:999px;padding:3px;gap:2px}" +
      "#mq-teacher .tabs button{background:transparent;border:0;color:#cfc9b8;box-shadow:none;font-size:.8rem;padding:8px 4px}" +
      "#mq-teacher .tabs button[aria-selected=true]{background:linear-gradient(180deg,#e8c766,#c9a227);color:#171204}" +
      "#mq-teacher input{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:12px 14px;font-size:16px}" +
      "#mq-teacher input:focus{border-color:rgba(127,212,255,.7);outline:none;box-shadow:0 0 0 4px rgba(127,212,255,.14)}" +
      "#mq-teacher .mode{letter-spacing:.12em;font-size:10px;color:#e8c766}" +
      "#mq-teacher #mq-status{color:#a8dfff;letter-spacing:.02em;text-transform:none;font-size:12px;margin:6px 0}" +
      "#mq-teacher .log{line-height:1.55;scrollbar-width:thin}" +
      "#mq-teacher video{border-radius:16px;border:1px solid rgba(255,255,255,.12)}" +
      "[data-mq-press]{transition:filter .4s ease,box-shadow .4s ease}" +
      ".mq-lipwrap.mq-listening{filter:brightness(1.06) saturate(1.1) drop-shadow(0 0 18px rgba(127,212,255,.35))}" +
      ".mq-lipwrap.mq-speaking{filter:drop-shadow(0 0 18px rgba(212,175,55,.32))}" +
      "@media (prefers-reduced-motion:reduce){#mq-teacher.listening .tile{animation:none}}";
    document.head.appendChild(css);
    var root = document.createElement("div");
    root.id = "mq-teacher"; rootEl = root;
    root.innerHTML =
      '<div class="panel" role="dialog" aria-label="M&Q Teacher">' +
      '<video id="mq-video" controls playsinline preload="metadata" poster="' + base + 'gv2-en.jpg" src="' + base + 'professor-greeting-v2-EN.mp4"></video>' +
      '<div class="mode" id="mq-mode"></div><div class="ctx" id="mq-ctx"></div>' +
      '<div class="voiceNote" id="mq-voiceNote" aria-live="polite"></div>' +
      '<div class="tabs" role="tablist"><button role="tab" data-role="lesson"></button><button role="tab" data-role="coach"></button><button role="tab" data-role="research"></button></div>' +
      '<div class="roleDesc" id="mq-roleDesc"></div><div class="roleDesc" id="mq-anyQ"></div>' +
      '<div class="log" id="mq-log" aria-live="polite"></div>' +
      '<div class="mode" id="mq-status" role="status" aria-live="polite"></div>' +
      '<input id="mq-q" type="text" autocomplete="off">' +
      '<div><button id="mq-ask"></button>' +
      '<button class="ghost" id="mq-stop"></button><button class="ghost" id="mq-lang">ES</button></div>' +
      '<div class="chipsLabel" id="mq-chipsLabel"></div><div id="mq-chips"></div>' +
      '<div><button class="ghost" id="mq-repeat"></button><button class="ghost" id="mq-slower"></button>' +
      '<button class="ghost" id="mq-helpful"></button><button class="ghost" id="mq-nothelpful"></button></div>' +
      '<div><button id="mq-sim" style="width:100%"></button></div>' +
      '<div><button class="ghost" id="mq-trader" style="width:100%"></button></div>' +
      '<div><button class="ghost" id="mq-mute"></button><button class="ghost" id="mq-min"></button>' +
      '<button class="ghost" id="mq-hide"></button></div></div>' +
      '<div class="tile" id="mq-tile" role="button" tabindex="0" aria-pressed="false" aria-label="Press the M&Q Teacher to wake him">' +
      '<img alt="M&Q University teacher" src="' + base + 'gv2-en.jpg"><span class="badge">M&Q Teacher</span></div>';
    document.body.appendChild(root);
    statusEl = root.querySelector("#mq-status");
    var log = root.querySelector("#mq-log"), input = root.querySelector("#mq-q");
    function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
    function contextLabel() {
      var c = state.context || {};
      if (c.lessonTitle) return c.lessonTitle;
      if (state.lesson) return String(state.lesson);
      if (state.page) return state.lang === "es" ? state.page.labelEs : state.page.labelEn;
      return "M&Q University";
    }
    function render() {
      root.querySelector("#mq-mode").textContent = t().mode;
      root.querySelector("#mq-ctx").textContent = t().context + ": " + contextLabel();
      root.querySelector("#mq-ask").textContent = t().send;
      root.querySelector("#mq-stop").textContent = t().stop;
      root.querySelector("#mq-sim").textContent = "▶ " + t().sim;
      root.querySelector("#mq-trader").textContent = t().trader;
      root.querySelector("#mq-lang").textContent = state.lang === "en" ? "ES" : "EN";
      root.querySelectorAll(".tabs button").forEach(function (b) {
        b.textContent = t().roles[b.dataset.role];
        b.setAttribute("aria-selected", state.role === b.dataset.role ? "true" : "false");
      });
      root.querySelector("#mq-roleDesc").textContent = t().roleDesc[state.role];
      root.querySelector("#mq-anyQ").textContent = t().anyQ;
      root.querySelector("#mq-repeat").textContent = t().repeat;
      root.querySelector("#mq-slower").textContent = t().slower;
      root.querySelector("#mq-helpful").textContent = state.lang === "es" ? "Útil" : "Helpful";
      root.querySelector("#mq-nothelpful").textContent = state.lang === "es" ? "No útil" : "Not helpful";
      root.querySelector("#mq-mute").textContent = state.muted ? t().unmute : t().mute;
      root.querySelector("#mq-min").textContent = t().minimize;
      root.querySelector("#mq-hide").textContent = t().hide;
      var vid = root.querySelector("#mq-video");
      var wantSrc = base + (state.lang === "es" ? "professor-greeting-v2-ES.mp4" : "professor-greeting-v2-EN.mp4");
      if (vid && vid.getAttribute("src") !== wantSrc) vid.setAttribute("src", wantSrc);
      input.placeholder = t().ask; input.setAttribute("aria-label", t().ask);
      root.classList.toggle("awake", !!state.awake);
      var pressLabel = state.awake ? t().pressSleep : t().pressWake;
      document.querySelectorAll("#mq-tile,[data-mq-press]").forEach(function (el) { el.setAttribute("aria-pressed", state.awake ? "true" : "false"); el.setAttribute("aria-label", pressLabel); });
      var badge = root.querySelector(".badge"); if (badge) badge.textContent = (state.awake ? "● " : "○ ") + t().title;
      var vn = root.querySelector("#mq-voiceNote");
      var pv = pickVoice();
      vn.textContent = t().lipNote + (pv ? " " + (state.lang === "es" ? "Voz: " : "Voice: ") + pv.name + "." : "");
      root.querySelector("#mq-chipsLabel").textContent = t().chipsLabel;
      if (!root.dataset.face || root.dataset.face === "idle") setStatus(state.awake ? t().awake : t().asleep);
      var chips = root.querySelector("#mq-chips");
      chips.innerHTML = "";
      (state.followups && state.followups.length ? state.followups : rotatingChips(state.lang, state.askCount || 0, state.role)).forEach(function (label) {
        var b = document.createElement("button");
        b.className = "chip"; b.type = "button"; b.textContent = label;
        b.onclick = function () { ask(label); };
        chips.appendChild(b);
      });
      log.innerHTML = state.history.slice(-8).map(function (h) {
        return "<p><b>" + (h.role === "teacher" ? t().title + " · " + t().roles[h.teacherRole || state.role] : t().you) + ":</b> " + esc(h.text) + "</p>";
      }).join("");
      log.scrollTop = log.scrollHeight;
    }
    function loadProfile() {
      try { return Object.assign(defaultProfile(), JSON.parse(localStorage.getItem(PROFILE_KEY) || "null") || {}); }
      catch (e) { return defaultProfile(); }
    }
    function saveProfile(pr) { try { localStorage.setItem(PROFILE_KEY, JSON.stringify(pr)); } catch (e) {} }
    function say(text, spoken) {
      state.history.push({ role: "teacher", teacherRole: state.role, text: text, spoken: spoken || text });
      state.history = state.history.slice(-30);
      persist(); render(); speak(spoken || text);
    }
    function lastTeacherText() {
      var h = state.history.filter(function (x) { return x.role === "teacher"; }).pop();
      return h ? (h.spoken || h.text) : t().greeting;
    }
    /* Optional read-only gateway: only if the page explicitly configures
       window.MQTeacherGatewayUrl. No key in browser, no cost, and any
       failure falls back to the labeled scripted answer. */
    function tryGateway(q, fallback) {
      var url = window.MQTeacherGatewayUrl;
      /* Known curriculum answers stay instant/scripted; a configured
         read-only gateway is consulted only for truly open questions.
         No gateway is configured on any University page today. */
      if (!fallback.openQuestion || !url || !window.fetch) { say(fallback.text, fallback.spoken); return; }
      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 4000);
      fetch(url + "?q=" + encodeURIComponent(q) + "&lang=" + state.lang + "&role=" + state.role,
        { method: "GET", signal: ctrl ? ctrl.signal : undefined })
        .then(function (res) { if (!res.ok) throw new Error("gateway"); return res.text(); })
        .then(function (txt) {
          clearTimeout(timer);
          if (!txt || txt.length > 4000) throw new Error("gateway");
          /* Guardrail filter: gateway text is AI INTERPRETATION, never an
             instruction. Execution/profit-promise language = fallback. */
          if (/(\b(buy|sell|enter|exit) (now|here|at)\b|guaranteed|profit promise|compra ahora|vende ahora|entra ahora|ganancia garantizada)/i.test(txt)) throw new Error("gateway-filtered");
          say((state.lang === "es" ? "INTERPRETACIÓN IA · " : "AI INTERPRETATION · ") + txt +
              (state.lang === "es" ? " [Puerta de enlace de solo lectura; el Maestro nunca da instrucciones de compra/venta.]" :
                                     " [Read-only gateway; the Teacher never gives buy/sell instructions.]"),
              firstSentences(txt, 2, 260));
        })
        .catch(function () {
          clearTimeout(timer);
          say(fallback.text + (state.lang === "es" ? " [Puerta de enlace no disponible — respuesta guiada etiquetada.]" :
                                                     " [Gateway unavailable — labeled scripted fallback answer.]"),
              fallback.spoken);
        });
    }
    function ask(q) {
      q = String(q || "").trim();
      if (!q) { say(state.lang === "es" ? "Te escucho. Pregúntame lo que sea de la Universidad — por ejemplo, «explica VWAP» o «módulo 3»." :
        "I am listening. Ask me anything about the University — for example, \"explain VWAP\" or \"module 3\"."); return; }
      state.history.push({ role: "student", text: q }); state.askCount = (state.askCount || 0) + 1; persist(); render();
      setFace("thinking"); setStatus(t().thinking);
      var ctx = Object.assign({}, state.context || {}, { pageContext: state.page, history: state.history, role: state.role, lastTopic: state.lastTopic, lastFull: state.lastFull, lastLabel: state.lastLabel, profile: loadProfile() });
      var r = answerQuestion(q, ctx, state.lang);
      /* Safe learning loop: record outcomes locally only. */
      if (r.profileEvent && r.profileEvent.type === "reset") saveProfile(defaultProfile());
      else {
        var pr = learnFrom(ctx.profile, { type: "ask", topic: r.topic || null });
        if (r.profileEvent) pr = learnFrom(pr, r.profileEvent);
        if (ctx.pageContext && ctx.pageContext.module) pr = learnFrom(pr, { type: "module", module: ctx.pageContext.module });
        saveProfile(pr);
      }
      if (r.topic) state.lastTopic = r.topic;
      if (r.followups) state.followups = r.followups;
      if (r.action === "lang-es" || r.action === "lang-en") {
        state.lang = r.action === "lang-es" ? "es" : "en"; persist(); render(); say(r.text); return;
      }
      if (r.action === "stop") { sleepTeacher(false); say(r.text); return; }
      if (r.action === "slower") { state.rate = Math.max(0.6, (state.rate || 1) * 0.8); persist(); say(lastTeacherText()); return; }
      if (r.action === "handsfree") { if (!state.awake) wakeTeacher(); else { state.handsFree = true; persist(); render(); say(r.text); } return; }
      state.lastFull = r.full || null; state.lastLabel = r.label || null; persist();
      tryGateway(q, r);
      if (r.action === "goto-simulator") gotoSimulator();
      else if ((r.action === "goto-trader" || r.action === "goto-href") && r.href) { persist(); location.href = base + r.href; }
    }
    function gotoSimulator() {
      var el = document.getElementById("simulator") || document.querySelector("[data-simulator]");
      persist();
      if (el && state.page && state.page.page !== "training-mode") { el.scrollIntoView({ behavior: "smooth" }); if (el.focus) el.focus(); }
      else if (state.page && state.page.page === "training-mode") { window.scrollTo({ top: 0, behavior: "smooth" }); }
      else location.href = base + "training-mode.html";
    }
    var tile = root.querySelector("#mq-tile");
    /* One tap wakes the Teacher: panel opens, he greets out loud with
       lip-sync, then listens hands-free — no extra button. Tapping
       the picture again (or Stop) puts him to sleep. */
    function wakeTeacher() {
      state.awake = true; state.handsFree = true; state.muted = false;
      root.classList.add("open"); persist(); render();
      state.history.push({ role: "teacher", teacherRole: state.role, text: t().wake });
      state.history = state.history.slice(-30); persist(); render();
      speak(t().wake, { force: true,
        onEnd: function () { if (state.awake && state.handsFree) setTimeout(listen, 300); },
        onError: function () { setStatus(t().voiceNone); if (state.awake) setTimeout(listen, 300); },
        onBlocked: function () { setStatus(t().voiceTap); }
      });
    }
    function sleepTeacher(closePanel) {
      state.awake = false; state.handsFree = false;
      if (recognizer) { try { recognizer.abort(); } catch (e) {} recognizer = null; }
      stopSpeaking();
      if (closePanel) root.classList.remove("open");
      persist(); render(); setStatus(t().asleep); setFace("idle");
    }
    function toggleTeacher() { if (state.awake) sleepTeacher(true); else wakeTeacher(); }
    window.__mqTeacherWake = wakeTeacher;
    window.__mqTeacherToggle = toggleTeacher;
    window.__mqTeacherSleep = sleepTeacher;
    tile.addEventListener("click", function () {
      if (drag && drag.moved) return;
      toggleTeacher();
    });
    tile.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tile.click(); } });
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
    root.querySelector("#mq-stop").onclick = function () { sleepTeacher(false); };
    root.querySelectorAll(".tabs button").forEach(function (b) {
      b.onclick = function () { state.role = b.dataset.role; state.followups = null; persist(); render(); say(t().roles[state.role] + " — " + t().roleDesc[state.role]); };
    });
    root.querySelector("#mq-repeat").onclick = function () { speak(lastTeacherText()); };
    root.querySelector("#mq-slower").onclick = function () { state.rate = Math.max(0.6, (state.rate || 1) * 0.8); persist(); speak(lastTeacherText()); };
    root.querySelector("#mq-helpful").onclick = function () { ask(state.lang === "es" ? "Útil" : "Helpful"); };
    root.querySelector("#mq-nothelpful").onclick = function () { ask(state.lang === "es" ? "No útil" : "Not helpful"); };
    root.querySelector("#mq-sim").onclick = function () { ask(state.lang === "es" ? "Maestro, llévame al simulador" : "Teacher, take me to the simulator"); };
    root.querySelector("#mq-trader").onclick = function () {
      say(twoIntelligences(state.lang === "es"));
      persist(); location.href = base + "training-mode.html#p-real-dashboard";
    };
    root.querySelector("#mq-lang").onclick = function () {
      state.lang = state.lang === "en" ? "es" : "en"; persist(); render();
      say(state.lang === "es" ? "Seguimos en español. Te escucho." : "We continue in English. I am listening.");
    };
    root.querySelector("#mq-mute").onclick = function () {
      state.muted = !state.muted;
      if (state.muted) { state.handsFree = false; stopSpeaking(); }
      persist(); render();
      if (!state.muted) speak(t().wake, { force: true });
    };
    root.querySelector("#mq-min").onclick = function () { root.classList.toggle("min"); };
    root.querySelector("#mq-hide").onclick = function () { root.classList.remove("open"); };
    var recognizer = null;
    function listen() {
      if (!state.awake && !state.handsFree) return;
      stopSpeaking(); /* interrupt: student voice wins */
      var R = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!R) {
        state.handsFree = false; persist(); render();
        say(t().unsupportedMic); input.focus(); return;
      }
      if (recognizer) { try { recognizer.abort(); } catch (e) {} }
      var r = new R(); recognizer = r;
      r.lang = state.lang === "es" ? "es-MX" : "en-US";
      r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
      setStatus(t().listening); setFace("listening");
      var gotFinal = false;
      r.onresult = function (e) {
        var interim = "", finalText = "";
        for (var i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) finalText += e.results[i][0].transcript;
          else interim += e.results[i][0].transcript;
        }
        if (interim) input.value = interim;
        if (finalText.trim()) {
          gotFinal = true; input.value = "";
          setFace("thinking"); setStatus(t().thinking);
          ask(finalText.trim());
        }
      };
      r.onerror = function (e) {
        if (recognizer === r) recognizer = null;
        var err = e && e.error ? String(e.error) : "";
        if (err === "not-allowed" || err === "service-not-allowed") {
          state.handsFree = false; persist(); render();
          say(t().micDenied); input.focus();
        } else if (err === "no-speech" && state.awake && state.handsFree) {
          setTimeout(function () { if (state.awake && state.handsFree && !gotFinal) listen(); }, 600);
        } else if (err !== "aborted") {
          setFace("idle"); setStatus(t().idle);
          if (state.awake && state.handsFree)
            setTimeout(function () { if (state.awake && state.handsFree) listen(); }, 900);
        }
      };
      r.onend = function () {
        if (recognizer === r) recognizer = null;
        if (!gotFinal && root.dataset.face === "listening") { setFace("idle"); setStatus(state.awake ? t().awake : t().idle); }
      };
      try { r.start(); } catch (e) {
        recognizer = null; setFace("idle");
        say(t().unsupportedMic); input.focus();
      }
    }
    window.__mqTeacherListen = listen;
    if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = function () {};
    render(); persist(); setFace("idle");
    /* Attach lip-sync to every Teacher photo on this page. Mouth
       coordinates measured on gv2-en.jpg (mouth center ~48% x, 50% y
       of the full portrait); square cover-crops show the top 2/3, so
       the mouth sits at ~75% height there; studio frame ~66%. */
    lipAttach(root.querySelector("#mq-tile img"), 48, 75);
    lipAttach(document.getElementById("avatar"), 48, 75);
    var studioImg = document.querySelector(".teacher .frame img");
    if (studioImg) lipAttach(studioImg, 48, 66);
    lipAttach(document.getElementById("profAvatar"), 48, 50);
    var railImg = document.querySelector("#mqSim .teacher-rail img");
    if (railImg) lipAttach(railImg, 48, 75);
    /* Pressing any Teacher avatar on the page wakes/sleeps him —
       same toggle as the floating tile, no hands-free/mic bar. */
    [document.getElementById("avatar"), studioImg, document.getElementById("profAvatar"), railImg].forEach(function (el) {
      if (!el || el.dataset.mqPress) return;
      el.dataset.mqPress = "1"; el.setAttribute("data-mq-press", "1");
      el.setAttribute("role", "button"); el.setAttribute("tabindex", "0");
      var downAt = null;
      el.addEventListener("pointerdown", function (e) { downAt = { x: e.clientX, y: e.clientY }; });
      el.addEventListener("click", function (e) {
        if (downAt && Math.abs(e.clientX - downAt.x) + Math.abs(e.clientY - downAt.y) > 6) return; /* drag, not press */
        toggleTeacher();
      });
      el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleTeacher(); } });
    });
    render();
    window.MQTeacher = {
      setContext: function (ctx) { state.context = ctx; persist(); render(); },
      getContext: function () { return state.context; },
      setLesson: function (lesson, phase) { state.lesson = lesson; state.phase = phase; persist(); render(); },
      setLanguage: function (lang) { if (lang === "en" || lang === "es") { state.lang = lang; persist(); render(); } },
      getPageContext: function () { return state.page; },
      ask: ask, say: say, stop: stopSpeaking, listen: listen, wake: wakeTeacher, sleep: sleepTeacher, toggle: toggleTeacher,
      isAwake: function () { return !!state.awake; },
      setRole: function (role) { if (["lesson", "coach", "research"].indexOf(role) >= 0) { state.role = role; state.followups = null; persist(); render(); } },
      getRole: function () { return state.role; },
      mode: "scripted-fallback",
      intelligence: "teacher",
      roles: ["lesson", "coach", "research"]
    };
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { answerQuestion: answerQuestion, detectPageContext: detectPageContext, MODULES: MODULES, twoIntelligences: twoIntelligences, KNOWLEDGE: KNOWLEDGE, frameAnswer: frameAnswer, labelText: labelText, LABELS: LABELS, chunkSpeechText: chunkSpeechText, pickVoiceFrom: pickVoiceFrom, visemeForWord: visemeForWord, wordSchedule: wordSchedule, topicFollowups: topicFollowups, firstSentences: firstSentences, wantsDetail: wantsDetail, SUGGESTIONS: SUGGESTIONS, rotatingChips: rotatingChips, answerOpen: answerOpen, openFallback: openFallback, ROLE_ACTIONS: ROLE_ACTIONS, defaultProfile: defaultProfile, learnFrom: learnFrom, weakTopics: weakTopics, profileSummary: profileSummary, PROFILE_KEY: PROFILE_KEY };
    return;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
