## Context

The [issue investigation](../../../planning/issues/2026-11-01-project-list-loading-blocked-by-repeated-numeric-validation.md) identifies three connected problems. Pronunciation saving reconstructs original raw phrases and duration, but the production timing adapter supplies corrected effective phrases and sample-clock durations to reference preparation. Full-evidence group bindings therefore differ even with unchanged audio and group support. Numeric history replay repeatedly serializes/hashes complete segment evidence and the compact current reader first constructs a UI response it discards. Initial `/api/projects` waits for full workflow projection of all projects.

Existing contracts require source-bound immutable history, independent evidence validation, current authoritative workflow projection, coordinated successors and safe acoustic cuts. Raw alignment, corrected word phrases, effective caption ownership and native sample duration serve different purposes. Read-side domain initialization also imposes ordering in `readProjectedProject`.

The follow-up [code investigation](investigation.md) records source locations and read-only probe results that refine the decisions below. These probes establish planning constraints, not implementation acceptance.

## Goals / Non-Goals

**Goals:** Restore compatible existing pronunciation consumption; reduce repeated pure validation work measurably; make initial project discovery independent of full readiness; preserve correctness, authority and recovery through normal runtime paths.

**Non-Goals:** New pronunciation semantics, a new persisted hash format, automatic history rewrites, global serializer changes, acoustic policy changes beyond the explicitly approved outgoing-tail adjustment in Decision 5, contextual cut-review implementation, new model/tool setup, or a guaranteed full render of the investigated project. No production project mutation is required for implementation acceptance.

## Decisions

### 1. Carry original evidence explicitly alongside presentation and playback timing

Extend the internal production timing/input contract with an explicit validated original-evidence representation containing original phrases, original binding duration, segment/audio identity and the raw measurements needed by reference preparation. On the production-consumer side, use the already validated readiness `timing` where it supplies that evidence; trace the runtime producer through `timeline-input-reader.ts` and `timeline-acoustic-reference-groups.ts` to every consumer. Pronunciation and timeline paths must independently rederive bindings from equivalent original evidence and validated effective ownership. Validate current audio registration, raw timing, script approval/reconciliation and ownership before accepting that representation. A missing or inconsistent representation must return typed recovery; never trust a saved decision hash as evidence or read an arbitrary historical raw file as fallback.

Keep corrected effective phrases and effective caption groups for lexical/coverage/caption consumers, and sample-exact duration for media/pacing. Original binding duration must retain its original numeric value, without rounding playback globally. Current/legacy injected adapters may derive original evidence only where their input is independently established as uncorrected measured support; ambiguous corrected-only inputs block. Audit timing/media/coverage validators and scene planning so no consumer silently loses effective support.

Keep the numeric source reader independent of production timing/timeline readiness. `readProductionSpeechTiming` calls `readNumericContext`, which calls the numeric current reader; routing numeric source reconstruction back through that readiness path would create recursion. Share pure original-evidence preparation/validation helpers, with I/O/currentness checks owned by each adapter.

The scene matcher requires timing and narration playback durations to agree within `1e-7` seconds. The investigated raw/native difference is about `3.33e-7`, so raw binding duration cannot replace normalized playback duration even though both describe the same recording. Keep this tolerance and regression-test the two representations together.

Saved pronunciation compatibility and downstream cache compatibility are separate contracts. `hashNumericProductionAuthority` and `sceneSpeechEdgeBindingHash` serialize all of `speechTiming`; a probe adding unused original-evidence metadata changed both hashes while leaving reference resolution unchanged. Retain their conservative full-input binding behavior in this change rather than add a new hash projection that could omit required evidence. Preserve exact saved pronunciation bindings and decision bytes, but allow corrected input representations to stale pacing plans/acoustic caches. Reuse only evidence that passes the current full identity checks. Existing artifacts remain historical, with actionable explicit regeneration through existing operations and no regeneration on read. Test the affected plan/readiness/cache/package paths and distinguish this intentional invalidation from pure performance regressions.

Alternatives rejected: replacing every phrase with raw recognition breaks corrected captions; globally rounding duration alters playback; copying saved hashes or rewriting decisions hides stale evidence; changing the binding algorithm creates an unnecessary migration.

### 2. Reuse pure numeric work within an operation while preserving byte identity

Prepare canonical invariant binding fields once per exact evidence input, then assemble each group binding in the existing canonical key order with correctly escaped group ID. Preserve undefined omission, optional measured phrases, array order, Unicode/escaping and `localeCompare` semantics. Retain a compatibility oracle for the original binding algorithm in regression fixtures. Measure repeated byte hashing separately: the variable group ID precedes large suffix fields, so prefix copying alone does not remove full-buffer hashing.

Separate invariant original-support checks from decision-specific authority evaluation. Reuse preparation for identical recorded evidence during history replay, while replaying all events and retaining event-chain, ordering, revision, semantics, listening and selected-expression checks. One decision may tolerate issues belonging only to other expressions; a combined all-authorities resolver must not change that acceptance rule.

Use a validated source-and-document read seam shared by UI `readNumericSpeech` and compact `readCurrent`. The compact path constructs only current sets, freshness results, synthesis choices and acoustic authorities, avoiding alternatives/plans/revocation-response bindings needed only by UI. Both paths retain source reconstruction, document rereads and before/after activation checks. Pure history validation may be reused only after equality of actual document content is established, never from its claimed hash/revision. Mutation commit/source-recheck operations must observe fresh evidence. Preserve the no-document fast path and both PCM and legacy registration hash contracts.

Prepare reusable word-ID/index and phrase membership indexes and move invariant duplicate/support checks outside the resolver's group loop where behavior is equivalent. Preserve source order, duplicate detection, phrase-proof semantics and expression-specific issue attribution. Count array scans/set construction as well as canonicalization/hashing.

Production readiness currently reconciles the latest raw timing and separately replays the persisted correction envelope. Those checks prove different things: raw recoverability/currentness and persisted successor validity. Profile both. Do not delete or conflate either check; only reuse pure work for independently identical validated inputs and policies without carrying an acceptance result across the boundary.

No cross-request cache or in-flight coalescing is planned initially. This limits invalidation and shared-result risks. Profile overlapping narration/timing readers and document remaining cost; add broader caching only through an explicit subsequent design decision with complete evidence/policy keys, fresh mutation boundaries and lifecycle cleanup.

### 3. Add manifest discovery and use it for browser startup

Add `GET /api/projects/discovery` as a static typed route backed only by `workspace.discoverProjects`; register it safely alongside parameter routes. Return manifest identity/title/update metadata and existing guided discovery issues, with explicit pending workflow state. A distinct discovery DTO/union must not weaken `ShellProjectSummaryDto`'s authoritative meaning or treat manifest stages as validated progress. Retain `/api/projects`, open/select/resume/readiness and their canonical projections for existing consumers.

Change the API client, initial App load, app state and project presentation together. Pending cards show workflow status pending, no fabricated Sources/current-stage label or completed-stage count, and one Open project action. Opening calls the existing authoritative dashboard route and uses its returned resume stage. Per-project open/status failures are recoverable and leave other cards visible and usable.

Do not automatically fan out expensive status requests for every discovered card. Authoritative dashboard/mutation results can enrich that project's card, guarded by project ID and request generation. A late discovery/older dashboard response cannot overwrite newer authoritative state; a successful newer discovery refresh may update metadata without regressing current progress. Extend request ownership to open/create navigation, not only discovery/card refresh. Allocate a navigation generation at action initiation; accept success or failure only for its owning request. Returning to the browser or choosing a newer project invalidates older navigation ownership. Older failures must not clear newer pending slots or surface errors against the wrong project. A creation completing after navigation can reconcile its created project's card without navigating away from the current selection; it cannot reclaim navigation. Preserve explicit inspection state. Do not reorder source readiness, first-use approval reads or post-domain manifest reloads in the authoritative projection.

Alternatives rejected: changing `/api/projects` to return pending values silently breaks callers; returning null stage/empty stages as a fake summary mislabels cards; timeouts cannot interrupt synchronous validation; background fan-out recreates saturation. Lazy discovery trades immediate progress badges for reliable initial access.

### 4. Separate cold startup and journal cost from discovery request cost

The backend `onReady` hook discovers projects and awaits sequential image recovery before serving routes. Image recovery can clean files, recover journals and perform a synced write probe. A discovery endpoint does not bypass that startup barrier. Preserve recovery ordering in this change and measure process start → server ready separately from ready server → discovery/cards and project open. Do not describe endpoint-level improvements as eliminating all startup blocking.

`narrationActivationStamp` also scans/hashes accumulated journals and brackets that work with recovery scans; repeated barriers are not constant-cost. Include projects with accumulated transaction history in profiling, alongside large numeric histories. Keep the activation contract that detects transactions completed between checks. Journal compaction, a persistent epoch/index and moving image recovery out of startup are not authorized implementation shortcuts here; report residual cost as a limitation rather than silently broadening scope.

### 5. Allow a 500 ms outgoing-tail distance while retaining the one-second pause target

User-approved follow-up (2026-11-02): increase `sceneAcousticLimits.maximumOutgoingTailSeconds` in `src/timeline/scene-acoustic-boundaries.ts` from `0.4` to `0.5` seconds application-wide. This limits the distance from the independent model's outgoing word end to the start of a candidate quiet interval; it does not set pause duration. The default `scenePauseSeconds` remains `1`, and all other acoustic checks remain unchanged. Acoustic evidence bindings include these limits, so incompatible cached evidence requires explicit regeneration.

The real scene-5 candidate contained 169.3 ms of verified quiet but started 441.5 ms after the model's word end, failing only the former 400 ms limit. With 500 ms, default generation on a disposable project copy published a valid, ready 13-scene timeline; this boundary received 830.7 ms of inserted silence for a one-second total pause. Regression cases accept 450/500 ms and reject 501 ms; 137 focused tests and the build passed. Original source files and all 70 live-project files were preserved. This verifies the reported case and existing regression coverage, not broader empirical calibration or human listening/render acceptance. [Investigation and verification](evidence/scene-5-investigation/README.md#user-authorized-500ms-change--verified).

## Risks / Trade-offs

- [Compatibility bug in canonical assembly] → Compare exact hashes against the old algorithm across large saved-style evidence, optional fields, property ordering, escaping and Unicode; retain tamper negatives and downstream authority/cache checks.
- [Original evidence accepted without current proof] → Use real runtime adapters and negative tests for changed audio/raw timing/ownership; preserve fail-closed recovery and listening requirements.
- [Compact reader weakens race protection] → Share validated-read barriers and test changes between reads, altered bytes with unchanged claimed hash/revision, activation races and revocations.
- [Residual CPU cost after reuse] → Record resolver/preparation/work counts and before/after CPU plus request latency. Improve measured redundant work without claiming event-loop isolation or an agreed latency SLA.
- [Pending cards misrepresent progress or regress after refresh] → Explicit DTO/state and mounted tests for pending/error/navigation/late response interactions.
- [New blockers emerge after numeric repair] → Verify a published successor on a controllable representative fixture; retain actual acoustic/coverage blockers in representative copied-project results and never equate removing four stale errors with render readiness.

## Migration Plan

Ship internal evidence and numeric optimization first, then additive discovery route/client/UI. Existing persisted choice bindings and decision documents require no migration and remain byte-identical. Broader production-authority/cache hashes may change when the input adapter carries corrected original evidence; prior plans/evidence remain history and are reused only if current validation succeeds. Test actionable stale readiness, explicit timeline/evidence regeneration, successor package prerequisites and frozen-history preservation rather than asserting all downstream identities stay unchanged. Rollback application changes without rewriting project data; additive discovery has no durable state. Verify against isolated fixtures/copies before any separately authorized live project generation. Successful timeline generation must clear obsolete source/policy-bound pacing blockers through existing orchestration, not file deletion.

## Dependency and configuration audits

No formal `blocked-by` change is introduced. Required shipped contracts are in `numeric-speech-normalization`, `production-timeline`, `narration-subtitle-pipeline`, `project-workspace-manifest` and `local-frontend-backend-shell`. Numeric interfaces remain read/set/revoke/preview, synthesis plan/current authority, complete acoustic group resolution and caption/pacing freshness; tasks consume current-authority/reference preparation and regression-test mutations/previews/plans rather than add duplicate routes. Timeline generate/read/validate/readiness, workspace discover/load and shell list/open/select/resume/readiness remain exposed. No dependency capability is newly left unexposed and no future owner is invented. The unfinished `improve-acoustic-boundary-recovery` is related work, not a prerequisite; its PIL-45–49 ownership remains unchanged.

The project index was checked through PIL-59, with relevant archived PIL-24/55/57/58/59 inspected. PIL-57 is reopened for the evidenced saving-to-timeline adapter gap, preserving historical closure proof as historical; new performance and discovery obligations receive PIL-60/61. The additive discovery path preserves PIL-24's authoritative list/dashboard contract. No existing archived proof establishes this fix.

No new environment variable, credential, CLI/binary, port, feature flag, database, provider/model selection or storage service is needed. Tests use the repository toolchain and existing runtime adapters. Existing acoustic runtime requirements remain unchanged; preserve their actionable setup failures. No missing new setup obligation was found.

## Open Questions

No blocking product decision remains. Apply must establish reproducible work-count and latency baselines; there is no agreed numerical latency target. If exact saved pronunciation binding compatibility cannot be maintained, stop that approach and make a separate version/migration decision before changing those identities. Downstream full-input hash changes follow the explicit regeneration decision above; performance-only changes must preserve outputs for identical validated inputs.
