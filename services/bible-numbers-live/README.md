# Bible Numbers live quiz

The website stays a static Pages export. The live room API is a separate Cloudflare Worker using one SQLite Durable Object per room, per ADR-0049. The existing production API origin is https://paulzhang-bible-numbers-live.paulzhang901.workers.dev.

With authorized credentials for the existing account, run `npx wrangler@4.131.1 deploy --config wrangler.toml` in this directory, then check /health on the URL returned. Never overwrite an unrelated Worker.

The public browser files live under `public/library/games/bible-numbers/live/`; they use the same-site v3 audio. From this directory, after `npm ci`, run `npx esbuild ui.js --bundle --minify --outfile=../../public/library/games/bible-numbers/live/app.js`; keep the existing generated-file lint banner and the bundled QR license notice. The production API setting is the exact Worker HTTPS origin, not an access secret.

Rooms cap at 50, expire four hours after creation, and require no participant accounts. Do not send personal or contact information. The website release follows the existing PR, CI and main-only Pages publication.
