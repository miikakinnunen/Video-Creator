## Why

Approved storyboards still express visual intent as prose, while render validation guesses readiness from keywords and source-reference prefixes. The pipeline needs structured scene requirements and a versioned, project-local materialization record so every scene is backed by frozen media or an explicit composition-generated declaration before render-package authoring begins.

## What Changes

- Replace prose-only visual readiness with a structured visual requirement on every storyboard scene, covering generated graphics, source captures, approved assets, footage placeholders, and typography-only compositions.
- Add a versioned visual-materialization ledger that binds the current storyboard version/hash to per-scene fulfillment, unresolved state, warnings, and exact registered asset or composition-generated identities.
- Add a scriptable media-resolution boundary that safely freezes supplied/generated media inside the project, records content identity and scene usage, and registers it without making legal-rights judgments. External agent tooling such as `media-use` may supply candidates, but application readiness remains independent of an installed agent skill.
- Extend asset records used for rendering with verifiable local-file metadata, content hashes, and intended scene/requirement usage while preserving attribution, rights, and operator-review context.
- Replace renderer keyword heuristics with structured materialization readiness: missing or stale fulfillment blocks preflight, while valid typography-only or composition-generated declarations require no external media file.
- Migrate legacy prose-only storyboards and schema-1 asset registries through explicit guided states; migration changes to approved storyboard content require normal review and re-approval rather than silently preserving approval currency.
- Materialize the bounded Path of Exile sample through normal public boundaries until every scene is fulfilled and preflight has no missing-media blockers.

## Capabilities

### New Capabilities

- `visual-asset-materialization`: Structured scene visual requirements, versioned fulfillment ledger, safe local media freezing, composition-generated declarations, readiness, staleness, and scriptable operations.

### Modified Capabilities

- `research-script-storyboard-artifacts`: Require validated structured visual requirements on storyboard scenes and guide legacy prose-only storyboard migration and re-approval.
- `asset-rights-registry`: Persist verifiable frozen-file identity and intended scene usage for render assets while retaining rights, attribution, and warning behavior.
- `storyboard-renderer-output`: Gate render preparation on current structured visual-materialization readiness instead of prose keyword inference or `generated:` reference conventions.

## Impact

- Affects storyboard artifact types, validation, versioning, migration, editable fields, and the `video-script` output contract expected by future artifact generation.
- Adds a visual-materialization domain/service, project-local ledger and frozen-media layout, workspace artifact registration, stale-input handling, and a scriptable entrypoint.
- Evolves the asset registry schema/service and renderer asset/readiness boundaries without adding a new legal determination or silently approving media.
- Updates the Path of Exile sample project and focused artifact, asset, materialization, renderer, and integration fixtures.
- Depends on the current approved storyboard identity and canonical production-timeline interfaces delivered by `production-narration-timeline`; it does not create the render-package skill, package schema/handoff, final renderer wiring, or publish-quality gates.
