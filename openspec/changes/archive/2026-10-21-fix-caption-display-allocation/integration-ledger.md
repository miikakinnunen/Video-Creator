# Integration Closure Ledger
> Maintained by apply runs. Project ledger: [planning/integration-ledger.md](../../../planning/integration-ledger-closed.md#pil-31-production-captions-must-share-publication-readability-and-one-global-quality-clock).
> Current proof and approvals: [Phase 1 evidence](evidence/phase-1.md), [Phase 2/final evidence](evidence/phase-2.md#final-gate). All three obligations are Closed.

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
- Service closure remains valid under the current 1,502-test suite/build and complete final audit. ICL-2/3 and aggregate PIL-31 are now Closed. [Whole-change closure](evidence/phase-2.md#final-gate). Six existing render/sample opt-ins remain skipped; separately executed saved-media/model acceptance passed, without a render/playback claim.

#### ICL-2: Durable formatting blockers must reach typed shell recovery

Status: Closed
Project row: PIL-31
Source: Shell delta; design decision 5; tasks 3.1–3.3
Needed by: `fix-caption-display-allocation`, Phase 2
Required closure:
- Carry distinct failure-review action and segment/cue/timing/remediation evidence from stage composition through actual backend/client mappings to the mounted narration UI and guided workflow.
- Keep explicit retry reachable, current formatting failure separate from alignment absence, and prior named audio success distinct from blocked subtitles after refresh/reload.
- Successful recovery must clear the blocker and advance current export/timeline guidance without stale completion claims.
Verification:
- Closed after tasks 3.1–3.3: distinct typed review/projection, reachable primary review and secondary retry, optional IDs/seconds/remediation, earlier named success versus current subtitle failure, and durable restart/reload/retry/recovery verified through production startup, registered routes, typed client and mounted App. Focused selection 58 files / 250 passed; final build passed. [Exact scenario/command proof](evidence/phase-2.md#task-3-3), [six-item closure audit](evidence/phase-2.md#section-3-audit-and-closure).
- Public RED and diagnostic coverage: [task 3.1](evidence/phase-2.md#task-3-1), [task 3.2](evidence/phase-2.md#task-3-2). The Section 3 path uses synthetic external audio/alignment; ICL-3 now separately verifies actual saved-media/model acceptance and the whole-change gate. [Final closure](evidence/phase-2.md#final-gate).

#### ICL-3: Disposable real-media acceptance must preflight existing runtime and preserve evidence

Status: Closed
Project row: PIL-31
Source: Issue acceptance criteria; design decision 6; tasks 4.1–4.3
Needed by: `fix-caption-display-allocation`, Phase 2
Required closure:
- Document and preflight the explicit source-directory input and existing offline alignment/runtime capabilities with actionable `docs/narration-runtime.md` setup references; never silently download or treat unavailable media as passing proof.
- Exercise a disposable double-slit copy through normal timing/export/timeline boundaries, retain original document/WAV hashes and history, and verify exported intervals, analyzer limits, current timeline linkage and representative synchronization.
- Report re-alignment/text-linkage differences or unrelated blockers honestly. Missing runtime/media or a blocked timeline leaves acceptance open; no original project mutation is authorized by this proposal.
- Complete current whole-change build/full-suite/public-surface/configuration audits before resolving the reused project obligation; retain all prior unique PIL-31 evidence.
Verification:
- Tasks 4.1–4.2 verify documented setup and real disposable double-slit acceptance: six WAVs preserved, 200 cues / 15 scenes / 379.691 s, exact exports and 20 cps, real local alignment, normal registrations/readiness, immutable successful successor history and cleanup. Source all 56 files unchanged. [Exact task proof and limitations](evidence/phase-2.md#task-4-2), [complete media report](evidence/caption-media-copy-report.json). Transcript differences are reported; no editorial/linkage blocker or forced input change. Task 4.3 passed the current 1,502-test whole-change suite, post-suite build and all final audits; ICL-3 and PIL-31 are Closed. [Exact final closure](evidence/phase-2.md#final-gate), [six-item audit](evidence/final-public-surface-audit.md#closure-checklists-deferrals-and-completion-levels). Read-only triage in [investigation.md](investigation.md#checks-performed) is not closure proof.

## Dependency-surface audit

No declared `blocked-by` change and no dependency on an active/unarchived implementation. `align-caption-quality-contracts` is archived and its behavior is synced into existing capability specs; its previously unfinished PIL-31 completion audit is satisfied by this change's current final gate. The design clarification was read at `openspec/changes/archive/2026-10-16-align-caption-quality-contracts/ARCHITECTURE.md`, including shorter display-span permission; no absent active path is relied on. No archived PIL closure is reused as current verification.

| Shipped public surface | Verified consumption or existing owner |
|---|---|
| Narration generate/regenerate/preview | Existing unchanged operations; fake boundaries ensure allocation does not call TTS, and shell tests retain prior audio outcome/preview behavior. No new exposure gap. |
| Narration generate timing/export/readiness | Tasks 1–2 and 4.2 exercise the actual operations, failure persistence, current artifacts and recovery. |
| Production speech timing generate/readiness | Tasks 2.3 and 4.2 preserve freshness/hash checks, distinguish failed alignment from allocation and use normal timing service orchestration. |
| Timeline generate/read/validate/readiness | Task 2.2 and 4.2 verify exact current linkage, coverage and readiness; existing operations stay scriptable. |
| Shell narration stage, action outcomes, primary guidance and typed mutations | Section 3 verified projection/client/UI/action gating together, including explicit retry and normal mounted reload/recovery. |
| Quality structured caption input/analyzer | Task 2.2 checks the same final exported clock and current cue/scene linkage. Full assessment/report/review/baseline/sample operations remain unchanged under `publish-candidate-quality`; no new render/quality UI work is required. |
| Package readiness and renderer preflight | Task 2.2 verifies caption identity invalidation and blocked preflight; package authoring/render execution remain existing lifecycle/renderer responsibilities. |

No unexposed dependency capability requires a new planned deferral or ownership decision. Existing unrelated PIL-6, PIL-36 and PIL-37 deferrals retain their named owners and statuses. The complete project index was inspected; caption record PIL-31 is reused and now Closed in the project archive rather than duplicated. Relevant archived record titles PIL-7/8/9 describe existing setup/reachability/coherence; their historical closure is not used as proof of the current fix.

## External dependency and configuration audit

The application correction introduces no package, binary, environment variable, credential, port, flag, model selection, database or storage dependency. The optional integration check consumes the existing Node/TypeScript test tools, Python/uv alignment runtime, cached model and FFprobe, plus a source directory passed explicitly as a local argument. Task 4.1 documents invocation/setup; task 4.2 verified first-use unavailability and actual offline/model acceptance; task 4.3 passed the final dependency/configuration audit. ICL-3 is Closed. Existing runtime setup and offline verification documentation were inspected; no new provider setup is inferred or deferred to an unnamed change.
