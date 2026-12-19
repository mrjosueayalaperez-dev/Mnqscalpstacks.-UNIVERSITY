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
   Two intelligences: Teacher Intelligence lives here in the University
   (education). THE ENFORCER lives separately in the Command Center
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
  var state = { lang: "en", lesson: null, phase: null, context: null, page: null, history: [], muted: false, minimized: false };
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
      chips: ["What is the curriculum?", "Explain the two intelligences", "Why are we waiting here?", "What are the risk rules?"],
      greeting: "Hello, I am your M&Q University teacher. Ask me about the curriculum, this lesson, or the simulator — by voice or text. Education before execution. Knowledge is the legacy." },
    es: { title: "Maestro M&Q", mode: "INTELIGENCIA DOCENTE · MODO GUIADO — IA en vivo no conectada",
      ask: "Pregunta… ej. ¿Qué debo estudiar después?", send: "Preguntar", mic: "Micrófono", stop: "Detener",
      sim: "Llévame al simulador", trader: "EL EJECUTOR (THE ENFORCER) — espacio del panel (paper, vista del operador)",
      context: "Contexto", listening: "Escuchando…", speaking: "Hablando", idle: "Listo",
      unsupportedMic: "El micrófono no funciona en este navegador — escribe tu pregunta.",
      micDenied: "No se concedió permiso de micrófono — escribe tu pregunta.",
      noCtx: "Todavía no tengo el contexto de este ejercicio del simulador, así que no inventaré lo que muestra el gráfico. Abre el ejercicio o descríbeme lo que ves.",
      chips: ["¿Cuál es el currículo?", "Explica las dos inteligencias", "¿Por qué estamos esperando?", "¿Cuáles son las reglas de riesgo?"],
      greeting: "Hola, soy tu maestro de M&Q University. Pregúntame sobre el currículo, esta lección o el simulador — por voz o texto. Educación antes que ejecución. El conocimiento es el legado." }
  };
  function t() { return T[state.lang] || T.en; }

  function twoIntelligences(es) {
    return es ?
      "Dos inteligencias, dos trabajos separados. Yo soy la Inteligencia Docente: vivo aquí en M&Q University, enseño el currículo en inglés y español, y te guío en la simulación. EL EJECUTOR (THE ENFORCER) vive aparte, en el espacio del panel Command Center: es el lado de paper trading del operador, alimentado por sus agentes, y no es un aula para estudiantes. Aquí nunca doy señales ni opero; los estudiantes practican solo en simulación. El botón de abajo abre la explicación y el enlace de ese espacio." :
      "Two intelligences, two separate jobs. I am the Teacher Intelligence: I live here in M&Q University, teach the curriculum in English and Spanish, and guide you in simulation. THE ENFORCER lives separately, in the Command Center dashboard slot: that is the operator's paper-trading side, fed by its agents, and it is not a student classroom. Here I never give signals and never trade; students practice in simulation only. The button below opens the explanation and link for that slot.";
  }

  /* ---- Context-grounded answers (pure; unit-testable) ----
     ctx: structured simulator context and/or { pageContext }.
     Never fabricates prices, signals, agent results, or profit. */
  function answerQuestion(rawQ, ctx, lang) {
    var q = norm(rawQ); lang = lang === "es" ? "es" : "en";
    var es = lang === "es";
    ctx = ctx || {};
    var page = ctx.pageContext || null;
    var wantsGo = /(take me|open|go to|show me|visit|llevame|abre|ir a|muestrame|visita)/.test(q);

    /* Guardrails first: live price / signal / personal advice. */
    if (/(current price|price of mnq|precio actual|precio del mnq|where is mnq|donde esta el mnq|live quote|cotizacion en vivo)/.test(q) ||
        /(should i (buy|sell|long|short|enter|trade)|debo (comprar|vender|entrar|operar)|give me a signal|dame una senal|signal now|senal ahora|buy or sell|comprar o vender)/.test(q)) {
      return { text: es ?
        "No tengo precios en vivo y nunca doy señales: inventar uno sería deshonesto. Soy tu maestro de educación y simulación. Lo que sí puedo hacer es revisar contigo el marco: límite del rango, confirmación, acuerdo de temporalidades y riesgo planificado. Si falta una pieza, ESPERA." :
        "I have no live prices and I never give signals — inventing one would be dishonest. I am your education and simulation teacher. What I can do is review the framework with you: range boundary, confirmation, timeframe agreement, and planned risk. If one piece is missing, WAIT." };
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
      u.onstart = function () { setStatus(t().speaking); if (rootEl) rootEl.classList.add("speaking"); };
      u.onend = function () { setStatus(t().idle); if (rootEl) rootEl.classList.remove("speaking"); };
      speechSynthesis.speak(u);
    });
  }
  function stopSpeaking() {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    if (rootEl) rootEl.classList.remove("speaking");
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
      "@media (prefers-reduced-motion:reduce){#mq-teacher .tile img{animation:none!important;transform:none}}" +
      "#mq-teacher .log p{margin:.4em 0}@media(max-width:480px){#mq-teacher .tile{width:112px;height:112px}}";
    document.head.appendChild(css);
    var root = document.createElement("div");
    root.id = "mq-teacher"; rootEl = root;
    root.innerHTML =
      '<div class="panel" role="dialog" aria-label="M&Q Teacher">' +
      '<div class="mode" id="mq-mode"></div><div class="ctx" id="mq-ctx"></div>' +
      '<div class="log" id="mq-log" aria-live="polite"></div>' +
      '<div id="mq-chips"></div>' +
      '<label class="mode" id="mq-status"></label>' +
      '<input id="mq-q" type="text" autocomplete="off">' +
      '<div><button id="mq-ask"></button><button class="ghost" id="mq-mic"></button>' +
      '<button class="ghost" id="mq-stop"></button><button class="ghost" id="mq-lang">ES</button></div>' +
      '<div><button id="mq-sim" style="width:100%"></button></div>' +
      '<div><button class="ghost" id="mq-trader" style="width:100%"></button></div>' +
      '<div><button class="ghost" id="mq-mute">Mute</button><button class="ghost" id="mq-min">Minimize</button>' +
      '<button class="ghost" id="mq-hide">Hide</button></div></div>' +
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
      input.placeholder = t().ask; setStatus(t().idle);
      var chips = root.querySelector("#mq-chips");
      chips.innerHTML = "";
      t().chips.forEach(function (label) {
        var b = document.createElement("button");
        b.className = "chip"; b.type = "button"; b.textContent = label;
        b.onclick = function () { ask(label); };
        chips.appendChild(b);
      });
      log.innerHTML = state.history.slice(-8).map(function (h) {
        return "<p><b>" + (h.role === "teacher" ? t().title : "You") + ":</b> " + esc(h.text) + "</p>";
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
      var ctx = Object.assign({}, state.context || {}, { pageContext: state.page, history: state.history });
      var r = answerQuestion(q, ctx, state.lang);
      say(r.text);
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
    root.querySelector("#mq-stop").onclick = stopSpeaking;
    root.querySelector("#mq-sim").onclick = function () { ask(state.lang === "es" ? "Maestro, llévame al simulador" : "Teacher, take me to the simulator"); };
    root.querySelector("#mq-trader").onclick = function () {
      say(twoIntelligences(state.lang === "es"));
      persist(); location.href = base + "training-mode.html#p-real-dashboard";
    };
    root.querySelector("#mq-lang").onclick = function () { state.lang = state.lang === "en" ? "es" : "en"; persist(); render(); };
    root.querySelector("#mq-mute").onclick = function () { state.muted = !state.muted; if (state.muted) stopSpeaking(); this.textContent = state.muted ? "Unmute" : "Mute"; persist(); };
    root.querySelector("#mq-min").onclick = function () { root.classList.toggle("min"); };
    root.querySelector("#mq-hide").onclick = function () { root.classList.remove("open"); };
    root.querySelector("#mq-mic").onclick = function () {
      var R = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!R) { say(t().unsupportedMic); return; }
      var r = new R(); r.lang = state.lang === "es" ? "es-MX" : "en-US"; r.interimResults = false;
      setStatus(t().listening);
      r.onresult = function (e) { ask(e.results[0][0].transcript); };
      r.onerror = function (e) { setStatus(t().idle); say(e && e.error === "not-allowed" ? t().micDenied : t().unsupportedMic); };
      r.onend = function () { if (!root.classList.contains("speaking")) setStatus(t().idle); };
      try { r.start(); } catch (e) { say(t().unsupportedMic); }
    };
    if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = function () {};
    render(); persist();
    window.MQTeacher = {
      setContext: function (ctx) { state.context = ctx; persist(); render(); },
      getContext: function () { return state.context; },
      setLesson: function (lesson, phase) { state.lesson = lesson; state.phase = phase; persist(); render(); },
      setLanguage: function (lang) { if (lang === "en" || lang === "es") { state.lang = lang; persist(); render(); } },
      getPageContext: function () { return state.page; },
      ask: ask, say: say, stop: stopSpeaking,
      mode: "scripted-fallback",
      intelligence: "teacher"
    };
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { answerQuestion: answerQuestion, detectPageContext: detectPageContext, MODULES: MODULES, twoIntelligences: twoIntelligences };
    return;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
