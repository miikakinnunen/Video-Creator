# Integration Closure Ledger
> Planning seeds; apply maintains implementation evidence. Project ledger: [planning/integration-ledger.md](../../../planning/integration-ledger.md).

#### ICL-1: Policy and safe audio pacing must reach canonical production timing

Status: In progress
Project row: PIL-39
Source: [design](design.md), [delta specs](specs/production-timeline/spec.md) and [planning audits](planning-audit.md)
Needed by: `add-natural-scene-pauses`
Required closure:
- Wire one validated production policy to speech-safe scene boundaries, verified quiet intervals and inspected immutable chunks; preserve source samples and establish versioned time/visibility maps with actionable local-tool setup.
- Owner: Tasks 1.1–2.3, 3.1 and 6.2.
Verification:
- Phase 1 boundary implementation verified: policy/full-alignment adapters, exact source/map/visibility contracts, 21 semantic matching cases, 16 injected PCM cases and 10 clock-map cases. Phase selection: 85 passed; full suite: 1,612 passed / 6 opt-in skipped; build passed. [Scenario proofs](evidence/phase-1.md#task-2-3), [public contracts/audit](evidence/phase-1.md#phase-1-public-surface-and-integration-audit), [gate](evidence/phase-1.md#phase-gate).
- Real source identity/probing/chunk materialization remains task 3.1; runtime generation 3.4/4.1 and tool/setup documentation 6.2. Synthetic quiet evidence does not prove real-speech acceptance (5.3/6.1). Status remains In progress.

#### ICL-2: Paced audio captions and timeline must activate as one successor

Status: In progress
Project row: PIL-40
Source: [design](design.md), [delta specs](specs/production-timeline/spec.md) and [planning audits](planning-audit.md)
Needed by: `add-natural-scene-pauses`
Required closure:
- Publish mapped global exports and source-bound timeline/media together; preserve readability, idempotency and source history and recover honestly from concurrency, source races, registration failure and restart.
- Owner: Tasks 3.2–3.4, 4.3 and 6.3.
Verification:
- Task 1.3 verified source-versus-production identity and mapped provenance contracts (full suite 1,565 passed / 6 skipped; build passed); no publication claim. Three-format allocation and atomic successor activation remain tasks 3.2–3.4/4.3/6.3. Evidence: [Phase 1](evidence/phase-1.md#task-1-3).

#### ICL-3: Default shell and commands must expose pacing and recovery

Status: Open
Project row: PIL-41
Source: [design](design.md), [delta specs](specs/production-timeline/spec.md) and [planning audits](planning-audit.md)
Needed by: `add-natural-scene-pauses`
Required closure:
- Inject pacing into normal backend startup, timeline route/command and narration-stage/workflow models; surface effective policy, persistent blockers and successor package guidance after tuning without another TTS/alignment run.
- Owner: Tasks 4.1–4.3 and 6.2.
Verification:
- Planned, not executed: normal-startup route/command and mounted UI success/failure/reload tests with TTS/alignment call-count and restart/policy-staleness assertions.

#### ICL-4: Frozen packages must execute paced audio captions and visual boundaries

Status: Open
Project row: PIL-42
Source: [design](design.md), [delta specs](specs/production-timeline/spec.md) and [planning audits](planning-audit.md)
Needed by: `add-natural-scene-pauses`
Required closure:
- Carry canonical paced media and visibility through authoring requests, producer tools/guidance, actual composition validation, successor approval and immutable rendering; demonstrate actual silence and scene lead-in on disposable media.
- Owner: Tasks 5.1–5.3 and 6.1–6.3.
Verification:
- Planned, not executed: package placement rejection/import/approval tests, short real render with acoustic/frame checks and disposable double-slit transition previews at 0.9/1.0/1.2 seconds.

