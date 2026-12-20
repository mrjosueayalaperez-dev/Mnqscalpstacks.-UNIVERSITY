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
   Free education · simulation only · no broker · no profit promises. */
(function () {
  "use strict";
  var STORE = "mqu.teacher.session.v2";
  var state = { lang: "en", lesson: null, phase: null, context: null, page: null, history: [], muted: false, minimized: false, role: "lesson", handsFree: false, rate: 1, lastTopic: null, followups: null };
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
      ask: "Ask… e.g. What should I study next?", send: "Ask", mic: "Mic", stop: "Stop",
      sim: "Take me to the simulator", trader: "THE ENFORCER — dashboard slot (paper, operator viewing)",
      context: "Context", listening: "Listening…", speaking: "Speaking", idle: "Ready",
      unsupportedMic: "Mic isn't supported in this browser — type your question instead.",
      micDenied: "Mic permission was not granted — type your question instead.",
      noCtx: "I don't have simulator context for this exercise yet, so I won't invent what the chart shows. Open the simulator exercise, or describe what you see.",
      roles: { lesson: "1 · LESSON", coach: "2 · COACH", research: "3 · RESEARCH" },
      roleDesc: { lesson: "Teach me the curriculum, deep.", coach: "Guide my simulator practice step by step — I press the decision.", research: "Evidence, interpretation, risk, journal — labeled." },
      thinking: "Thinking…", repeat: "Repeat", slower: "Slower", handsFree: "Hands-free", you: "You",
      mute: "Mute", unmute: "Unmute", minimize: "Minimize", hide: "Hide", face: "M&Q Teacher — not THE ENFORCER",
      chips: ["What is the curriculum?", "Explain VWAP deeply", "Why are we waiting here?", "What are the risk rules?"],
      roleChips: { lesson: ["Explain VWAP deeply", "What is DOM depth?", "Teach me journaling", "What should I study next?"],
        coach: ["Guide me step by step", "Why are we waiting here?", "Confirm, wait, or reject?", "Take me to the simulator"],
        research: ["Research: bubbles and big trades", "Research: RSI divergence", "Research: gamma", "Research: position sizing"] },
      greeting: "Hello, I am your M&Q University teacher. Ask me about the curriculum, this lesson, or the simulator — by voice or text. Education before execution. Knowledge is the legacy." },
    es: { title: "Maestro M&Q", mode: "INTELIGENCIA DOCENTE · MODO GUIADO — IA en vivo no conectada",
      ask: "Pregunta… ej. ¿Qué debo estudiar después?", send: "Preguntar", mic: "Micrófono", stop: "Detener",
      sim: "Llévame al simulador", trader: "EL EJECUTOR (THE ENFORCER) — espacio del panel (paper, vista del operador)",
      context: "Contexto", listening: "Escuchando…", speaking: "Hablando", idle: "Listo",
      unsupportedMic: "El micrófono no funciona en este navegador — escribe tu pregunta.",
      micDenied: "No se concedió permiso de micrófono — escribe tu pregunta.",
      noCtx: "Todavía no tengo el contexto de este ejercicio del simulador, así que no inventaré lo que muestra el gráfico. Abre el ejercicio o descríbeme lo que ves.",
      roles: { lesson: "1 · LECCIÓN", coach: "2 · GUÍA", research: "3 · INVESTIGA" },
      roleDesc: { lesson: "Enséñame el currículo, a fondo.", coach: "Guía mi práctica en el simulador paso a paso — yo presiono la decisión.", research: "Evidencia, interpretación, riesgo, diario — etiquetado." },
      thinking: "Pensando…", repeat: "Repetir", slower: "Más lento", handsFree: "Manos libres", you: "Tú",
      mute: "Silenciar", unmute: "Activar voz", minimize: "Minimizar", hide: "Ocultar", face: "Maestro M&Q — no es EL EJECUTOR",
      chips: ["¿Cuál es el currículo?", "Explica VWAP a fondo", "¿Por qué estamos esperando?", "¿Cuáles son las reglas de riesgo?"],
      roleChips: { lesson: ["Explica VWAP a fondo", "¿Qué es la profundidad DOM?", "Enséñame el diario", "¿Qué debo estudiar después?"],
        coach: ["Guíame paso a paso", "¿Por qué estamos esperando?", "¿Confirmar, esperar o rechazar?", "Llévame al simulador"],
        research: ["Investiga: burbujas y operaciones grandes", "Investiga: divergencia RSI", "Investiga: gamma", "Investiga: tamaño de posición"] },
      greeting: "Hola, soy tu maestro de M&Q University. Pregúntame sobre el currículo, esta lección o el simulador — por voz o texto. Educación antes que ejecución. El conocimiento es el legado." }
  };
  function t() { return T[state.lang] || T.en; }

  function twoIntelligences(es) {
    return es ?
      "Dos inteligencias, dos trabajos separados. Yo soy la Inteligencia Docente: vivo aquí en M&Q University, enseño el currículo en inglés y español, y te guío en la simulación. EL EJECUTOR (THE ENFORCER) vive aparte, en el espacio del panel Command Center: es el lado de paper trading del operador, alimentado por sus agentes, y no es un aula para estudiantes. Aquí nunca doy señales ni opero; los estudiantes practican solo en simulación. Ese panel es solo para vista del fundador/operador y no está enlazado desde las páginas de estudiantes." :
      "Two intelligences, two separate jobs. I am the Teacher Intelligence: I live here in M&Q University, teach the curriculum in English and Spanish, and guide you in simulation. THE ENFORCER lives separately, in the Command Center dashboard slot: that is the operator's paper-trading side, fed by its agents, and it is not a student classroom. Here I never give signals and never trade; students practice in simulation only. That dashboard is founder/operator viewing only and is not linked from student pages.";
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
      return { text: es ?
        "No tengo precios en vivo y nunca doy señales ni instrucciones de compra/venta: inventar uno sería deshonesto. La ejecución pertenece a EL EJECUTOR (THE ENFORCER), no al Maestro. Soy tu maestro de educación y simulación. Lo que sí puedo hacer es revisar contigo el marco: límite del rango, confirmación, acuerdo de temporalidades y riesgo planificado. Si falta una pieza, ESPERA." :
        "I have no live prices and I never give signals or buy/sell instructions — inventing one would be dishonest. Execution belongs to THE ENFORCER, not the Teacher. I am your education and simulation teacher. What I can do is review the framework with you: range boundary, confirmation, timeframe agreement, and planned risk. If one piece is missing, WAIT." };
    }
    if (/(profit|ganancia|guarantee|garant|get rich|hacerme rico|live trading|broker|brokers|real money|dinero real|financial advice|consejo financiero)/.test(q) &&
        !/(no profit|sin promesas|risk of loss|riesgo de perdida)/.test(q)) {
      return { text: es ?
        "Sin promesas de ganancias, sin bróker y sin consejo financiero personal aquí. M&Q University es educación gratuita y simulación. Los futuros implican riesgo sustancial de pérdida y no son adecuados para todo inversionista." :
        "No profit promises, no broker, and no personal financial advice here. M&Q University is free education and simulation only. Futures involve substantial risk of loss and are not suitable for every investor." };
    }
    if (/(live ai|ia en vivo|are you ai|eres ia|connect|conectad|api key|clave api|chatgpt|real ai)/.test(q)) {
      return { text: es ?
        "Honestidad primero: hoy funciono en modo guiado (scripted fallback), sin IA conversacional en vivo y sin claves en tu navegador. Cuando se apruebe la inteligencia en vivo, correrá del lado del servidor — M&Q AI Connect carga el trabajo de los agentes y yo soy solo tu interfaz. Si Connect no está disponible o algo es desconocido, te lo diré y lo etiquetaré como no disponible; nunca inventaré resultados de agentes. Soy solo educación: sin acceso a tu diario, controles del operador ni sistemas de trading. Fuente: currículo publicado de la Fase I de M&Q University." :
        "Honesty first: today I run in scripted fallback mode, with no live conversational AI and no keys in your browser. When live intelligence is approved, it will run server-side — M&Q AI Connect carries the agent workload and I am only your interface. If Connect is unavailable or something is unknown, I will say so and label it unavailable; I will never fabricate agent results. I am education-only: no access to your journal, operator controls, or trading systems. Source: the published M&Q University Phase I curriculum." };
    }
    if (/(two intelligences|dos inteligencias|the enforcer|enforcer|el ejecutor|ejecutor|trader intelligence|inteligencia trader|teacher intelligence|inteligencia docente|dashboard|command center|panel de control|agents|agentes)/.test(q)) {
      return { text: twoIntelligences(es), action: wantsGo ? "goto-trader" : null, href: "training-mode.html#p-real-dashboard" };
    }
    if (/(simulator|simulador|training mode|modo de entrenamiento|practice|practicar)/.test(q) && wantsGo) {
      return { action: "goto-simulator", href: "training-mode.html", text: es ?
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
    var modAsk = q.match(/(?:module|modulo)\s*([1-8])/);
    if (modAsk) {
      var m2 = MODULES[Number(modAsk[1]) - 1];
      return { text: es ?
        "Módulo " + m2.n + " — " + m2.es + ": estudiamos " + m2.topicEs + ". Ve en orden: cada módulo se apoya en el anterior." :
        "Module " + m2.n + " — " + m2.en + ": we study " + m2.topicEn + ". Go in order — each module builds on the one before it.",
        action: wantsGo ? "goto-href" : null, href: moduleHref(m2, lang) };
    }
    if (/(curriculum|curriculo|modules|modulos|where.*start|por donde empie|what.*study|que.*estudi|next lesson|siguiente leccion|study next|estudiar despues|phases|fases)/.test(q)) {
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
      return { text: (es ?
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
    if (/(strategy b|estrategia b|outer range|rango exterior|range boundary|limite del rango|breakout|ruptura)/.test(q)) return { text: es ?
      "Estrategia B — Extremos del Rango Exterior (solo papel/simulación): espera en el límite del rango de 15 minutos, exige confirmación envolvente y acuerdo 15m/5m/1m, o ESPERA. VWAP, EMA21 y RSI14 son solo apoyo. Objetivo educativo: el límite opuesto del rango. Si la ruptura ya corrió lejos, no persigas: ESPERA. Riesgo: 1 MNQ, $369 máximo planificado, $600 límite diario en papel." :
      "Strategy B — Outer Range Extremes (paper/simulation only): wait at the 15-minute range boundary, require engulfing confirmation and 15m/5m/1m agreement, or WAIT. VWAP, EMA21 and RSI14 are supporting context only. Educational target: the opposite range boundary. If a breakout has already run far, do not chase: WAIT. Risk: 1 MNQ, $369 maximum planned, $600 daily paper limit." };
    if (/(strategy a|estrategia a|six gates|seis puertas)/.test(q)) return { text: es ?
      "Estrategia A — las Seis Puertas, en orden: 1 Ubicación, 2 Actividad, 3 Cierre de Vela, 4 Retesteo, 5 Alineación, 6 Riesgo. Debe pasar todas; una puerta que falla significa ESPERAR. La divergencia entre ES y MNQ es evidencia de la Puerta 5: una advertencia que exige confirmación extra, no un rechazo automático." :
      "Strategy A — the Six Gates, in order: 1 Location, 2 Activity, 3 Candle Close, 4 Retest, 5 Alignment, 6 Risk. A setup must pass every gate; a gate that fails means WAIT. ES/MNQ divergence is Gate 5 evidence: a warning requiring extra confirmation, not an automatic rejection." };
    if (/(engulf|envolvente|candlestick|vela|price action|accion del precio)/.test(q)) return { text: es ?
      "Una vela envolvente es aquella cuyo cuerpo cubre por completo el cuerpo de la vela anterior en dirección contraria: compradores o vendedores tomando el control de forma visible. En la Estrategia B se exige como confirmación en el límite del rango — el contexto manda, la forma sola nunca basta. Eso es el Módulo 2." :
      "An engulfing candle is one whose body fully covers the previous candle's body in the opposite direction — buyers or sellers visibly taking over. Strategy B requires it as confirmation at the range boundary — context rules, shape alone is never enough. That is Module 2." };
    if (/(support|resistance|soporte|resistencia|market structure|estructura del mercado|swing)/.test(q)) return { text: es ?
      "Soporte y resistencia son zonas donde el precio reaccionó antes, no líneas mágicas. Marcamos máximos y mínimos swing, dibujamos la zona con unos puntos de ancho, y exigimos confirmación al llegar. Sin un nivel con significado no hay configuración. Eso es el Módulo 5." :
      "Support and resistance are zones where price reacted before, not magic lines. We mark swing highs and lows, draw the zone a few points wide, and require confirmation on arrival. Without a meaningful level there is no setup. That is Module 5." };
    var know = knowledgeFor(q);
    if (know) return { text: es ? know.es : know.en, label: know.label, topic: know.id };
    if (/(risk|riesgo|369|600|stop|position siz|tamano de posicion|contracts|contratos)/.test(q)) return { text: es ?
      "Regla educativa en papel: 1 MNQ, riesgo planificado máximo $369 por operación incluyendo comisiones y deslizamiento estimados, límite diario en papel $600, stop predefinido y nunca ampliar el stop para que quepa. MNQ mueve $2 por punto por contrato (tick de 0.25 = $0.50). Si el riesgo no cabe, la respuesta es cero contratos: ESPERAR. No es consejo para una cuenta real. Módulo 6." :
      "Educational paper rule: 1 MNQ, $369 maximum planned risk per trade including estimated fees and slippage, $600 daily paper limit, preset stop, and never widen the stop to make it fit. MNQ moves $2 per point per contract (0.25 tick = $0.50). If the risk does not fit, the answer is zero contracts: WAIT. Not advice for a real account. Module 6." };
    if (/(vwap|ema|rsi|indicator|indicador)/.test(q)) return { text: es ?
      "EMA es un promedio ponderado exponencialmente, no un promedio simple (Módulo 3: EMA 9/21/200). VWAP depende de su ancla y sesión (en M&Q enseñamos la sesión 9:30 AM–4:00 PM ET; verifica el ajuste de tu plataforma) y RSI 14 mide impulso (Módulo 4). EMA, VWAP y RSI son contexto de apoyo, nunca permiso por sí solos." :
      "EMA is exponentially weighted, not a simple average (Module 3: EMA 9/21/200). VWAP depends on its anchor and session (M&Q teaches the 9:30 AM–4:00 PM ET session; check your platform setting) and RSI 14 measures momentum (Module 4). EMA, VWAP and RSI are supporting context, never permission by themselves." };
    if (/(futures|futuros|what is mnq|que es mnq|tick|point value|valor del punto|contract|contrato)/.test(q)) return { text: es ?
      "Un contrato de futuros es un acuerdo sobre el precio futuro de un índice. MNQ es el micro del Nasdaq-100: una décima parte del NQ, $2 por punto por contrato, tick mínimo de 0.25 puntos ($0.50). ES sigue al S&P 500; la única comparación honesta 10-a-1 es NQ/MNQ o ES/MES. Módulo 1." :
      "A futures contract is an agreement about the future price of an index. MNQ is the Nasdaq-100 micro: one tenth of NQ, $2 per point per contract, minimum tick 0.25 points ($0.50). ES follows the S&P 500; the only honest 10-to-1 comparison is NQ/MNQ or ES/MES. Module 1." };
    if (/(psychology|psicologia|discipline|disciplina|journal|diario|patience|paciencia|emotion|emocion|fear|miedo|greed|codicia)/.test(q)) return { text: es ?
      "Disciplina antes que ganancia: registra cada decisión — también los ESPERA y los rechazos — con el porqué. Una operación, gane o pierda, no prueba nada por sí sola; el proceso es lo que se repite. No perseguimos velas encendidas. Módulos 7 y 8." :
      "Discipline before profit: journal every decision — including WAITs and rejects — with the reason why. One trade, win or lose, proves nothing by itself; the process is what repeats. We do not chase burning candles. Modules 7 and 8." };
    if (/(free|gratis|cost|costo|subscription|suscripcion|tuition|matricula)/.test(q)) return { text: es ?
      "La educación en M&Q University es gratuita. Sin suscripción. El conocimiento es el legado." :
      "M&Q University education is free. No subscription. Knowledge is the legacy." };
    if (/^(hi|hello|hey|hola|buenas|buenos dias|good morning|good afternoon)\b/.test(q)) return { text: T[lang].greeting };
    if (/(thank|gracias)/.test(q)) return { text: es ?
      "Con gusto. Educación antes que ejecución — sigue preguntando, o dime qué módulo quieres repasar." :
      "You are welcome. Education before execution — keep asking, or tell me which module you want to review." };
    if (/(repeat|again|repite|otra vez)/.test(q)) {
      var last = (ctx.history || []).filter(function (h) { return h.role === "teacher"; }).pop();
      return { text: last ? last.text : T[lang].greeting };
    }
    if (/(simpler|simple|explain|explica|example|ejemplo|help|ayuda)/.test(q)) return { text: es ?
      "En simple: marca el rango de 15 minutos, espera en el límite, exige confirmación y acuerdo de temporalidades, y planifica el riesgo antes de entrar. Si falta una pieza, ESPERA. Pídeme el currículo, un módulo por número, o las dos inteligencias." :
      "Simply: mark the 15-minute range, wait at the boundary, require confirmation and timeframe agreement, and plan risk before entry. If one piece is missing, WAIT. Ask me for the curriculum, a module by number, or the two intelligences." };
    return { text: es ?
      "Buena pregunta. En modo guiado respondo desde el currículo publicado, así que prueba con: el currículo, un módulo por número (ej. «módulo 3»), EMA/VWAP/RSI, Estrategia A o B, reglas de riesgo, el simulador, o las dos inteligencias. Y recuerda el marco: límite, confirmación, acuerdo, riesgo — si falta uno, ESPERA." :
      "Good question. In scripted mode I answer from the published curriculum, so try: the curriculum, a module by number (e.g. \"module 3\"), EMA/VWAP/RSI, Strategy A or B, risk rules, the simulator, or the two intelligences. And remember the framework: boundary, confirmation, agreement, risk — if one is missing, WAIT." };
  }

  function answerQuestion(rawQ, ctx, lang) {
    ctx = ctx || {}; lang = lang === "es" ? "es" : "en";
    var q = norm(rawQ);
    /* Follow-up memory: "explain more / example / why" reuses last topic. */
    if (/(explain more|more detail|example|why|explica mas|mas detalle|ejemplo|por que)/.test(q) && ctx.lastTopic && !knowledgeFor(q)) {
      for (var i = 0; i < KNOWLEDGE.length; i++) if (KNOWLEDGE[i].id === ctx.lastTopic)
        return frameAnswer({ text: lang === "es" ? KNOWLEDGE[i].es : KNOWLEDGE[i].en, label: KNOWLEDGE[i].label, topic: KNOWLEDGE[i].id }, ctx.role, lang, ctx);
    }
    if (/^(stop|para|detente|silencio)[.!]?$/.test(q.trim()))
      return { text: lang === "es" ? "Detenido. Escribe o toca el micrófono cuando quieras seguir." : "Stopped. Type or tap the mic when you want to continue.", action: "stop", role: ctx.role || "lesson" };
    if (/(slower|mas lento|despacio)/.test(q))
      return { text: lang === "es" ? "Más lento. Repito la última respuesta despacio." : "Slower. Repeating the last answer slowly.", action: "slower", role: ctx.role || "lesson" };
    if (/(hands.?free|manos libres)/.test(q))
      return { text: lang === "es" ? "Manos libres alternado. Di «para» para detener la voz en cualquier momento." : "Hands-free toggled. Say \"stop\" any time to stop my voice.", action: "handsfree", role: ctx.role || "lesson" };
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
    { id: "vwap", label: "VERIFIED", re: /(vwap|volume weighted|precio promedio ponderado)/,
      en: "VWAP is the volume-weighted average price: where the average contract actually traded, not just where price visited. M&Q teaches the 9:30 AM-4:00 PM ET session anchor; a different anchor gives a different line, so always state your anchor. Above VWAP, buyers who traded today are on average in profit; below it, they are underwater — that is context about who is comfortable, never permission to enter. In Strategy B, VWAP is supporting evidence only: boundary plus engulfing confirmation plus 15m/5m/1m agreement decide, or WAIT. Module 4.",
      es: "VWAP es el precio promedio ponderado por volumen: dónde se negoció en promedio cada contrato, no solo dónde visitó el precio. M&Q enseña el ancla de la sesión 9:30 AM-4:00 PM ET; otro ancla da otra línea, así que declara siempre tu ancla. Sobre VWAP, los compradores de hoy están en promedio en ganancia; debajo, están bajo el agua — eso es contexto de quién está cómodo, nunca permiso para entrar. En la Estrategia B, VWAP es solo apoyo: deciden el límite, la confirmación envolvente y el acuerdo 15m/5m/1m, o ESPERA. Módulo 4." },
    { id: "ema", label: "VERIFIED", re: /(ema|exponential moving|media movil exponencial|moving average)/,
      en: "EMA is an exponentially weighted moving average — recent closes count more, which is why EMA 9 reacts faster than EMA 21, and EMA 200 describes the long trend, not today's entry. Stacked, sloping EMAs describe trend context; flat, tangled EMAs describe a range, where boundary discipline matters more. An EMA cross alone is not a setup and never overrides a missing boundary or confirmation. Module 3.",
      es: "EMA es una media móvil ponderada exponencialmente — los cierres recientes pesan más, por eso la EMA 9 reacciona más rápido que la EMA 21, y la EMA 200 describe la tendencia larga, no la entrada de hoy. EMAs ordenadas e inclinadas describen contexto de tendencia; EMAs planas y enredadas describen un rango, donde manda la disciplina del límite. Un cruce de EMA solo no es una configuración y nunca reemplaza un límite o una confirmación que falta. Módulo 3." },
    { id: "rsi", label: "VERIFIED", re: /(rsi|relative strength|divergence|divergencia)/,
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
      en: "Position sizing is division, not courage: contracts = risk budget divided by per-contract risk, rounded DOWN. Per-contract risk = stop distance in points x $2 per point (MNQ) plus estimated fees and slippage. Example with placeholder costs — NOT APPROVED, education only: a 15-point stop is $30 of price risk per MNQ contract before costs. Paper rules here: exactly 1 MNQ, $369 maximum planned risk including costs, $600 daily paper limit. If the math says zero contracts, the answer is WAIT — never widen the stop to make it fit. Module 6.",
      es: "El tamaño de posición es división, no valentía: contratos = presupuesto de riesgo dividido entre riesgo por contrato, redondeado hacia ABAJO. Riesgo por contrato = distancia del stop en puntos x $2 por punto (MNQ) más comisiones y deslizamiento estimados. Ejemplo con costos de marcador — NO APROBADO, solo educación: un stop de 15 puntos es $30 de riesgo de precio por contrato MNQ antes de costos. Reglas en papel aquí: exactamente 1 MNQ, $369 de riesgo máximo planificado incluyendo costos, $600 de límite diario en papel. Si la matemática dice cero contratos, la respuesta es ESPERAR — nunca amplíes el stop para que quepa. Módulo 6." },
    { id: "journal", label: "VERIFIED", re: /(journal|diario|log my|registrar|review my trades|revisar mis operaciones)/,
      en: "Journal every decision — entries, WAITs, and rejects — with the evidence you saw, the rule you applied, planned risk, and what actually happened. Review by process, not by outcome: a rule-following loss is good execution; a rule-breaking win is a warning. Track rule-following rate separately from profit; the journal is where discipline becomes evidence you can measure. Modules 7 and 8.",
      es: "Registra cada decisión — entradas, ESPERA y rechazos — con la evidencia que viste, la regla que aplicaste, el riesgo planificado y lo que pasó en realidad. Revisa por proceso, no por resultado: una pérdida siguiendo las reglas es buena ejecución; una ganancia rompiendo reglas es una advertencia. Mide el cumplimiento de reglas separado de la ganancia; el diario es donde la disciplina se vuelve evidencia medible. Módulos 7 y 8." },
    { id: "psychology", label: "VERIFIED", re: /(revenge|venganza|fomo|tilt|overtrad|sobreoper|chasing|perseguir|fear|miedo|greed|codicia|psychology|psicologia|emotion|emocion)/,
      en: "The expensive emotions have names: FOMO buys the move you missed, revenge trading tries to win back a loss immediately, and overtrading turns boredom into commissions. The M&Q answer is procedural, not motivational: predefine risk, journal the decision including WAITs, and stop at the daily paper limit. A disciplined WAIT is a successful decision. We do not chase burning candles. Module 7.",
      es: "Las emociones caras tienen nombre: el FOMO compra el movimiento que perdiste, operar por venganza intenta recuperar una pérdida de inmediato, y sobreoperar convierte el aburrimiento en comisiones. La respuesta M&Q es procedimental, no motivacional: predefine el riesgo, registra la decisión incluyendo los ESPERA, y detente en el límite diario en papel. Un ESPERA disciplinado es una decisión exitosa. No perseguimos velas encendidas. Módulo 7." },
    { id: "session", label: "VERIFIED", re: /(session|sesion|market hours|horario|when.*(open|trade)|cuando.*(abre|operar)|overnight|globex)/,
      en: "MNQ trades nearly around the clock on CME Globex with a daily pause, but M&Q teaching anchors to the 9:30 AM-4:00 PM ET cash session, when volume and VWAP meaning are strongest. Thin overnight hours move on less participation, so the same pattern carries weaker evidence. Paper practice here follows session discipline: planned entries only inside the session window, flat by the close. Always verify current exchange hours before relying on them.",
      es: "MNQ opera casi todo el día en CME Globex con una pausa diaria, pero la enseñanza M&Q se ancla a la sesión 9:30 AM-4:00 PM ET, cuando el volumen y el significado de VWAP son más fuertes. Las horas nocturnas delgadas se mueven con menos participación, así que el mismo patrón lleva evidencia más débil. La práctica en papel aquí sigue disciplina de sesión: entradas planificadas solo dentro de la ventana de sesión, plano al cierre. Verifica siempre el horario actual de la bolsa antes de confiar en él." },
    { id: "confirm-wait-reject", label: "VERIFIED", re: /(confirm.*wait.*reject|confirmar.*esperar.*rechazar|decision framework|marco de decision)/,
      en: "Confirm / Wait / Reject is the decision framework: CONFIRM only at a range boundary with engulfing confirmation, 15m/5m/1m agreement, and planned risk inside the cap. WAIT when a piece is missing — mid-range, no confirmation, conflicting timeframes. REJECT when the move is over-extended or chasing would break discipline. You press the decision; I coach the reasoning. Journal all three.",
      es: "Confirmar / Esperar / Rechazar es el marco de decisión: CONFIRMA solo en el límite del rango con confirmación envolvente, acuerdo 15m/5m/1m y riesgo planificado dentro del límite. ESPERA cuando falta una pieza — centro del rango, sin confirmación, temporalidades en conflicto. RECHAZA cuando el movimiento está sobreextendido o perseguir rompería la disciplina. Tú presionas la decisión; yo guío el razonamiento. Registra las tres." }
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
  /* Role framing: same evidence, three jobs. Guardrails pass through. */
  function frameAnswer(r, role, lang, ctx) {
    var es = lang === "es";
    r = r || {}; role = ["lesson", "coach", "research"].indexOf(role) >= 0 ? role : "lesson";
    r.role = role; r.label = r.label || "VERIFIED";
    if (/never give signals|nunca doy señales|No profit promises|Sin promesas de ganancias|scripted fallback mode|modo guiado \(scripted/.test(r.text || "")) return r;
    if (role === "research") {
      r.text = (es ? "INVESTIGA · " : "RESEARCH · ") + labelText(r.label, es) + "\n" +
        (es ? "Evidencia: " : "Evidence: ") + r.text + "\n" +
        (es ? "Interpretación IA: esto describe contexto, no una instrucción; la ejecución pertenece a EL EJECUTOR (THE ENFORCER), nunca al Maestro. " :
              "AI interpretation: this describes context, not an instruction; execution belongs to THE ENFORCER, never the Teacher. ") +
        (es ? "Riesgo: si la evidencia falta o no se puede verificar, la decisión disciplinada es ESPERAR. " :
              "Risk: if evidence is missing or unverifiable, the disciplined decision is WAIT. ") +
        (es ? "Diario: registra la evidencia, la etiqueta y tu decisión — también los ESPERA." :
              "Journal: log the evidence, the label, and your decision — including WAITs.");
    } else if (role === "coach") {
      var hasCtx = ctx && ctx.scenario;
      r.text = (es ? "GUÍA · Paso 1: marca los límites del rango de 15m. Paso 2: ¿hay confirmación envolvente en el límite? Paso 3: ¿acuerdan 15m/5m/1m? Paso 4: riesgo planificado dentro del límite, o ESPERA. " :
                    "COACH · Step 1: mark the 15m range boundaries. Step 2: engulfing confirmation at the boundary? Step 3: do 15m/5m/1m agree? Step 4: planned risk inside the cap, or WAIT. ") +
        (hasCtx ? "" : (es ? "Sin contexto del simulador no invento el gráfico: abre el ejercicio o descríbeme lo que ves. " :
                            "Without simulator context I will not invent the chart: open the exercise or describe what you see. ")) +
        r.text + (es ? " Tú presionas Confirmar, Esperar o Rechazar — yo nunca opero por ti." :
                       " You press Confirm, Wait, or Reject — I never trade for you.");
    } else {
      r.text = (es ? "LECCIÓN · " : "LESSON · ") + labelText(r.label, es) + " — " + r.text +
        (es ? " Compruébate: ¿puedes explicarlo en una frase y decir qué evidencia lo confirmaría?" :
              " Check yourself: can you explain it in one sentence and name the evidence that would confirm it?");
    }
    if (!r.followups) r.followups = T[lang].roleChips[role].slice();
    return r;
  }

  /* ---- Voice out (browser TTS; honest fallback) ---- */
  function pickVoice() {
    if (!("speechSynthesis" in window)) return null;
    var male = ["david","christopher","eric","jorge","raul","pablo","daniel","male","masculino"];
    var female = ["zira","aria","jenny","paulina","lucia","sabina","female","femenina","google espanol","google us english"];
    var best = null, bs = -1e9;
    speechSynthesis.getVoices().forEach(function (v) {
      if (!v.lang.toLowerCase().startsWith(state.lang)) return;
      var s = 0, n = norm(v.name + " " + v.voiceURI);
      male.forEach(function (h) { if (n.indexOf(h) >= 0) s += 90; });
      female.forEach(function (h) { if (n.indexOf(h) >= 0) s -= 110; });
      if (s > bs) { bs = s; best = v; }
    });
    return best;
  }
  var statusEl = null, rootEl = null;
  function setStatus(s) { if (statusEl) statusEl.textContent = s; }
  function setFace(face) {
    if (!rootEl) return;
    rootEl.dataset.face = face;
    rootEl.classList.toggle("speaking", face === "speaking");
    rootEl.classList.toggle("listening", face === "listening");
    rootEl.classList.toggle("thinking", face === "thinking");
    var b = rootEl.querySelector(".badge");
    if (b) b.textContent = t().face + " · " + (face === "listening" ? t().listening : face === "speaking" ? t().speaking : face === "thinking" ? t().thinking : t().idle);
  }
  function speak(text) {
    if (state.muted || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    var v = pickVoice();
    String(text).split(/(?<=[.!?])\s+/).forEach(function (part) {
      if (!part.trim()) return;
      var u = new SpeechSynthesisUtterance(part);
      u.lang = state.lang === "es" ? "es-MX" : "en-US";
      if (v) u.voice = v;
      u.pitch = 0.82; u.rate = (state.lang === "es" ? 0.86 : 0.88) * (state.rate || 1);
      u.onstart = function () { setStatus(t().speaking); setFace("speaking"); };
      u.onend = function () {
        if (!("speechSynthesis" in window) || !speechSynthesis.speaking) {
          setStatus(t().idle); setFace("idle");
          if (state.handsFree && !state.muted && window.__mqTeacherListen) setTimeout(window.__mqTeacherListen, 350);
        }
      };
      speechSynthesis.speak(u);
    });
  }
  function stopSpeaking() {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    setFace("idle");
    setStatus(t().idle);
  }

  /* ---- Floating tile UI (~1.5in corner avatar, sway, draggable) ---- */
  function build() {
    if (document.getElementById("mq-teacher")) return;
    var base = (document.currentScript && document.currentScript.src || "").replace(/assets\/teacher-widget\.js.*$/, "");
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
      "#mq-teacher button:focus-visible,#mq-teacher input:focus-visible{outline:3px solid #fff;outline-offset:2px}" +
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
      "#mq-teacher .log p{margin:.4em 0}@media(max-width:480px){#mq-teacher .tile{width:112px;height:112px}}";
    document.head.appendChild(css);
    var root = document.createElement("div");
    root.id = "mq-teacher"; rootEl = root;
    root.innerHTML =
      '<div class="panel" role="dialog" aria-label="M&Q Teacher">' +
      '<video id="mq-video" controls playsinline preload="metadata" poster="' + base + 'gv2-en.jpg" src="' + base + 'professor-greeting-v2-EN.mp4"></video>' +
      '<div class="mode" id="mq-mode"></div><div class="ctx" id="mq-ctx"></div>' +
      '<div class="tabs" role="tablist"><button role="tab" data-role="lesson"></button><button role="tab" data-role="coach"></button><button role="tab" data-role="research"></button></div>' +
      '<div class="roleDesc" id="mq-roleDesc"></div>' +
      '<div class="log" id="mq-log" aria-live="polite"></div>' +
      '<div id="mq-chips"></div>' +
      '<label class="mode" id="mq-status"></label>' +
      '<input id="mq-q" type="text" autocomplete="off">' +
      '<div><button id="mq-ask"></button><button class="ghost" id="mq-mic"></button>' +
      '<button class="ghost" id="mq-stop"></button><button class="ghost" id="mq-lang">ES</button></div>' +
      '<div><button class="ghost" id="mq-repeat"></button><button class="ghost" id="mq-slower"></button>' +
      '<button class="ghost" id="mq-hands" aria-pressed="false"></button></div>' +
      '<div><button id="mq-sim" style="width:100%"></button></div>' +
      '<div><button class="ghost" id="mq-trader" style="width:100%"></button></div>' +
      '<div><button class="ghost" id="mq-mute"></button><button class="ghost" id="mq-min"></button>' +
      '<button class="ghost" id="mq-hide"></button></div></div>' +
      '<div class="tile" id="mq-tile" role="button" tabindex="0" aria-label="Open M&Q Teacher">' +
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
      root.querySelector("#mq-mic").textContent = "🎙 " + t().mic;
      root.querySelector("#mq-stop").textContent = t().stop;
      root.querySelector("#mq-sim").textContent = "▶ " + t().sim;
      root.querySelector("#mq-trader").textContent = t().trader;
      root.querySelector("#mq-lang").textContent = state.lang === "en" ? "ES" : "EN";
      root.querySelectorAll(".tabs button").forEach(function (b) {
        b.textContent = t().roles[b.dataset.role];
        b.setAttribute("aria-selected", state.role === b.dataset.role ? "true" : "false");
      });
      root.querySelector("#mq-roleDesc").textContent = t().roleDesc[state.role];
      root.querySelector("#mq-repeat").textContent = t().repeat;
      root.querySelector("#mq-slower").textContent = t().slower;
      var hb = root.querySelector("#mq-hands");
      hb.textContent = t().handsFree; hb.setAttribute("aria-pressed", state.handsFree ? "true" : "false");
      root.querySelector("#mq-mute").textContent = state.muted ? t().unmute : t().mute;
      root.querySelector("#mq-min").textContent = t().minimize;
      root.querySelector("#mq-hide").textContent = t().hide;
      var vid = root.querySelector("#mq-video");
      var wantSrc = base + (state.lang === "es" ? "professor-greeting-v2-ES.mp4" : "professor-greeting-v2-EN.mp4");
      if (vid && vid.getAttribute("src") !== wantSrc) vid.setAttribute("src", wantSrc);
      input.placeholder = t().ask; setStatus(t().idle);
      var chips = root.querySelector("#mq-chips");
      chips.innerHTML = "";
      (state.followups && state.followups.length ? state.followups : t().roleChips[state.role]).forEach(function (label) {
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
    function say(text) {
      state.history.push({ role: "teacher", teacherRole: state.role, text: text }); state.history = state.history.slice(-30);
      persist(); render(); speak(text);
    }
    function lastTeacherText() {
      var h = state.history.filter(function (x) { return x.role === "teacher"; }).pop();
      return h ? h.text : t().greeting;
    }
    /* Optional read-only gateway: only if the page explicitly configures
       window.MQTeacherGatewayUrl. No key in browser, no cost, and any
       failure falls back to the labeled scripted answer. */
    function tryGateway(q, fallback) {
      var url = window.MQTeacherGatewayUrl;
      if (!url || !window.fetch) { say(fallback.text); return; }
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
                                     " [Read-only gateway; the Teacher never gives buy/sell instructions.]"));
        })
        .catch(function () {
          clearTimeout(timer);
          say(fallback.text + (state.lang === "es" ? " [Puerta de enlace no disponible — respuesta guiada etiquetada.]" :
                                                     " [Gateway unavailable — labeled scripted fallback answer.]"));
        });
    }
    function ask(q) {
      q = String(q || "").trim(); if (!q) return;
      state.history.push({ role: "student", text: q }); persist(); render();
      setFace("thinking"); setStatus(t().thinking);
      var ctx = Object.assign({}, state.context || {}, { pageContext: state.page, history: state.history, role: state.role, lastTopic: state.lastTopic });
      var r = answerQuestion(q, ctx, state.lang);
      if (r.topic) state.lastTopic = r.topic;
      if (r.followups) state.followups = r.followups;
      if (r.action === "stop") { state.handsFree = false; stopSpeaking(); say(r.text); return; }
      if (r.action === "slower") { state.rate = Math.max(0.6, (state.rate || 1) * 0.8); persist(); say(lastTeacherText()); return; }
      if (r.action === "handsfree") { state.handsFree = !state.handsFree; persist(); render(); say(r.text); return; }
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
    tile.addEventListener("click", function () {
      root.classList.toggle("open");
      if (root.classList.contains("open") && !state.history.length) say(t().greeting);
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
    root.querySelector("#mq-stop").onclick = function () { state.handsFree = false; persist(); render(); stopSpeaking(); };
    root.querySelectorAll(".tabs button").forEach(function (b) {
      b.onclick = function () { state.role = b.dataset.role; state.followups = null; persist(); render(); say(t().roles[state.role] + " — " + t().roleDesc[state.role]); };
    });
    root.querySelector("#mq-repeat").onclick = function () { speak(lastTeacherText()); };
    root.querySelector("#mq-slower").onclick = function () { state.rate = Math.max(0.6, (state.rate || 1) * 0.8); persist(); speak(lastTeacherText()); };
    root.querySelector("#mq-hands").onclick = function () {
      state.handsFree = !state.handsFree; persist(); render();
      if (state.handsFree) listen();
    };
    root.querySelector("#mq-sim").onclick = function () { ask(state.lang === "es" ? "Maestro, llévame al simulador" : "Teacher, take me to the simulator"); };
    root.querySelector("#mq-trader").onclick = function () {
      say(twoIntelligences(state.lang === "es"));
      persist(); location.href = base + "training-mode.html#p-real-dashboard";
    };
    root.querySelector("#mq-lang").onclick = function () { state.lang = state.lang === "en" ? "es" : "en"; persist(); render(); };
    root.querySelector("#mq-mute").onclick = function () { state.muted = !state.muted; if (state.muted) stopSpeaking(); persist(); render(); };
    root.querySelector("#mq-min").onclick = function () { root.classList.toggle("min"); };
    root.querySelector("#mq-hide").onclick = function () { root.classList.remove("open"); };
    function listen() {
      stopSpeaking(); /* interrupt: student voice wins */
      var R = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!R) { state.handsFree = false; persist(); render(); say(t().unsupportedMic); input.focus(); return; }
      var r = new R(); r.lang = state.lang === "es" ? "es-MX" : "en-US"; r.interimResults = false;
      setStatus(t().listening); setFace("listening");
      r.onresult = function (e) { setFace("thinking"); ask(e.results[0][0].transcript); };
      r.onerror = function (e) {
        setFace("idle"); setStatus(t().idle);
        if (e && (e.error === "not-allowed" || e.error === "service-not-allowed")) {
          state.handsFree = false; persist(); render(); say(t().micDenied); input.focus();
        }
      };
      r.onend = function () { if (root.dataset.face === "listening") { setFace("idle"); setStatus(t().idle); } };
      try { r.start(); } catch (e) { setFace("idle"); say(t().unsupportedMic); input.focus(); }
    }
    window.__mqTeacherListen = listen;
    root.querySelector("#mq-mic").onclick = listen;
    if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = function () {};
    render(); persist(); setFace("idle");
    window.MQTeacher = {
      setContext: function (ctx) { state.context = ctx; persist(); render(); },
      getContext: function () { return state.context; },
      setLesson: function (lesson, phase) { state.lesson = lesson; state.phase = phase; persist(); render(); },
      setLanguage: function (lang) { if (lang === "en" || lang === "es") { state.lang = lang; persist(); render(); } },
      getPageContext: function () { return state.page; },
      ask: ask, say: say, stop: stopSpeaking, listen: listen,
      setRole: function (role) { if (["lesson", "coach", "research"].indexOf(role) >= 0) { state.role = role; state.followups = null; persist(); render(); } },
      getRole: function () { return state.role; },
      mode: "scripted-fallback",
      intelligence: "teacher",
      roles: ["lesson", "coach", "research"]
    };
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { answerQuestion: answerQuestion, detectPageContext: detectPageContext, MODULES: MODULES, twoIntelligences: twoIntelligences, KNOWLEDGE: KNOWLEDGE, frameAnswer: frameAnswer, labelText: labelText, LABELS: LABELS };
    return;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
