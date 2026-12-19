# Bible Numbers live quiz

The website stays a static Pages export. The live room API is a separate Cloudflare Worker using one SQLite Durable Object per room, per ADR-0049. The existing production API origin is https://paulzhang-bible-numbers-live.paulzhang901.workers.dev.

With authorized credentials for the existing account, run `npx wrangler@4.131.1 deploy --config wrangler.toml` in this directory, then check /health on the URL returned. Never overwrite an unrelated Worker.

The public browser files live under `public/library/games/bible-numbers/live/`; they use the same-site v3 audio. From this directory, after `npm ci`, run `npx esbuild ui.js --bundle --minify --outfile=../../public/library/games/bible-numbers/live/app.js`; keep the existing generated-file lint banner and the bundled QR license notice. The production API setting is the exact Worker HTTPS origin, not an access secret.

Rooms cap at 50, expire four hours after creation, and require no participant accounts. Do not send personal or contact information. The website release follows the existing PR, CI and main-only Pages publication.

### Bilingual live choices

The player and host screens show English with Simplified Chinese immediately below each shuffled option. This is frontend-only: the room still submits the same option index and only the Worker scores and reveals the answer. The bundled lookup is a plain option-to-label glossary (not a question-to-answer index). Existing Chinese wording is reused where it fits; `choice-zh-glosses.json` supplies unmatched distractors and generic wording for context-dependent entries. After editing question options or Chinese glosses, run `node services/bible-numbers-live/build-choice-zh.mjs` from the repository root and rebuild the browser bundle as documented above.

### Library games using this service

The permanent game keys are `bible` (Bible Voyage), `ea` (Tax Adventure in the Clouds), and `john` (Bible English Adventure). They share the browser build with Numbers but use fixed `/games/<game>/rooms` API paths and isolated room names. The original `/rooms` protocol and Numbers object names do not change. Both catalogue locales and each solo player link to `/library/games/live/<game>/`.

The worker-only banks are drawn from the public solo content: 20 Bible Voyage rounds (all 100 original three-choice questions, Scripture references and existing audio); six EA rounds (30 existing questions, year-specific examples identified, and bilingual explanations; not filing advice); ten John rounds (50 selected comprehension, English vocabulary and grammar questions from chapter 1 and 2 public WEB/CUV lessons). No external audio services are called. Generate the three entry pages and the answer-free set-title list with `node services/bible-numbers-live/build-shared-pages.mjs`, then use the normal browser build. Rebuild Bible Voyage data with `node services/bible-numbers-live/build-voyage-bank.mjs public/library/games/bible.html services/bible-numbers-live/worker/bible.json public`. Do not renumber live sets or questions while existing rooms are active.
