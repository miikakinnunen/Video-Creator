# Proposal integration audits

Proposal-time audit, 2026-10-16. No implementation or runtime verification is claimed. All new obligations are Open. No formal unarchived blocking change is introduced. Existing unrelated PIL-31 remains untouched.

## Dependency-surface audit

The synced specs are authoritative. Scope is image intake and its consumption, not re-exposing every already-shipped operation as a new scene control.

| Dependency and public operations | Consumption / existing or future reachability |
|---|---|
| research-script-storyboard-artifacts: import/load, save/edit, validate, claim-source lookup, readiness, review flags, approval metadata/change reporting, legacy visual migration | Tasks 1.2/4.2 use structured edit and metadata/change reporting; current shell retains import/review/claims/readiness/flags. Existing legacy migration remains review-based. New supplied-image kind and guarded edit are accounted for. |
| approval-workflow: create/read approval, stale warnings, invalidate, supersede/request regeneration, unlock decisions | Current storyboard approval UI and task 4.2 use exact metadata/unlock state; normal edit invalidation and shared bundle-version freshness are retained and tested, including stale Research/Script approvals after Storyboard-only edits. Existing regeneration controls remain. No new automatic approval. |
| asset-rights-registry: register, inspect/ensure, metadata/rights update, attribution reads, usage checks, warnings, legacy verification/upgrade | Tasks 2.2–2.4 coordinate registration/identity and preserve metadata; tasks 3.3/4.3 expose usage, attribution and warnings. Existing metadata update/scriptable operations remain available; no general asset-library editor promised. Video clip metadata is intentionally not exposed in image intake; PIL-36 owns future operator video reachability. |
| project-workspace-manifest: create/discover/load, validate, stage update, artifact/approval registration, conflict detection, backup import, repaired copy | Existing shell retains project/recovery operations. Tasks 2.2–2.4 use loaded identity, guarded registrations, stage freshness and rollback. No new independent workspace capability is orphaned. |
| visual-asset-materialization: prepareForAuthoring, candidate resolution, composition recording, unresolved/failure recording, validate, current state/readiness | Image runtime consumes candidate resolution/readiness/validation and complete coverage; first-image initialization is explicit inside the attachment boundary. Existing scoped producer consumes composition recording and application preparation. Existing scriptable unresolved/failure operations remain; no new standalone media-import CLI promised. Reviewed reconciliation is added because ordinary preparation rejects stale ledgers. |
| render-package-lifecycle: validate/import, active/history reads, readiness, approval metadata, approved execution input, structured quality review | Tasks 5/6 use all lifecycle boundaries; existing Render/Outputs retain history/quality review. New scene image uses extend declared intent but do not substitute for browser proof. |
| agent-skill-handoff: request create/discover, status/result reads, output validation/import, previous-valid preservation, rerun/recovery; core downstream task families | Existing package shell remains owner of package operations and task selection, consumed by tasks 5/6. Research/script/storyboard in-app orchestration remains covered by existing Deferred PIL-6, not newly assigned here. |
| production-timeline: generate/read/readiness, structured links, measured clock, validation and stale-input detection | Tasks 5/6 consume exact current timing/readiness; existing Narration/Subtitles retains generation. Image intake does not alter clock. Future audible video time insertion is explicitly assigned to PIL-36's concrete trigger. |
| local shell and existing source fallback: typed orchestration, editorial/source/narration/package/quality/render/output controls, progression and recovery | Tasks 3/4 extend the owning scene surface and refresh existing projection. Actual source screenshot bytes remain absent: PIL-37 names its concrete future trigger; task 4.5 verifies the honest metadata-only interim behavior. |

PIL-12, PIL-27, PIL-28 and PIL-29 archived blocks were consulted for original boundary/runtime evidence and scope; their existing closures are not reopened or relabeled as operator image-intake proof. New PIL-32–35 cover the additional wiring. Full index consulted: PIL-1–31 before this proposal. The future video and source-upload ownership is supported by the user's image-first/defer-video decision and accepted source-repair deferral; it is not inferred from unrelated roadmap names. Standalone media CLI, media library, animation, image effects and reference-aware garbage collection are excluded product extensions, not missing newly advertised runtime interfaces.

## External dependency and configuration audit

| Runtime dependency / configuration | Startup or first-use failure | Setup and planned proof |
|---|---|---|
| Multipart parser and bounded static decoder; sharp 0.34.5 exists transitively in current lockfile | Direct pinned production dependencies if used; decoder capability failure returns unavailable, no signature-only fallback; streaming abort/limit failure cleans partial data | Tasks 2.1/3.2/7.1; parser compatibility and official/local API checks at apply; real fixture decode and missing capability tests |
| Configured workspace/project root and contained writable intake/media storage | Existing project lookup plus destination containment, writable-storage and journal recovery checks; typed path/storage recovery | Tasks 2.2–2.4/3.1/7.1; symlink, permission, disk/write failure and restart fault injection |
| Image encoded/pixel/dimension/frame limits | Validate positive finite bounded startup options, expose configured limits; reject overlimit input early and after decode | Defaults 20 MiB, 40 MP, 16384 px/dimension, single frame; tasks 2.1/3.2/7.1, tests for invalid config/stream/decode limits |
| Shared project lock and transaction recovery state | Typed busy/stale-lock/incomplete-activation recovery, no silent lock stealing | Tasks 2.3/3.1/7.1; backend/producer concurrency and restart tests |
| Existing HyperFrames/browser, FFmpeg/FFprobe, Node/tsx and writable render output | Retain current render capability checks and install/recovery guidance; missing tools must not count as passing browser/render proof | Tasks 5/6/7.1–7.2 and existing README/docs/render-package.md setup; real render test invoked separately if opt-in |
| Existing Open Design project/artifact access for new image interactions | Retrieve retained handoff first; if required project/tool access is unavailable, report that UI design prerequisite and recovery rather than silently bypassing accepted provenance | Task 4.2 retains critique/browser-preview evidence; task 7.1 documents how to retrieve the existing handoff and required access; no new provider is assumed |
| Existing frontend/backend addresses and preview serving | Reuse existing local backend/client origin and typed project-scoped preview routes | Tasks 3.3/4.1; no new port, remote service or bucket |
| Provider credentials, model choice, feature flag, database, webhook | None added; image upload works with already-approved project fixtures without a provider call | No .env credential additions; tasks 3.4/6.1 verify provider-independent intake |

## Planned proof and ownership

PIL-32 / ICL-1: durable production intake and restart/rollback (tasks 2, 3, 6).
PIL-33 / ICL-2: guided authority change, reconciliation and scene UI (tasks 1, 3, 4, 6.4).
PIL-34 / ICL-3: package/producer scene image consumption and actual render proof (tasks 5, 6).
PIL-35 / ICL-4: direct runtime dependencies, limits and setup/error recovery (tasks 2.1, 3, 7.1).
PIL-36 / ICL-5: future video behavior ownership plus verified image-only rejection (tasks 4.5, 6.3, 7.1).
PIL-37 / ICL-6: real source screenshot upload deferred with honest metadata-only UI (tasks 4.5, 7.1).

All named checks above are planned, not passed. Apply records exact executed test names/results before closure. No ownerless dependency capability was identified; broader clip timing/codec/transcoding choices remain for the confirmed future video trigger.
