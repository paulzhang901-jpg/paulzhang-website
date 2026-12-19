# ADR-0047 — Learning games in the Library

Status: Proposed for review with this change
Owner: Paul Zhang
Classification: V1 architecture extension

## Decision and impact

The owner requests a reusable game section and the EA English adventure as its first entry. Use /library/games and /en/library/games with a shared catalogue and localized discovery from Home and Library. One shared, Chinese-guided English practice game runs at /library/games/ea. Both sites point to that same exercise. The standalone player keeps the exercise isolated from the site shell and its analytics. No new top-level navigation, topic, content type, spiritual score, user account or backend. The game helps learners build practical English they can use to help a neighbor read everyday documents. Future Bible and theology exercises require their own review before listing.

Keep exercise content, on-demand same-origin audio and the player under public/library/games. Publish only the practice dataset, excluding original textbooks, personal lessons and study history. Stars track finished exercises locally only. Save files stay in the browser and are exchanged manually. Device speech may use network voices. No new tracking, policy relaxation or permissions. A separate course platform or cloud profiles would exceed V1.

## Acceptance and release

Scope includes these public assets, localized listing pages, Home and Library links, sitemap, route records, tests and documentation. Check both locales, responsive navigation, audio, local progress, review, and static export. Use the existing protected PR and main-only deployment. Revert the scoped change to withdraw the release.

## Bible Voyage · 2026-12-17

V1 architecture-compliant Library addition requested by the owner. Both catalogue locales link to the same bilingual Bible practice at /library/games/bible. Review covers the 66-book order, scripture references, clearly identified teaching paraphrases, 100 questions and on-demand local audio. Host mode is a single-screen activity for 2–6 teams. Keep names and scores in page memory only, without remote input or participant accounts. Practice progress uses a separate browser key. Do not publish source documents, host notes or local play history. Verify both entries, team lockout, scoring, timeout, review, audio, mobile layout and print before release. Existing publication gates apply.

## Bible Numbers & Truth Quiz · V1 static practice

Owner-authorized, 2026-12-18. As an architecture-compliant addition to the existing bilingual collection, publish only the public v3 practice player under `/library/games/bible-numbers/`. It preserves 200 sets, 1,000 bilingual question and answer pairs, and 2,000 on-demand same-origin English audio clips. The embedded Bible editions are eBible.org’s public-domain [simplified Chinese Union Version](https://ebible.org/details.php?id=cmn-cu89s) and [World English Bible Classic](https://ebible.org/details.php?id=eng-web); the English recordings use [Amy US English](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/amy/medium). No private book drafts, learner names, recordings, analytics, accounts, or online scores enter this static release. No changes to legacy game URLs or production hosting. Verify both catalogue links, the game, and audio after main-only deployment. A live phone-join room is outside this static decision and requires separate review.
