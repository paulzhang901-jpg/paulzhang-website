# Bible English Adventure navigation correction

Production sequential playback testing identified an actual navigation race: clicking the already-selected chapter launched an unnecessary catalogue/lesson request. Its late response returned the user to the map and canceled newly requested audio. A fresh direct visit played the same audio with the correct HTTP206 and SHA256, ruling out a narration-content problem.

The existing chapter button now handles the current chapter synchronously. A monotonic navigation ticket rejects stale lesson and catalogue responses before they mutate state or stop audio. Leaving the learning page also invalidates pending requests. No course data, translation, audio bank, style or permissions changed.

Validation: actual browser tests with a delayed catalogue reproduce the old behavior and pass after the correction; seven representative complete learning/audio flows pass locally. Runtime VM tests execute the actual exported-player navigation function with out-of-order responses. Existing lint and TypeScript pass. Same ADR-0048 scope and main-only release process.
