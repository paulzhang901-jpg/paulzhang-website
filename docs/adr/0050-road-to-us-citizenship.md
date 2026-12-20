# ADR-0050 — Public Road to U.S. Citizenship practice

Status: Owner-authorized for this release, subject to the existing protected PR and production gates
Owner: Paul Zhang
Classification: V1 architecture-compliant Library resource using ADR-0047 and the recording pattern of ADR-0048

## Decision and scope

After testing the private game, Paul asked to publish it on PaulZhang.org. Use one standalone static page at `/library/games/us-citizenship/` and a bilingual listing in the existing Learning Games catalogue. No new navigation, backend, account, analytics event, third-party service, live room or centralized scores. Preserve the private original. The game is an independent learning resource based on the USCIS 2025 128-question materials, not official USCIS guidance or certification; selected wording is adapted for teaching. Keep official citations and reminders about current-officeholder answers visible.

## Recording and privacy

Only the standalone game route replaces global camera and microphone denial with self-origin permission. The page requests a microphone only after the learner presses Record; the camera is optional in thought-group practice and starts only when explicitly selected. Playback and recording require no external connections. Recordings, video, self-ratings and progress remain in the current browser, with local playback, deletion and an explicit download. The published package contains only approved educational material and generated demonstration audio. It must not contain tester recordings, private files, accounts, telemetry or user-submitted data. Standalone CSP allows same-origin resources and local Blob media. Other routes inherit their existing permissions unchanged.

## Validation

Check both catalogue links, all 128 question positions, audio availability and playback, visible microphone handling, local-only source, restrictive scoped headers and the production static export. Use the existing protected PR and automatic main-only Cloudflare Pages deployment. Revert this scoped release to withdraw it.
