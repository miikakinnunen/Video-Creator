## Context

The repo already has local project workspace/manifests, provider configuration, and source discovery/capture. Source capture can produce text, metadata, and screenshots, but later slices still need a broader registry for media that may be uploaded, generated, sourced from open-license libraries, provided by users, or clipped from official sources.

This change should follow the existing TypeScript library shape: a domain module under `src/`, deterministic Vitest coverage, project-local JSON persistence, manifest registration, runtime validation, and a minimal scriptable entrypoint. The registry must make rights-sensitive media visible to future frontend and renderer work without claiming to decide copyright or legal fitness.

## Goals / Non-Goals

**Goals:**

- Provide a project-local asset registry service for registering, updating, reading, and checking asset records.
- Persist asset type, local reference, attribution/source metadata, rights status, rights notes, clip length, approval state, timestamps, and warnings.
- Register the asset registry artifact in the workspace manifest so project state remains discoverable and recoverable.
- Treat official-source clips conservatively by default while allowing clear-license, user-provided, or manual fair-use candidate states to suppress default sensitivity warnings.
- Expose usage checks that separate blocking missing assets from non-blocking rights/readiness warnings.
- Keep the service deterministic and scriptable for tests and later UI/renderer callers.

**Non-Goals:**

- Build asset upload UI, frontend warning cards, or renderer integration.
- Download or generate stock media, charts, timelines, maps, or HyperFrames.
- Implement FFmpeg rendering or final render blocking policy.
- Make legal, copyright, fair-use, or licensing judgments automatically.
- Require live network, browser automation, or external media APIs in automated tests.

## Decisions

1. Add a dedicated `src/assets` module with an `AssetRightsRegistryService`.

   Rationale: asset and rights state has its own lifecycle and public contract. Keeping it in a dedicated module mirrors `src/sources` and avoids expanding workspace or source services with media-specific behavior.

   Alternative considered: attach asset records directly to source records. That would exclude uploaded, generated, stock, and user-provided assets, and would force renderer callers to understand source capture internals.

2. Persist registry state as a project-local JSON artifact such as `assets/asset-registry.json`.

   Rationale: the registry needs to be inspectable, hashable, and recoverable alongside the project manifest. A separate artifact avoids frequent core manifest schema churn while still allowing the manifest to point to the registry.

   Alternative considered: store each asset as a standalone JSON file. That may help very large projects later, but a single registry artifact is simpler for this slice and consistent with `sources/source-list.json`.

3. Model asset type, rights status, approval status, and warning codes as explicit unions.

   Rationale: downstream UI and renderer stages need stable machine-readable states for screenshots, uploads, source captures, generated visuals, stock/open-license media, user-provided clips, and official-source clips. Explicit unions make runtime validation, test fixtures, and command results predictable.

   Alternative considered: use arbitrary strings for statuses and warnings. That would be flexible but would make typo handling and render-readiness behavior fragile.

4. Keep rights checks descriptive and non-judgmental.

   Rationale: the system can surface missing metadata, unclear rights, official-source sensitivity, unapproved state, and rights notes. It must not infer legal permission. Manual fair-use candidate approval is a recorded operator state, not a legal conclusion.

   Alternative considered: derive pass/fail licensing decisions from asset origin and notes. That would exceed the slice scope and risk presenting legal judgments as product behavior.

5. Separate usage check severities into blocking issues and warnings.

   Rationale: missing required asset references prevent a renderer or storyboard step from resolving media. Rights-unclear assets should be visible but non-blocking at this layer because final render policy belongs to later approval/rendering slices.

   Alternative considered: block all rights-sensitive usage immediately. That would hide useful review paths and conflict with the slice goal of warnings rather than final render blocking.

6. Provide a minimal `asset-command` entrypoint.

   Rationale: existing slices expose scriptable command entrypoints for tests and future callers. Matching that pattern gives later frontend/backend shell work a stable surface without requiring a browser UI.

   Alternative considered: export only the service factory. That would work for internal TypeScript callers but would make integration-style command tests and future automation less direct.

## Risks / Trade-offs

- Rights metadata can be incomplete or operator-specific -> Represent unknown and sensitive states explicitly, preserve notes, and surface warnings instead of auto-decisions.
- Official-source media rules are nuanced -> Use a conservative default for official-source clips and require explicit license, user-provided origin, or manual fair-use candidate approval to clear the default sensitivity warning.
- Registry files may grow as media usage expands -> Start with a single inspectable artifact and keep records to metadata plus project-relative references, not large binary payloads.
- Later renderer policy may need stricter blocking -> Keep usage check output structured so later slices can promote selected warnings to blocking render policy without changing stored asset records.
- Asset references may point to files created by other modules -> Validate registry shape and missing references separately so the registry can report missing assets without deleting or mutating unrelated records.

## Migration Plan

This is a new capability with no existing registry data to migrate. Implementation should add the registry module, persistence helpers, service, command entrypoint, exports, tests, and manifest artifact registration. Rollback is limited to removing the new module, command, tests, and generated project-local registry artifacts.

## Open Questions

- Later renderer and approval slices will decide which rights warnings, if any, become hard render blockers.
- Future asset upload and generation slices may add richer file validation, media probing, or thumbnail metadata.
