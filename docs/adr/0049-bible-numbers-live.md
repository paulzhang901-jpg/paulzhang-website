# ADR-0049 — Bible Numbers live rounds

Status: Accepted for the owner-authorized scoped release, 2026-12-18
Owner: Paul Zhang
Classification: V1.5 bounded extension to Library learning games (ADR-0047).

## Decision

Add a separately titled live classroom mode below the existing Bible Numbers practice game. The single-player game and all other site pages remain unchanged. Keep the main website as the existing static Pages export and deploy a separate, narrowly named Cloudflare Worker backed by SQLite Durable Objects for synchronizing five-question rooms. Do not change DNS, website hosting, sign-in, taxonomy, tracking or the main-only release gates. The owner explicitly requested public QR participation and completed scoped Wrangler authorization for this deployment.

## Boundaries

- The QR is generated on the host device. It contains only the public join URL with a random room code; it never contains the host token. There is a room-code fallback, no participant account, and no request for contact information. Players use a classroom nickname, not a real name.
- Temporary room state consists of nickname, score, game state and random access tokens; alarms clear room data four hours after creation, and expired rooms cannot be accessed. The app does not collect analytics, audio, or chat. Worker observability is disabled. Browser role tokens stay in session storage.
- Server owns time, duplicate-answer checks, first-correct bonus and scoring; the correct answer is not revealed by the room API while the question is open. Solo teaching material remains public; this is not a proctored exam or a measure of spiritual standing.
- Allow only the two PaulZhang.org origins for browser API calls. The website adds the one dedicated HTTPS Worker origin to the connection policy only on the live page. Use same-origin audio and QR code generation; do not send participants to an external QR generator.
- No new paid plan, API subscriptions, content types, user identity model, or general-purpose API. The first release is limited to 50 participants and group-based sessions. Disable entry and revert only the scoped release if capacity or privacy expectations fail.

## Verification

Host plus two independent phone-size browsers must create a room, read a real QR, join, answer, verify first-correct scoring and advance. Test against the live production origins after the existing Pages deployment completes. Keep the static frontend and deployable Worker source together in the project; the Worker remains separate from the static output. The existing solo route stays available if live service is unavailable.

## Celebration and certificates

The participant limit remains 50 per room. Rank by server score, using the same rank for tied scores. After the server reveals a question, correct participants see confetti; the host celebrates when at least one participant got it right. The optional synthesized sound is generated on the current device, and movement respects reduced-motion settings. Final first-place certificate images are generated in the browser for the winners and host, include the nickname and score, and are never saved by the server. No certificate is awarded if nobody scores. No new permission, provider, persistent participant data or API is required.

## Reuse for the three existing Library games

Status: owner-authorized bounded V1.5 extension, 2026-12-19. Paul Zhang requested the verified Numbers model for Bible Voyage, Tax Adventure in the Clouds, and Bible English Adventure. Each keeps its solo release unchanged and gets its own optional Live page under the shared `/library/games/live/` directory. The two catalogue locales discover these shared bilingual pages. Every choice shows paired English and Chinese, with the original 2–4 options rather than inventing distractors. Included live questions derive from the existing public teaching material; this does not publish the original textbooks or private notes. Tax teaching is not filing advice. John continues to use the public WEB/CUV materials.

Use the existing Worker deployment and four-hour room policy. Allow only these three additional game keys (bible, ea, john), with independent Durable Object room namespaces and matching share URLs. The existing Numbers API and object names remain backward-compatible. Only live pages receive the same scoped CSP; no new hostname, account, data fields about people, provider, analytics, fees, or worker migration. Public snapshots contain all choices but not their correctness until reveal. Game-labelled certificates remain local. Only existing exact same-site question recordings appear where available; no voice service is added.

Acceptance: verify live catalogue and practice entry links, desktop host and mobile join/choice flow, game isolation, reveal, time/scoring, ranking, local title-labelled certificate, and legacy room compatibility. Test each live bank against its public teaching source and keep all existing protected main-only release gates. Redeploy the last good Worker version to restore previous behavior if necessary; revert the matching scoped website commit to withdraw the new entries.
