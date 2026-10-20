# Integration Closure Ledger
> Maintained by apply runs. Project ledger: [planning/integration-ledger.md](../../../planning/integration-ledger.md#pil-31-production-captions-must-share-publication-readability-and-one-global-quality-clock).
> Current proof and approvals: [Phase 1 evidence](evidence/phase-1.md). Phase 1 service closure is verified; Phase 2 UI/media/final obligations remain Open.

#### ICL-1: Bounded allocation must reach current exports and canonical timeline

Status: Closed
Project row: PIL-31
Source: Issue 1; narration delta; design decisions 1–4; tasks 1.1–2.3
Needed by: `fix-caption-display-allocation`, Phase 1
Required closure:
- Wire the corrected bounded deterministic allocator into normal timing generation, including globally constrained segment joins, without changing text, source timing, WAVs, reading limits or canonical duration.
- Verify exact rich/SRT/VTT intervals through the actual caption analyzer and timeline boundaries, plus current registrations, downstream invalidation, historical preservation, durable failure after restart and successful recovery.
- Preserve PIL-31's earlier clock/publication/history requirements; local correction checks alone do not close its outstanding whole-application audit.
Verification:
- Closed at the Phase 1 gate: bounded constructive allocation reaches normal timing/export/canonical timeline, including final-clock joins, analyzer acceptance, registrations, durable blocked restart, preserved history/WAVs, successful recovery and constrained diagnostics. Full suite 324 passing files / 1,488 passed / six opt-in skipped; post-suite TypeScript build passed. [Exact current gate and closure checklist](evidence/phase-1.md#phase-gate), [public/runtime/configuration audit](evidence/phase-1-public-surface-audit.md).
- Subject-specific proofs: [join/suffix/synchronization/offsets](evidence/phase-1.md#task-2-1), [normal typed-route service chain/history/recovery](evidence/phase-1.md#task-2-2), [constrained diagnostics/missing alignment](evidence/phase-1.md#task-2-3). Earlier local RED/oracle/complexity proof remains in tasks 1.1–1.4 of the same evidence file.
- This closes the service path only. PIL-31 remains In progress through ICL-2/3: Phase 2 owns typed/mounted UI recovery, saved-media acceptance and final whole-change verification. Six skipped opt-in tests and actual saved-media/model/render execution are not represented as passing proof.

#### ICL-2: Durable formatting blockers must reach typed shell recovery

Status: Open
Project row: PIL-31
Source: Shell delta; design decision 5; tasks 3.1–3.3
Needed by: `fix-caption-display-allocation`, Phase 2
Required closure:
- Carry distinct failure-review action and segment/cue/timing/remediation evidence from stage composition through actual backend/client mappings to the mounted narration UI and guided workflow.
- Keep explicit retry reachable, current formatting failure separate from alignment absence, and prior named audio success distinct from blocked subtitles after refresh/reload.
- Successful recovery must clear the blocker and advance current export/timeline guidance without stale completion claims.
Verification:
- Planned, unexecuted: stage unit cases, typed narration route/client regression and mounted UI failure/reload/retry/recovery workflows in task 3.3, plus full suite/build in task 4.3.

#### ICL-3: Disposable real-media acceptance must preflight existing runtime and preserve evidence

Status: Open
Project row: PIL-31
Source: Issue acceptance criteria; design decision 6; tasks 4.1–4.3
Needed by: `fix-caption-display-allocation`, Phase 2
Required closure:
- Document and preflight the explicit source-directory input and existing offline alignment/runtime capabilities with actionable `docs/narration-runtime.md` setup references; never silently download or treat unavailable media as passing proof.
- Exercise a disposable double-slit copy through normal timing/export/timeline boundaries, retain original document/WAV hashes and history, and verify exported intervals, analyzer limits, current timeline linkage and representative synchronization.
- Report re-alignment/text-linkage differences or unrelated blockers honestly. Missing runtime/media or a blocked timeline leaves acceptance open; no original project mutation is authorized by this proposal.
- Complete current whole-change build/full-suite/public-surface/configuration audits before resolving the reused project obligation; retain all prior unique PIL-31 evidence.
Verification:
- Planned, unexecuted: explicit opt-in disposable-copy media check and before/after SHA-256 inventory in task 4.2; full test/build and final closure audit in task 4.3. Read-only triage in [investigation.md](investigation.md#checks-performed) is not closure proof.

## Dependency-surface audit

No declared `blocked-by` change and no dependency on an active/unarchived implementation. `align-caption-quality-contracts` is archived and its behavior is synced into existing capability specs; its PIL-31 completion audit remains unfinished. The design clarification was read at `openspec/changes/archive/2026-10-16-align-caption-quality-contracts/ARCHITECTURE.md`, including shorter display-span permission; no absent active path is relied on. No archived PIL closure is reused as current verification.

| Shipped public surface | Planned consumption or existing owner |
|---|---|
| Narration generate/regenerate/preview | Existing unchanged operations; fake boundaries ensure allocation does not call TTS, and shell tests retain prior audio outcome/preview behavior. No new exposure gap. |
| Narration generate timing/export/readiness | Tasks 1–2 and 4.2 exercise the actual operations, failure persistence, current artifacts and recovery. |
| Production speech timing generate/readiness | Tasks 2.3 and 4.2 preserve freshness/hash checks, distinguish failed alignment from allocation and use normal timing service orchestration. |
| Timeline generate/read/validate/readiness | Task 2.2 and 4.2 verify exact current linkage, coverage and readiness; existing operations stay scriptable. |
| Shell narration stage, action outcomes, primary guidance and typed mutations | Section 3 updates projection/client/UI/action gating together, including explicit retry. |
| Quality structured caption input/analyzer | Task 2.2 checks the same final exported clock and current cue/scene linkage. Full assessment/report/review/baseline/sample operations remain unchanged under `publish-candidate-quality`; no new render/quality UI work is required. |
| Package readiness and renderer preflight | Task 2.2 verifies caption identity invalidation and blocked preflight; package authoring/render execution remain existing lifecycle/renderer responsibilities. |

No unexposed dependency capability requires a new planned deferral or ownership decision. Existing unrelated PIL-6, PIL-36 and PIL-37 deferrals retain their named owners and statuses. The complete project index was inspected; the active caption record PIL-31 is equivalent and reused rather than duplicated. Relevant archived record titles PIL-7/8/9 describe existing setup/reachability/coherence; their historical closure is not used as proof of the current fix.

## External dependency and configuration audit

The application correction introduces no package, binary, environment variable, credential, port, flag, model selection, database or storage dependency. The optional integration check consumes the existing Node/TypeScript test tools, Python/uv alignment runtime, cached model and FFprobe, plus a source directory passed explicitly as a local argument. Task 4.1 documents invocation/setup, task 4.2 checks first-use availability and reports actionable unavailable state, and ICL-3 remains Open until execution. Existing runtime setup and offline verification documentation were inspected; no new provider setup is inferred or deferred to an unnamed change.
