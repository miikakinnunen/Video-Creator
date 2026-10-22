# Integration Closure Ledger
> Planning seeds; apply maintains implementation evidence. Project ledger: [planning/integration-ledger.md](../../../planning/integration-ledger.md).

#### ICL-1: Policy and safe audio pacing must reach canonical production timing

Status: Open
Project row: PIL-39
Source: [design](design.md), [delta specs](specs/production-timeline/spec.md) and [planning audits](planning-audit.md)
Needed by: `add-natural-scene-pauses`
Required closure:
- Wire one validated production policy to speech-safe scene boundaries, verified quiet intervals and inspected immutable chunks; preserve source samples and establish versioned time/visibility maps with actionable local-tool setup.
- Owner: Tasks 1.1–2.3, 3.1 and 6.2.
Verification:
- Planned, not executed: policy/boundary/sample-coverage regressions and production PCM/FFprobe adapter checks; source hashes and measured silence must agree.

#### ICL-2: Paced audio captions and timeline must activate as one successor

Status: Open
Project row: PIL-40
Source: [design](design.md), [delta specs](specs/production-timeline/spec.md) and [planning audits](planning-audit.md)
Needed by: `add-natural-scene-pauses`
Required closure:
- Publish mapped global exports and source-bound timeline/media together; preserve readability, idempotency and source history and recover honestly from concurrency, source races, registration failure and restart.
- Owner: Tasks 3.2–3.4, 4.3 and 6.3.
Verification:
- Planned, not executed: caption three-format/readability tests, production generation failure/restart/concurrency tests and exact policy/source freshness checks.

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

