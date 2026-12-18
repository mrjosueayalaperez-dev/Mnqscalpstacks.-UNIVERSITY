# M&Q University — Persistent Interactive Teacher
## Architecture & Cost Proposal (Phase 0–3)

**Date:** December 18, 2026 · **Status:** PROPOSAL ONLY — no purchase, no account connection, no merge authorized by this document
**Context:** Static GitHub Pages site · free bilingual EN/ES futures education · simulation only · no broker connection · no profit promises, ever
**Existing assets:** `teacher-studio.html` (12 lessons), `learning-center.html` (simulator Confirm/Wait/Reject + Risk Lab $369 cap), scripted keyword Q&A, browser TTS (male voice), realistic teacher image `mq-teacher-realistic-3d-v1.jpg`, voice samples `teacher-voice-en/es-v2.mp3`

**Founder vision:** a floating ~1.5-inch circular/square teacher tile (like Muse's avatar on his screen) that persists from classroom into the simulator, guides by voice while the student presses the trades, and answers real questions — e.g. *"Why are we waiting here?"* — grounded in the live simulator state, with honest labeling when it falls back to scripted answers. No monthly cost preferred.

---

## 1. Executive recommendation

**Build in this order: A (zero-monthly) → B (free-tier server proxy) → C only if a paid gate is explicitly approved.**

| Phase | What student gets | Monthly cost | Founder decision needed |
|---|---|---|---|
| **0 — Persistent tile + honest states** | Floating teacher tile on every page, survives classroom→simulator navigation, animated portrait, tap-to-talk/text Q&A, clear LIVE AI / SCRIPTED / OFFLINE label | **$0** | Approve build (static only) |
| **1 — Enhanced scripted brain (Option A)** | Deterministic answers generated from structured simulator state (not just keywords), EN/ES parity, improved browser voice handling | **$0** | Phone test EN/ES |
| **2 — Real conversational AI (Option B)** | LLM answers grounded in simulator JSON via a server proxy; free-tier Groq (LLM+Whisper) and/or Cloudflare Workers AI; browser TTS stays default | **$0 at pilot scale** (free tiers); hard caps so it can never surprise-bill | Approve free account(s) + key placed server-side by founder hand |
| **3 — True lip-sync video (Option C)** | Photoreal talking face (Simli BYO-stack cheapest; HeyGen/Tavus premium) | **$10–$99+/mo** + per-minute burn | Explicit paid approval + concurrency math |

The single most important finding: **real conversational AI no longer requires a monthly bill at pilot scale** (Groq/Cloudflare free tiers, Dec 2026), but **true lip-synced video still does** — and its per-minute billing runs *while the teacher is silently waiting* in the simulator, which is exactly our main use case. That mismatch is why video is Phase 3, not Phase 1.

---

## 2. How "persistent" works on a static GitHub Pages site

There is no server session to persist. Persistence is client-side, and it works:

- **One shared widget:** `teacher-widget.js` + `teacher-widget.css` included on every page (classroom, simulator, Risk Lab). The tile is a fixed-position element (~96–120 px ≈ 1.5 in on a phone, circular crop of the existing realistic image, expandable to a square panel on tap).
- **State survives navigation:** language, lesson, simulator context, conversation turns, mute/voice settings, and tile position stored in `sessionStorage` (per-visit) with a small `localStorage` subset (language, voice on/off). On each page load the widget re-mounts and restores — to the student it never left.
- **Simulator context contract:** the simulator publishes a structured state object the teacher reads, e.g.
  ```json
  { "lang":"en", "lesson":7, "sim":{"price":27550,"rangeHigh":27620,"rangeLow":27480,
    "signal":"WAIT","reason":"mid_range_no_confirmation","riskCapUSD":369,
    "plannedRiskUSD":null,"position":"flat","lastDecision":"WAIT"} }
  ```
  Both the scripted brain (Phase 1) and the LLM (Phase 2) answer **only from this object + the lesson text** — never from invented market data. If a field is missing, the teacher says so.
- **Honest state label (always visible on the tile):** `● LIVE AI` / `● SCRIPTED` / `● OFFLINE — scripted answers`. Fallback is a feature, not a failure to hide.
- **Not available:** true Picture-in-Picture across apps / over other websites is not reliably available on Android browsers for this use; the tile persists *within* M&Q University pages. That matches the vision (classroom→simulator) without overpromising.

**Animated portrait (Phases 0–2):** subtle CSS/canvas idle motion (breathing scale, blink via eyelid overlay or crossfade, head tilt) + mouth-flap approximation synced to speech timing. It must be labeled honestly in the UI/about text as an *animated portrait*, not live video and not a real person. At 1.5 inches, this reads surprisingly well; it will not fool anyone at full screen, and we don't claim it does.

---

## 3. Browser speech reality check (Android-first)

Sources checked Dec 2026 (see §9).

**Text-to-speech (`speechSynthesis`) — safe default.**
- Works in every current major browser including Chrome/Samsung Internet/Firefox on Android; voices come from the device's Android TTS engine (Google/Samsung/third-party), so **the same student hears a different voice on a different phone** — we can prefer male EN/ES voices by name/lang matching but cannot guarantee the founder's approved voice.
- Quirks to engineer around: voice list is empty until `voiceschanged` fires; Chrome network voices cut off after ~15 seconds (split into sentence-sized utterances); `pause()` is unreliable on Android Chrome (use stop-and-restart); first `speak()` must be inside a tap handler or audio is silently dropped (hence the existing tap-to-enable pattern — keep it).
- Privacy: local voices stay on-device; network voices (`localService:false`) send text to Google/Microsoft. Prefer local voices in selection order and disclose in the privacy note.

**Speech-to-text (`SpeechRecognition`) — progressive enhancement only.**
- Chrome/Edge/Safari expose it (mostly `webkit`-prefixed); **Firefox for Android has none**; in Chrome, audio is sent to Google's servers by default (not private, dies offline).
- Therefore: mic button appears only when supported, text input is always one tap away, and the UI discloses "voice input is processed by your browser provider" in EN/ES. Server-side Whisper (Phase 2) gives every browser the same transcript and is the better long-term path.

**In-browser neural TTS (Kokoro/Piper) — optional, not default.**
- Kokoro-82M (Apache-2.0) runs in-browser via WebGPU/WASM with good quality and 3 Spanish voices among 54, but the model download is **~86–90 MB** — too heavy as a default for phone-first students on mobile data. Piper voices are smaller per-voice and WASM-only. Offer Kokoro only as an explicit opt-in "download better voice (Wi-Fi recommended)" in a later phase, cached after first download. HeadTTS (MIT, Kokoro-based) additionally emits viseme timestamps — useful if we later drive a 3D avatar — but is English-only today, which breaks EN/ES parity.

---

## 4. Option A — Zero-monthly, browser-only enhanced fallback

**What it is:** Phase 0 tile + a much smarter scripted brain. Instead of keyword matching alone, answers are **generated from the simulator state object** with EN/ES templates:

- *"Why are we waiting here?"* → reads `signal=WAIT`, `reason=mid_range_no_confirmation`, price vs. range boundaries → "We're mid-range at 27,550, between 27,480 and 27,620. No boundary, no confirmation — the plan says wait. / Estamos en medio del rango…" Numbers come from the sim, so answers are correct by construction and can never hallucinate a price.
- Coverage: why wait / why confirm / why reject, risk cap $369 explanation, what is VWAP/EMA/range (lesson glossary), what happens if I press Confirm now, lesson recap, "say that in Spanish/English."
- Unknown question → honest scripted fallback: "I don't have a scripted answer for that yet — here's the closest lesson section," labeled `SCRIPTED`.

**Cost: $0/month, $0 per student, no accounts, no keys, no privacy exposure beyond browser speech.** Scales to 33,699 students for free because GitHub Pages serves static files.

**Limits:** cannot truly converse; novel questions get the fallback. Voice identity varies by phone. This is the permanent safety net under every later phase — if Phase 2/3 providers die or quotas exhaust, the teacher degrades to A, never to silence.

---

## 5. Option B — Low-cost server proxy (recommended Phase 2)

**Pattern:** GitHub Pages stays static. A small proxy service holds all API keys server-side (never in page JS — a key in GitHub Pages is a public key), enforces rate limits and budget caps, injects the guardrail system prompt + simulator JSON, and returns text (and optionally audio). This mirrors the existing Render backend pattern (secrets in service env, founder-typed).

**Where to host the proxy:**
- **Existing Render backend:** marginal $0 if capacity allows, but couples the public student-facing teacher to the paper-trading backend — a student-traffic incident must never touch the trading system. If used, isolate routes, quotas, and failure modes completely. *Not recommended as first choice for that reason.*
- **New Render free service:** $0 but spins down after 15 min idle, ~1 min cold start — a student asking their first question waits a minute. Starter (always-on, 0.5 CPU/512 MB) is **$7/mo**.
- **Cloudflare Workers (free):** 100,000 requests/day, no sleep, edge latency — and Workers AI is on the same account. Best free proxy host found. New account/learning curve is the trade-off.

**Provider stack (Dec 2026 pricing, §9):**

| Layer | Recommended | Free tier | Paid rate after | Notes |
|---|---|---|---|---|
| LLM | **Groq** `gpt-oss-120b/20b` | 30 req/min, **1,000 req/day, 200k tokens/day**, no card | ~$0.17–0.33 / $0.36–0.71 per 1M in/out tokens | Fast; no training on API data; no retention by default; ZDR self-service |
| LLM (alt/backup) | **Cloudflare Workers AI** | **10,000 neurons/day** (≈190–685 short answers/day depending on model) | $0.011/1k neurons; Workers Paid min $5/mo | Same account as proxy; Cloudflare states no training on customer content |
| LLM (avoid free) | Gemini free tier | Free tokens, limits only visible in AI Studio | Flash-Lite from $0.10/$0.40 per 1M | **Free-tier content is used to improve Google products, human reviewers may read it** — wrong default for student voice/questions |
| STT | **Groq Whisper** large-v3-turbo | 20 req/min, 2,000/day, **8 audio-hours/day** | $0.04/audio-hour | Same key as LLM; EN/ES strong |
| TTS (default) | Browser `speechSynthesis` | $0 | — | Voice varies by phone (see §3) |
| TTS (upgrade) | **Deepgram Aura-2** (EN+ES voices) | **$200 signup credit, no card, no expiry** (reported) | $0.030/1k chars | Consistent male EN/ES voice identity; Aura-1 is EN-only |
| TTS (premium) | ElevenLabs Flash/Turbo | 10k chars/mo **but no commercial license on Free** | $0.04/1k chars; Starter $6/mo | Best quality; free tier legally unusable for a public product — do not build on it |
| TTS (avoid now) | OpenAI `tts-1`/`gpt-4o-mini-tts` | none | ~$0.015/min speech | **Shutdown announced Jan 6, 2027**; replacement is Realtime-only — don't build new work on a retiring endpoint |
| Speech-to-speech | OpenAI Realtime mini | none | ~$0.02–0.04/min | Lovely latency, but every idle minute in the simulator bills; wrong shape for "wait with me" |

**Worked cost per student session** (20-min simulator session, 10 questions, ~700-char answers, ~950 tokens/question):
- Groq LLM+Whisper on free tier: **$0** — but the *shared* daily ceiling is ~210 questions/day across **all** students (200k tokens/day ÷ ~950). Fine for pilot/founder testing; a classroom of 30 students asking 10 questions each = 300/day exceeds it → fallback to scripted (labeled) or paid.
- Paid Groq at that volume: ~950 tokens ≈ **$0.0004/question** → 10,000 questions ≈ **$4**. LLM text is effectively free at our scale; voice and video are the costs.
- Deepgram Aura-2 voice: 700 chars ≈ **$0.021/answer**, $0.21/session; the $200 credit ≈ 9,500 answers. Browser TTS keeps this at $0 until voice identity becomes the priority.
- **Budget guardrails (mandatory):** per-IP/session daily question cap, global daily token/character cap, max answer length, cached answers for common questions, and a kill switch that drops everyone to Option A. Worst case is a labeled fallback, never a surprise bill. No auto-recharge/top-up enabled without founder approval.

**Guardrails in the prompt + code (not prompt alone):** answer only from simulator JSON + lesson corpus; simulation-only framing in every trade-adjacent answer; no profit promises, no personalized financial advice, no broker/live-trade instructions; refuse/redirect off-topic; EN/ES parity (answer in the student's language); if state is stale/missing, say so. Log minimization: no audio storage, no student names required, questions logged only in aggregate counts unless founder decides otherwise.

---

## 6. Option C — Higher-quality avatar provider (Phase 3, paid gate)

True lip-synced photoreal video from our teacher image. Dec 2026 market (§9):

| Provider | Model | Price | Free tier | Concurrency (the killer) |
|---|---|---|---|---|
| **Simli** | Face only — bring your own STT/LLM/TTS (fits Option B stack) | **~$0.01/min**; Hobby $10/mo=1,000 min, Pro $49=5,500 | 50 min/mo + $10 credit | Free **1**, Hobby **2**, Pro 10 simultaneous |
| HeyGen LiveAvatar | FULL (STT+LLM+voice incl.) or LITE (face only) | FULL ~$0.18–0.19/min, LITE ~$0.09/min; Essential **$99/mo** | 10 credits/mo | Unlimited on paid plans |
| Tavus | Full conversational replica | $22/mo=60 min ($0.37/min) → $0.24–0.35/min at scale | ~20 min/mo | 1 (Starter) → 15 (Business $975/mo) |
| D-ID | Talking-photo agents | ~$0.35–0.56/min | 14-day trial | Plan-dependent |

**Why this is Phase 3, not now:**
1. **Idle burn:** minutes bill while the teacher waits silently beside the simulator — our core scene. A 20-min session ≈ $0.20 (Simli) to $3.60 (HeyGen FULL) *per student*, before LLM/TTS in Simli's case.
2. **Concurrency caps** mean a real classroom breaks the cheap plans instantly (2 simultaneous students on Simli Hobby). HeyGen removes the cap at $99/mo.
3. **Vendor lock-in + likeness/consent paperwork** for a generated face, plus student audio/video streaming to a third party (privacy disclosure, possible minor students — needs a policy decision, §7).
4. Mitigation if/when approved: start video only while speaking, freeze-frame portrait while waiting — cuts burn ~80% but adds reconnect latency/complexity. Pilot on Simli free 50 min/mo (1 concurrent = founder testing only) before any paid step.

**Open-source middle path (no per-minute fee):** TalkingHead (MIT) renders a rigged 3D avatar with real viseme lip-sync entirely in-browser — but needs a GLB avatar with ARKit/Oculus blendshapes (our realistic JPG is not that), and built-in lip-sync languages don't include Spanish. Revisit only if we commission a rigged 3D teacher; the founder already ruled cartoonish 3D out, so quality risk is real.

---

## 7. Privacy, safety, and honesty requirements (all phases)

- **Disclosure EN/ES, one tap from the tile:** AI teacher, animated portrait vs. live video, simulation only, where voice/text is processed (browser provider / named API vendor), no recording storage, no broker connection, no profit promises.
- **Voice data:** microphone only on explicit tap, visible listening state, no wake-word/always-on. Student voice is sensitive (potentially minors — age policy is a founder/legal decision this proposal does not make; until decided, collect the minimum: no names, no accounts, no stored audio).
- **Free-tier traps:** Gemini free (training/human review), ElevenLabs free (no commercial license) — excluded above for cause. Groq/Cloudflare/OpenAI-API paid terms state no training by default (OpenAI retains abuse logs up to 30 days; Groq no retention by default + self-service ZDR).
- **Keys:** server-side env only, typed by founder hand into the host's secrets panel, never in chat/repo/page JS. Rotate if ever exposed. (Same rule as existing M&Q secrets handling.)
- **Abuse/cost attacks:** public endpoint = someone will script it. Rate limits, caps, caching, kill switch, and scripted fallback are launch requirements, not later hardening.

---

## 8. Phased plan with acceptance gates

**Phase 0 — Persistent tile (static, $0).** Shared widget, state restore across pages, animated portrait, tap-to-enable voice, honest state label, text+mic (where supported) input wired to existing scripted Q&A. *Gate: founder phone test — tile survives classroom→simulator, 375/390px layouts, EN/ES.*

**Phase 1 — Grounded scripted brain (static, $0).** Simulator state contract + template answers (why wait/confirm/reject, risk cap, glossary), sentence-chunked TTS, local-voice preference, fallback honesty. *Gate: 20-question EN + 20 ES test script answered correctly from sim state; zero invented numbers.*

**Phase 2 — Conversational AI via proxy ($0 pilot).** Cloudflare Worker (or isolated Render route — founder chooses) + Groq free LLM/Whisper, browser TTS default, caps/kill switch/cache, LIVE AI vs SCRIPTED labeling on every answer. Optional Deepgram Aura-2 voice if founder approves the free-credit signup. *Gate: founder approves account creation; key entered server-side by founder hand; cost dashboard shows $0; quota-exhaustion drill falls back to Phase 1 cleanly; EN/ES parity check.*

**Phase 3 — Lip-sync video (paid, explicit approval).** Simli free-tier pilot (founder-only concurrency) → decision packet with real per-session cost and concurrency math → only then a paid plan. *Gate: written founder approval naming provider, monthly cap, and student-privacy disclosure update.*

**Credential needs by phase:** P0/P1 none. P2: one Groq account (free, no card reported) and/or Cloudflare account; optional Deepgram account for $200 credit; keys → proxy env secrets only. P3: Simli/HeyGen/Tavus account + payment method (founder hand only).

**Recommendation in one line:** Approve Phase 0+1 now (free, static, reversible), pilot Phase 2 on free tiers behind hard caps, and defer Phase 3 video until student volume proves the per-minute/concurrency cost is worth paying.

---

## 9. Sources (checked December 2026; prices change — re-verify before any purchase)

- Web Speech API support/quirks: https://textintoaudio.com/browser-support · https://redbison.dev/blog/web-speech-api-guide
- Groq free tier/pricing (Dec 1–4, 2026 reads): https://aiforgeguide.com/groq-api-free-tier/ · https://startupcredits.fyi/blog/groq-api/
- Cloudflare Workers AI (10k neurons/day, $0.011/1k): https://imisofts.com/blog/cloudflare-workers-ai-pricing/ · https://fireweekly.com/products/workers-ai
- Gemini free tier + data use: https://deftrouter.com/blog/gemini-api-free-tier · https://datalatte.pro/blog/gemini-flash-api-local-business-automation
- ElevenLabs pricing/free license: https://startupcredits.fyi/blog/elevenlabs-pricing/ · https://aitoolcodes.com/guides/elevenlabs-api-pricing/
- Deepgram Aura pricing/$200 credit: https://texttolab.com/blog/deepgram-pricing · https://keenverdict.com/review/deepgram-aura
- OpenAI audio/Realtime pricing + Jan 2027 TTS shutdown: https://www.forasoft.com/blog/article/openai-realtime-api-pricing · https://mxchat.ai/openai-tts-pricing-chatbot-test/
- Avatar providers: https://spatialreal.ai/blog/ai-avatar-api-pricing · https://www.synthesia.io/post/best-interactive-ai-avatar-platforms · https://blog.akapulu.com/p/real-time-avatar-api-pricing-index/ · Simli: https://realtimeavatar.ai/compare/simli · https://talking-avatar.dev/compare/simli
- Render free vs Starter: https://actualdatabase.com/render-free-vs-starter-pricing/
- In-browser Kokoro/Piper/HeadTTS/TalkingHead: https://voice.glyphcall.com/kokoro-tts · https://github.com/met4citizen/TalkingHead
- API data-training/retention policies: https://parseclab.ai/blog/ai-api-providers-that-dont-train-on-your-data/ · https://plugsky.com/articles/free-ai-api-comparison-by-privacy

*Secondary sources summarizing vendor pricing pages, read Dec 2026. Any purchase decision requires re-checking the vendor's own pricing/terms that day. Nothing in this proposal connects, purchases, or merges anything.*
