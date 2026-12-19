# ADR-0048 — Public Bible English Adventure (WEB edition)

Status: Accepted by owner instruction, 2026-12-17
Owner: Paul Zhang
Classification: V1 bounded Library game extension, following ADR-0047

## Decision before implementation

Publish the existing eight-challenge learning engine, without redesign, at /library/games/john/. Both localized Library surfaces link directly to this one Chinese-guided English game. Use the existing static export / Cloudflare Pages path and main-only release gates (ADR-0021). The preferred root-level game address is not introduced because the existing Library games namespace already supplies the safer bounded route.

The owner explicitly authorizes a legally reusable translation if NIV public permissions are unresolved. The public edition uses the exact World English Bible Classic American-English source (eng-web / WEBUS, eBible public domain) and the separately identified traditional Chinese Union Version source. Private NIV lessons and supplied NIV audio remain unchanged and excluded. Do not label changed source words as NIV or WEB; preserve cross-verse punctuation. Original educational examples and explanations are adapted to the public text, with new exercises marked teacher-review drafts. A future NIV option requires an independently recorded applicable permission, not a runtime mix.

## Impact and privacy

76 lessons (John1:1–51,2:1–25),608 functional challenges; no new account, cloud progress, generic analytics, spiritual scoring, paid API or backend. Local XP tracks exercise completion only. Use a separate WEB-edition browser storage namespace so NIV or other-game attempts are not silently reused.

Approved Paul voice configuration may generate public-domain text narration; label it AI narration, not a real live reading. Whole-verse natural performances supply independently playable aligned thought groups. Cache same-origin audio on demand and support pitch-preserving playback rates and repeats; On owner feedback (2026-12-17), automatically switching to a system voice is disabled: preserve Paul voice identity; retry or transcript is offered if media is blocked. Preserve approved visual layout and learning controls.

Only /library/games/john/* receives a scoped replacement CSP permitting same-origin audio plus blob playback and a microphone=(self) permission. Global site microphone denial remains unchanged. A learner click precedes microphone permission; recordings stay in page memory, stop on navigation and are never uploaded. Detach earlier matching headers before setting narrower replacements per Cloudflare Pages documented behavior. No external connections or analytics in the standalone game.

## Acceptance / release

Validate76 exact source strings and all608 challenge answers; manually inspect adaptation exceptions (John1:18,34,39,42;2:6). Test full learning flows, replay, audio, thought groups, state persistence and mobile layout; retain teacher-review notices. Exclude private keys, raw MP3, teacher drafts and local progress. Follow PR→all blocking gates→main production deployment, then actually play the public HTTPS route and verify scoped headers. Build success alone is not release proof. Physical iPhone/Android audio behavior requires owner device review in addition to browser automation.

## Sources

https://ebible.org/find/show.php?id=eng-web
https://ebible.org/cmn-cu89s/copyright.htm
https://www.biblica.com/permissions/
https://developers.cloudflare.com/pages/configuration/headers/

## Audio transport detail

Small immutable byte-range banks carry the already-verified MP3 clips verbatim. Each entry supplies byte offsets and its individual MP3 SHA256. The player checks the received bytes before creating a local audio/mpeg blob. HTTP206 is preferred; a bounded-bank HTTP200 fallback slices the requested original bytes. No isolated words are concatenated into Scripture sentences. Original individual source files remain in the author project; this is transport packing only.

## Incremental public chapters 3–4

Owner authorized on 2026-12-19. Preserve the public Chapters 1–2 lesson files, player progress key, voice controls and live-quiz entry. Import only validated WEBUS/CUV Chapters 3 and 4 (90 additional verse levels, 720 challenges), their matching on-demand audio, and the navigation needed for chapters already released. Remaining chapters are not yet playable. Keep private source textbooks/NIV, intermediate audio, checkpoints and review logs out of the website. Existing static hosting, privacy, main-only release gate and teacher-review notice remain intact. Preserve prior clip bytes and published audio mappings; use chapter indexes to limit downloads as the book grows. The original small global index remains unchanged for old browsers and the audio-check screen; new lessons read their own chapter indexes rather than an oversized whole-book manifest.

## Incremental public chapter 5

Continue the same owner-authorized public route with 47 more verse lessons, 376 challenges and the existing authorized, source-matched AI narration. Publish chapter-scoped audio, not a growing whole-book index, and preserve the 166 already published lessons and local progress. Use the original WEB 5:4 reading with its edition note, and keep 5:27 vocabulary/grammar matched to WEB rather than another English translation. Later drafts remain out of discovery until their own required audio, accessibility and browser checks pass. A scoped importer verifies chapter order, both Scripture sources, and audio slice hashes without replacing immutable earlier banks.

### Solo completion certificates

Foundations (John 1–5), Intermediate (6–12), and Advanced (13–21) each have a bilingual completion certificate. The solo player checks the full canonical verse range against the released catalog and existing, per-learner mastery records. Each tier requires eight passed challenges per verse; unopened chapters never count. The last correct answer can offer the certificate immediately, and the journey map retains access. PNG generation and the optional learner name stay in the browser. No room ranking, accounts, server-side issuance, or change to the QR game.

## Incremental public chapter 6

Add John 6's 71 WEBUS/CUV verse lessons and 568 challenges with their verified narration and chapter-scoped audio. Existing 213 levels, audiobook voice policy, live mode and stored progress remain intact. Later chapters are not released until verified. No release-gate, permissions or Bible-edition change.

## Incremental public chapter 7

Adds 53 public WEBUS/CUV levels, 424 challenges and exact-text audio, bringing the public course to 337 levels. The verified lesson-range import retains release-scoped audio, local progress and certificates, and the existing QR game. Chapters 8–21 remain unpublished until verified.

## Incremental public chapter 8

Adds 59 exact WEBUS/CUV verse levels and 472 activities, with authorized local narration for all verses and the existing learning controls. Totals: 396 levels and 3,168 interactions. Protected release preserves independent personal certificates and QR quiz.

## Incremental public chapter 9

Adds 41 exact WEBUS/CUV verse levels and 328 activities, for a total of 437 levels and 3,496 interactions. Full verse, practice, and aligned thought-group audio are chapter scoped and validated. Personal progress, certificates, and QR quiz remain independent and intact.

## Incremental public chapter 10

Adds 42 WEBUS/CUV verse levels, 336 activities and verified chapter audio. Total: 479 levels and 3,832 interactions. Prior lessons, scores, QR and certificate qualification remain unchanged.

## Incremental public chapter 11

Adds 57 public WEBUS/CUV verse levels and 456 challenges, for 536 levels and 4,288 activities. Source-exact audio verified, including the complete and separately audible thought groups in John 11:35. Preserve existing lessons, audio, certificates and QR entry.

## Incremental public chapter 12

Adds 50 public WEBUS/CUV verse levels and 400 activities. This completes the public intermediate certificate range (John 6–12), bringing the course to 586 levels and 4,688 interactions. Preserve existing lessons, audio, certificates and QR entry.

## Incremental public chapter 13

John 13 adds 38 narrated verse levels (304 bilingual activities), beginning the Advanced tier without changing earlier progress. Preserve existing lessons, audio, certificates and QR entry.

## Incremental public chapter 14

John 14 adds 31 narrated verse levels and 248 bilingual activities without changing earlier progress. Preserve existing lessons, audio, certificates and QR entry.

## Incremental public chapter 15

John 15 adds 27 narrated verse levels and 216 bilingual activities without changing earlier progress. Preserve existing lessons, audio, certificates and QR entry.

## Incremental public chapter 16

John 16 adds 33 narrated verse levels and 264 bilingual activities without changing earlier progress. Preserve existing lessons, audio, certificates and QR entry.

## Incremental public chapter 17

John 17 adds 26 narrated verse levels and 208 bilingual activities without changing earlier progress. Preserve existing lessons, audio, certificates and QR entry.

## Incremental public chapter 18

John 18 adds 40 narrated verse levels and 320 bilingual activities without changing earlier progress. Preserve existing lessons, audio, certificates and QR entry.

## Incremental public chapter 19

John 19 adds 42 narrated verse levels and 336 bilingual activities without changing earlier progress. Preserve existing lessons, audio, certificates and QR entry.

## Incremental public chapter 20

John 20 adds 31 narrated verse levels and 248 bilingual activities without changing earlier progress. Preserve existing lessons, audio, certificates and QR entry.

## Incremental public chapter 21

John 21 adds the final 25 narrated verse levels and 200 bilingual activities. The full solo game now covers all 21 chapters with 879 verse levels and 7,032 activities. Completing all 293 advanced levels unlocks a personalized bilingual certificate. Preserve existing lessons, audio, certificates and QR entry.
