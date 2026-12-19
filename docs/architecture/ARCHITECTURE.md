# Architecture Constitution v1

## Purpose and authority

This is the entry point for permanent product architecture governance. Authority order:

1. Accepted ADRs
2. Architecture specifications and documents
3. Website IA
4. Product requirements
5. Implementation documentation
6. Existing implementation

If code contradicts approved architecture, **the code is the defect**. Never rewrite governance merely to legitimize drift.

## Bounded domains and direction

Domains: content, taxonomy, search, stories, fiction discovery, engagement, subscriptions, companionship, growth, identity, journey, community, GCCM, analytics, and AI.

Dependency direction: **Content → Discovery → Engagement → Relationship → Formation → Community → Mission.** Earlier domains should not require future domains.

## Invariants

1. Truth Library ≠ blog archive.
2. Growth Pathway ≠ course playlist.
3. Companionship ≠ automated chat.
4. Community ≠ social feed.
5. User State ≠ spiritual worth.
6. AI ≠ pastor or mentor replacement.
7. Subscription ≠ marketing funnel.
8. Analytics ≠ manipulation.
9. Paul Zhang ≠ product center.
10. Content → Relationship → Formation → Multiplication must remain possible.

## Change control

Changes to routes, canonical models/registries, privacy, AI, i18n, identity, Growth stages, release boundaries, or GCCM contracts require an ADR before implementation. Registries and schemas must change in the same review. Drift is detected by `npm`-free architecture tests and PR review; implementation routes may later be compared with `config/architecture/routes.yaml` when an application exists.

## Page contract standard

```yaml
route: /stories
domain: stories
release: v1
entry_states: [visitor, reader, returning_reader]
primary_user_need: [trust, identification, hope]
desired_transition: {from: reader, toward: returning_reader}
primary_cta: {type: companionship}
secondary_cta: {type: related_content}
analytics: [content.viewed]
```

## Architecture index

- Product: [North Star](../product/PRODUCT_NORTH_STAR.md), [IA](../product/WEBSITE_IA_V1.md), [Journey](../product/USER_JOURNEY.md), [Scope](../product/VERSION_SCOPE.md)
- Architecture: [Routes](./ROUTE_SCHEMA.md), [Content](./CONTENT_MODEL.md), [Taxonomy](./TAXONOMY.md), [User States](./USER_STATE_MACHINE.md), [Events](./EVENT_SCHEMA.md), [Privacy](./PRIVACY_MODEL.md), [AI](./AI_BOUNDARIES.md), [Internationalization](./INTERNATIONALIZATION.md), [Search](./SEARCH_ARCHITECTURE.md), [Releases](./RELEASE_BOUNDARIES.md), [Static Production Deployment](./STATIC_PRODUCTION_DEPLOYMENT.md), [Quality Gates](./QUALITY_GATES.md)
- Decisions: [ADR index](../adr/README.md)
- Registries: [`config/architecture`](../../config/architecture/)
- Bootstrap evidence: [initial repository audit](./BOOTSTRAP_AUDIT.md)

The accepted public locale URL strategy is governed by [ADR-0011](../adr/0011-locale-url-strategy.md): unprefixed `zh-CN`, prefixed `/en` for `en-US`, and shared application logic.

Multi-unit publications are governed by [ADR-0013](../adr/0013-content-work-ordered-unit-model.md): Content Works remain distinct from independent ContentItems and own an explicit, validated sequence of localized Content Units.

The Mu Changke Fiction portfolio route is governed by [ADR-0014](../adr/0014-mu-changke-fiction-portfolio-route.md): it is a LOCKED-metadata discovery and official-reading router, never a manuscript, chapter, contract, download, or fiction-distribution surface.

Production static-export architecture is governed by [ADR-0015](../adr/0015-production-hosting-static-export-strategy.md); automatic validated `main` production deployment is governed by [ADR-0021](../adr/0021-automatic-main-production-deployment.md) and the [Static Production Deployment contract](./STATIC_PRODUCTION_DEPLOYMENT.md).

The exact visitor-activated YouTube sermon exception is governed by [ADR-0038](../adr/0038-still-unrepentant-youtube-exception.md). Existing video discovery and independent-media rules are otherwise unchanged.

ADR-0040 authorizes only the two fixed No More Delay YouTube bindings and locale-matched existing article presentation, using ADR-0038 visitor activation/privacy controls. Protected video preview, actual iPhone video acceptance, exact-final-head human GitHub approval and main-only deployment remain required. No manuscript, audio, storage budget or general provider change.

## Local editorial Publishing Studio

[ADR-0044](../adr/0044-local-publishing-studio.md) accepts a local-only V1 editorial operations workspace and bounded Codex worker. Exact-version owner-approved finalized Markdown may proceed through protected PR merge, existing main deployment, production verification and vault archive synchronization without another routine publication confirmation. It adds no public route or reader identity feature. Required independent reviews/checks, exceptional-action stops and vault governance remain binding. Architecture acceptance is separate from implementation and Git integration.

[ADR-0047](../adr/0047-library-learning-games.md) adds the Learning Games collection at `/library/games` and `/en/library/games`. Both link to the shared exercises at `/library/games/ea` and `/library/games/bible`. These are Library resources, outside the article taxonomy.

The dedicated live-room extension under the existing Library game, its 4-hour room state and single Worker origin are recorded separately in [ADR-0049](../adr/0049-bible-numbers-live.md). The main website is still a static export.

The same [ADR-0049](../adr/0049-bible-numbers-live.md) Worker also serves an allowlisted separate room namespace for Bible Voyage, EA and John under `/library/games/live/`, without changing their existing solo paths. Solo games and main-site hosting remain separate.
