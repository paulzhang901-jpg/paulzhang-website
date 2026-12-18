# Mobile audio and repeated-word ordering repair

Classification: ARCHITECTURE-COMPLIANT IMPLEMENTATION, V1 bounded Library game under ADR0048. Goal/owner: Paul Zhang requests repair of screenshot listening and correct-looking answers being rejected. Allowed paths: standalone game player, its single missing audio clip/index, associated tests/release notes and clarification of existing audio fallback. No routes, content translations, design, learner storage keys, analytics or privacy boundaries change.

The listening quiz sentence “The meeting took place on Monday.” was omitted from the audio preparation collector although its approved Paul audio already existed. Reuse that WAV, encode one MP3 and append one immutable bank; preserve every old bank/clip. Collect every quiz audio field and validate full UI coverage going forward. No new model, training, paid service or voice substitution.

Use the same HTMLMediaElement, prime it synchronously on the learner gesture before asynchronous fetch/integrity checks, then replace its source with the verified recording. Stop silently changing to computer SpeechSynthesis; display retry/transcript guidance. Version player module imports to avoid a cached old scorer/player. A 10ms silent WAV only primes media permission; it is never teaching audio.

Ordering uses visible token text at each position, rather than opaque occurrence IDs; identical `the`/`was` blocks are interchangeable. Reject repeated use of one block, missing/extra/unknown blocks and wrong word order. Preserve stored attempts and XP.

Acceptance: engine regression across all76 lessons, actual390px touch browser with required-user-gesture policy and delayed audio-index request, actual screenshot listening playback with zero system-voice calls, existing saved repeated-word answers accepted. Physical iPhone/WeChat playback remains owner retest, not certified by desktop browser emulation. All release gates run before main deployment.
