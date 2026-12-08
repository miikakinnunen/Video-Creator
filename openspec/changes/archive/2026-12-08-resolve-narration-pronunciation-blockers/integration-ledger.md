# Integration Closure Ledger

Project ledger: [planning/integration-ledger.md](../../../planning/integration-ledger.md).

<a id="icl-1"></a>
#### ICL-1: Reviewed phrases reach the default Narration workflow

Status: Closed
Project row: PIL-69
Source: Design decisions on source-bound workflow, eligibility and activation. Existing surface covered by PIL-55 and PIL-59.
Needed by: resolve-narration-pronunciation-blockers
Required closure:
- Tasks 1.2–2.3 wire both new-synthesis variants through storage, public commands, default HTTP/client and mounted Narration, including current stage guidance before audio, occurrence scoping, revision/reload recovery and revoke. Keep current interpretations and retrospective preview/listen confirmation reachable.
Verification:
- The default HTTP/command and Chrome workflows verify source-bound save/revoke, reload, stale recovery, explicit full and segment generation, and mismatch playback. The configured browser run verified both actions with actual Kokoro and faster-whisper requests. [Runtime proof](evidence/phase-1.md#task-21) · [Configured acceptance](evidence/phase-2.md#task-41).

<a id="icl-2"></a>
#### ICL-2: Reviewed speech persists through measured caption publication

Status: Closed
Project row: PIL-70
Source: Design decisions on a shared speech plan and activation. Existing synthesis/caption authority covered by PIL-54.
Needed by: resolve-narration-pronunciation-blockers
Required closure:
- Tasks 1.3, 3.1 and 3.3 carry the verified decision and original display span through exact provider requests, verified activation, recognition correspondence, cached refresh and registered rich JSON/SRT/VTT. Preserve raw evidence and require current occurrence, audio and plan identities.
Verification:
- The narration service verifies exact requests and rollback. Default HTTP verifies measured correspondence, cached refresh after restart, JSON/SRT/VTT publication and refusal to export stale reviewed captions. Configured browser acceptance verifies approved wording in all three exports. [Restart and export proof](evidence/phase-2.md#task-33) · [Configured acceptance](evidence/phase-2.md#task-41).

<a id="icl-3"></a>
#### ICL-3: Production consumers retain independent evidence and freshness

Status: Closed
Project row: PIL-71
Source: Production timeline delta and design decisions on measured groups and readiness. Existing production wiring covered by PIL-57 and PIL-58.
Needed by: resolve-narration-pronunciation-blockers
Required closure:
- Tasks 3.2–3.3 use the same validated reviewed ranges, measured support and effective speech in current timeline input, acoustic request and evidence validation. Decision changes must stale previous active consumers. Existing PCM, cut, caption formatting and package preflight gates still govern production.
Verification:
- Scene matching and acoustic evidence validate the original reviewed group and independently reject unsafe PCM. Default timeline and package input checks reject stale choices. Restart and historical-read compatibility passed in task 3.3. [Production reference proof](evidence/phase-2.md#task-32) · [Restart and export proof](evidence/phase-2.md#task-33).

## Dependency-surface audit

The change has no unshipped blocking changes. Current shipped interfaces were checked against the tasks.

| Existing surface | Planned consumption or preservation |
|---|---|
| Numeric normalization, parser policy, source maps and planned readings | Tasks 1.1–1.3 extend resolution for exact rejected occurrences and retain existing semantic decisions and bounds. |
| Current authority, read/set/revoke, persisted revisions/history, bounded original-audio preview and retrospective confirmation | Tasks 1.2 and 2.1–2.3 extend the existing surface and retain its original preview, confirmation and restart behavior. |
| Full and segment TTS generation, verification, readiness, timing generation, explicit cached refresh and subtitle export | Tasks 1.3, 2.1 and 3.1–4.1 exercise these existing operations with recovered phrases. |
| Original measured recognition, consumer replay, acoustic reference verification and timeline/package freshness | Tasks 3.1–3.3 bind the same current plan while retaining independent checks. |

The audited pronunciation capabilities remain reachable. A phrase-splitting editor was explicitly deferred in the design discussion. It is an optional expansion of this proposal rather than an unexposed shipped dependency. No future owner is assigned here.

## External dependency and configuration audit

The plan uses existing project storage, configured synthesis and recognition, and the current acoustic reference runtime. It adds no credentials, environment variables, ports, flags, tools, services or model selection. Existing first-use setup and actionable failures remain in `docs/narration-runtime.md` and the current runtime contracts. Tasks 4.1–4.2 exercise the configured paths and update operator guidance for the new controls.
