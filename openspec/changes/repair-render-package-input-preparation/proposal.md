## Why

The local app can issue a render-package handoff after finding only a registered production timeline, although the producer and application import require current visual-materialization and asset-registry identities. The World of Warcraft Forever project exposed this gap: its approved storyboard, narration, captions, and timeline exist, but its 15 original graphic requirements have no ledger and the registry was never initialized.

## What Changes

- Add explicit, idempotent preparation at package-request creation: validate current approved/timed inputs, ensure the registry, and initialize missing visual entries as unresolved through public domain services.
- Distinguish eligibility for external authoring from completed visual readiness: supported original graphics may be unresolved at handoff creation; all requirements must be fulfilled before package sealing/import.
- Declare all required input artifacts and bounded original-graphic authorization in the backend-created request. Recheck at submission rather than trusting a prior browser read.
- Supply a runnable local producer command backed by production services for authorized composition recording and refreshed identity reads, with project/task/approval checks and actionable failures.
- Preserve current fulfillment, prior packages, failed-entry diagnostics, task selection, and application ownership of import/approval/rendering. Stale or corrupt evidence requires explicit recovery.
- Update producer guidance, setup documentation, and persisted integration proof from an approved graphics-only project through request preparation, composition recording, manifest finalization, and application import.

## Capabilities

### New Capabilities

None; this repairs wiring between existing capabilities.

### Modified Capabilities

- `visual-asset-materialization`: explicit preparation of a complete unresolved ledger and a production-backed local composition-recording command.
- `local-frontend-backend-shell`: complete backend request preparation, explicit authoring eligibility, and creation-time revalidation.
- `agent-skill-handoff`: complete render-package inputs and bounded composition authorization preserved in invocation/recovery guidance.

## Impact

Affected areas include the visual-materialization service/command, asset initialization consumption, production request builder/facade, default dependency construction, package request route/client presentation, root exports, a local producer CLI, and `.codex/skills/video-render-package` references/evaluations. Existing schema-1 handoff and `video-render-package.v1` contracts remain; import/member/freshness validation is not weakened. No automatic agent execution, new media acquisition, narration changes, or production-project migration is included. No new provider, credential, port, or runtime dependency is required; existing Node/tsx and HyperFrames setup is reused. No formal unarchived blocking change is declared.
