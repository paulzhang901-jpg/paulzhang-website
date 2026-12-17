# ADR-0047 — Learning games in the Library

Status: Proposed for review with this change
Owner: Paul Zhang
Classification: V1 architecture extension

## Decision and impact

The owner requests a reusable game section and the EA English adventure as its first entry. Use /library/games and /en/library/games with a shared catalogue and localized discovery from Home and Library. One shared, Chinese-guided English practice game runs at /library/games/ea. Both sites point to that same exercise. The standalone player keeps the exercise isolated from the site shell and its analytics. No new top-level navigation, topic, content type, spiritual score, user account or backend. The game helps learners build practical English they can use to help a neighbor read everyday documents. Future Bible and theology exercises require their own review before listing.

Keep exercise content, on-demand same-origin audio and the player under public/library/games. Publish only the practice dataset, excluding original textbooks, personal lessons and study history. Stars track finished exercises locally only. Save files stay in the browser and are exchanged manually. Device speech may use network voices. No new tracking, policy relaxation or permissions. A separate course platform or cloud profiles would exceed V1.

## Acceptance and release

Scope includes these public assets, localized listing pages, Home and Library links, sitemap, route records, tests and documentation. Check both locales, responsive navigation, audio, local progress, review, and static export. Use the existing protected PR and main-only deployment. Revert the scoped change to withdraw the release.
