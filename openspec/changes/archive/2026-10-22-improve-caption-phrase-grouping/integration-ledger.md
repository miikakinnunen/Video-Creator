# Integration Closure Ledger
> Project ledger: [planning/integration-ledger.md](../../../planning/integration-ledger.md#pil-38-preferred-caption-grouping-must-reach-production-exports-and-timeline).
> Production integration, disposable real-media acceptance, documentation and final closure verified.

#### ICL-1: Preferred grouping must reach current exports and timeline

Status: Closed
Project row: PIL-38
Source: Proposal; design decisions 1–4; narration delta; tasks 1.1–2.4
Needed by: `improve-caption-phrase-grouping`, Phases 1–2
Required closure:
- Reach quality-aware grouping through default production timing generation and the registered operator/scriptable path, preserving optional caller compatibility, all hard timing guarantees and complete feasible continuations.
- Verify multiple-phrase provenance, exact global rich/SRT/VTT intervals, canonical scene/cue linkage and unchanged structured caption-analyzer thresholds.
- Verify explicit successor generation, unchanged WAVs, historical exports/output, package staleness, restart reads and truthful impossible-input recovery; no preference-only blocker or implicit project rewrite.
Verification:
- Production defaults and legacy callers preserve ordered multi-phrase provenance/current alignment and unchanged WAVs: [task 2.1](evidence/phase-2.md#task-2-1). Registered timing/export/timeline/analyzer path has identical global clocks and no findings: [task 2.2](evidence/phase-2.md#task-2-2).
- Explicit successors stale old package readiness, preserve historical package/approval/export/output evidence and audio, reload ready, and retain durable impossible-input recovery: [task 2.3](evidence/phase-2.md#task-2-3). Synthetic package/output context is explicit; no real-media/render claim.
- Current section gate: 76 files / 291 tests passed, both registered smoke profiles passed (27/31 calls, 18 cues), TypeScript build and diff checks passed. Startup, existing operator controls, dependency/configuration and all six closure items audited: [task 2.4](evidence/phase-2.md#task-2-4), [closure checklist](evidence/phase-2.md#section-2-integration-and-public-surface-audit). Real-media/setup/docs/final gate remain separately owned by ICL-2/tasks 3.1–3.4.

#### ICL-2: Disposable acceptance must demonstrate viewing improvement without modifying source media

Status: Closed
Project row: PIL-38
Source: Reported double-slit passage; design risks and migration; tasks 3.1–3.4
Needed by: `improve-caption-phrase-grouping`, Phase 2
Required closure:
- Reuse the existing explicit media-copy/runtime preflight path with documented source directory and existing offline model/FFprobe setup; missing prerequisites must be actionable and never count as passed acceptance.
- Compare saved and improved cue groups around 19–26 seconds and across all six segments, demonstrate fewer avoidable short cues and preserved hard constraints, and distinguish pure formatting comparison from any normal service-triggered re-alignment.
- Preserve original project documents and audio hashes; prove current exports, analyzer and timeline on the disposable workspace and document the explicit operator regeneration sequence without a live repair/render claim.
Verification:
- Harness comparison/provenance/report extension and existing command preflight checks verified: [task 3.1](evidence/phase-2.md#task-3-1). Actual offline-model disposable acceptance verified: 200 → 115 cues, 73 → 0 below one second, coherent apparatus passage, exact exports/current timeline/analyzer, original 429 files and 18 WAVs unchanged, immutable successor history and cleanup. [Task 3.2](evidence/phase-2.md#task-3-2), [report](evidence/caption-media-copy-report.json). Soft preference/setup/explicit successor regeneration documentation verified: [task 3.3](evidence/phase-2.md#task-3-3). Final full suite 331 files / 1,527 tests passed (six existing opt-in skipped), post-suite build, strict validation and whole-change closure audit passed: [final gate](evidence/phase-2.md#final-gate), [surface audit](evidence/final-public-surface-audit.md). No live repair/render claim.

## Dependency-surface audit

No formal `blocked-by` change is introduced. The prior `fix-caption-display-allocation` implementation is archived at `openspec/changes/archive/2026-10-21-fix-caption-display-allocation/`. Apply read the complete shipped narration capability, including its synchronized hard allocation requirements. The deployed 300 ms synchronization, global clock, text conservation and constructive-feasibility behavior is explicitly retained and regression-tested; no earlier change artifact is modified.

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
