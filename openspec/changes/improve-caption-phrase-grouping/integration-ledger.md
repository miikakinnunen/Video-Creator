# Integration Closure Ledger
> Project ledger: [planning/integration-ledger.md](../../../planning/integration-ledger.md#pil-38-preferred-caption-grouping-must-reach-production-exports-and-timeline).
> Proposal seeds only. Verification below describes planned checks; implementation and execution evidence do not exist yet.

#### ICL-1: Preferred grouping must reach current exports and timeline

Status: Open
Project row: PIL-38
Source: Proposal; design decisions 1–4; narration delta; tasks 1.1–2.4
Needed by: `improve-caption-phrase-grouping`, Phases 1–2
Required closure:
- Reach quality-aware grouping through default production timing generation and the registered operator/scriptable path, preserving optional caller compatibility, all hard timing guarantees and complete feasible continuations.
- Verify multiple-phrase provenance, exact global rich/SRT/VTT intervals, canonical scene/cue linkage and unchanged structured caption-analyzer thresholds.
- Verify explicit successor generation, unchanged WAVs, historical exports/output, package staleness, restart reads and truthful impossible-input recovery; no preference-only blocker or implicit project rewrite.
Verification:
- Planned, unexecuted: formatter exact-grouping regressions and independent feasibility/quality oracle (1.1–1.4); normal route/service/export/timeline/analyzer/history/reload suites and build (2.1–2.4); whole-change gate (3.4).

#### ICL-2: Disposable acceptance must demonstrate viewing improvement without modifying source media

Status: Open
Project row: PIL-38
Source: Reported double-slit passage; design risks and migration; tasks 3.1–3.4
Needed by: `improve-caption-phrase-grouping`, Phase 2
Required closure:
- Reuse the existing explicit media-copy/runtime preflight path with documented source directory and existing offline model/FFprobe setup; missing prerequisites must be actionable and never count as passed acceptance.
- Compare saved and improved cue groups around 19–26 seconds and across all six segments, demonstrate fewer avoidable short cues and preserved hard constraints, and distinguish pure formatting comparison from any normal service-triggered re-alignment.
- Preserve original project documents and audio hashes; prove current exports, analyzer and timeline on the disposable workspace and document the explicit operator regeneration sequence without a live repair/render claim.
Verification:
- Planned, unexecuted: disposable-copy harness/preflight and before/after comparison (3.1–3.2); narration setup/regeneration documentation (3.3); final current integration/configuration audit (3.4).

## Dependency-surface audit

No formal `blocked-by` change is introduced. The prior `fix-caption-display-allocation` implementation is complete but unarchived; this proposal does not depend on unfinished work, alter that proposal, or treat its unsynced spec delta as the authoritative synced spec. Deployed 300 ms synchronization/constructive-feasibility behavior is explicitly retained and regression-tested here. If its canonical spec is synced before apply/archive, re-read and merge this delta without dropping its requirements.

The complete project record index and active owners were inspected. PIL-31 is Closed for hard readability/global-clock integration, which remains required and is not weakened; this change adds a different soft grouping obligation, PIL-38, instead of reopening or claiming historical proof as current verification. PIL-6, PIL-36 and PIL-37 retain unrelated named owners. No new ownerless dependency capability was found.

| Existing public surface | Planned consumption or continuing responsibility |
|---|---|
| Narration generation/regeneration/preview | Unchanged existing operations; tasks 2.1/2.3 verify audio preservation, no TTS call to change grouping, and existing invalidation/recovery. |
| Speech timing, formatted timing, export and readiness | Normal timing operation and route/client exercised in 2.1–2.4; existing freshness and alignment checks remain effective. |
| `FormattedCaptionCue.phraseIds` and serialization | Multi-phrase provenance audit and ordered IDs in 2.1/2.2; no new schema. |
| Timeline generate/read/validate/readiness | Exact cue linkage, coverage, offsets, regeneration and restart in 2.2/2.3. |
| Structured caption quality input/analyzer | Same final global clock and unchanged 20 cps/coverage contract in 2.2/2.4. Full report/review/baseline/sample operations remain owned by existing quality capability; no new quality presentation is introduced. |
| Package readiness/approval/execution | Changed caption/timeline identities stale existing package in 2.3; new package authoring/import/approval/render remains the existing explicit workflow, documented in 3.3. |
| Frontend narration controls and scriptable entrypoints | Existing operations retain reachability; default startup/registered route/client audit in 2.2/2.4; no new control to leave unwired. |

## External dependency and configuration audit

No new package, environment variable, credential, binary, port, feature flag, provider selection, database, storage service or model is introduced. Preferences are optional formatter inputs with normal production defaults, not required operator configuration. Deterministic regressions require existing Node/TypeScript/Vitest only. Opt-in normal-operation acceptance reuses the current local narration/alignment runtime, cached model and FFprobe plus an explicitly supplied source directory. Tasks 3.1/3.3 cover actionable first-use checks and setup/invocation; 3.2 supplies actual acceptance or leaves ICL-2 Open. No implicit downloads, invented provider fallback or new app mastering capability is assumed.
