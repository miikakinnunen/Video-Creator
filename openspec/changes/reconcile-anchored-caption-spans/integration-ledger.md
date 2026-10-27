# Integration Closure Ledger
> Maintained by apply runs. Project ledger: [active index](../../../planning/integration-ledger.md).
> Apply evidence records verified boundaries; unexecuted runtime acceptance remains explicit.

<a id="icl-1"></a>
#### ICL-1: Versioned replacement spans must reach source caption publication

Status: Closed
Project row: PIL-50
Source: [design decisions](design.md#decisions), [planning audits](planning-audit.md); tasks 1.1–1.3, 2.1–2.5
Needed by: `reconcile-anchored-caption-spans`
Required closure:
- Source reconciliation, effective-unit formatting, valid raw cache and immutable legacy reads must be wired through generation and refresh, with current approved wording and exact proof.
- Complete tasks 1.1–1.3, 2.1–2.5; retain durable subject-specific proof before closure.
Verification:
- Source v3 correspondence/proof, effective-unit JSON/SRT/VTT, reusable raw cache, original diagnostics/history, source races/atomic failure/restart and compatible v1/v2 reads verified through public boundaries and default source HTTP/command paths. Deleted-audio, symbol, injected-caption and mounted recovery repairs pass the current gate: 375 files / 1,984 tests passed, six existing opt-in skipped; post-suite build passed. [Six-item source closure and exact proof](evidence/phase-1.md#phase-gate). Downstream/operator completion remains ICL-2–4.

<a id="icl-2"></a>
#### ICL-2: Replacement spans must survive pacing and frozen output

Status: In progress
Project row: PIL-51
Source: [design decisions](design.md#decisions), [planning audits](planning-audit.md); tasks 3.1–3.4, 4.3–4.4
Needed by: `reconcile-anchored-caption-spans`
Required closure:
- Semantic and existing acoustic consumers must handle span-to-original support, prohibit invented internal cuts and map whole units into paced exports and current frozen render inputs without rewriting source audio or approved history.
- Complete tasks 3.1–3.4, 4.3–4.4; retain durable subject-specific proof before closure.
Verification:
- Semantic whole-unit coverage and later original scene boundary verified: [task 3.1](evidence/phase-2.md#task-31). Whole-span acoustic reference/cache/strict cut checks verified: [task 3.2](evidence/phase-2.md#task-32). Whole-unit paced/default HTTP/restart publication verified: [task 3.3](evidence/phase-2.md#task-33). Frozen successor/request/restart/approved-byte preservation and real production rendered captions verified: [task 3.4](evidence/phase-2.md#task-34). Remaining real-project/full acceptance: tasks 4.3–4.4.

<a id="icl-3"></a>
#### ICL-3: Automatic caption correction and precise recovery must reach operators

Status: Open
Project row: PIL-52
Source: [design decisions](design.md#decisions), [planning audits](planning-audit.md); tasks 4.1–4.2, 4.5
Needed by: `reconcile-anchored-caption-spans`
Required closure:
- Default startup, service/command/route/client and both Narration render paths must treat accepted replacements as ordinary success and expose inspectable non-blocking details, while retaining original-location unresolved recovery across reload.
- Complete tasks 4.1–4.2, 4.5; retain durable subject-specific proof before closure.
Verification:
- Planned, unexecuted: Real service/default-route/command tests, mounted UI success/blocked/reload/history and obsolete-response cases, model/cache/setup distinction and documented recovery.

<a id="icl-4"></a>
#### ICL-4: Replacement successors must preserve source bindings and legacy history

Status: In progress
Project row: PIL-53
Source: [design decisions](design.md#decisions), [planning audits](planning-audit.md); tasks 1.3, 2.5, 3.4, 4.3–4.5
Needed by: `reconcile-anchored-caption-spans`
Required closure:
- Version-3 readers, refresh, correction warnings, downstream invalidation and successor publication must preserve frozen v1/v2 semantics, original raw/audio identities and approved package history; current sibling consumers must have explicit span compatibility ownership.
- Complete tasks 1.3, 2.5, 3.4, 4.3–4.5; retain durable subject-specific proof before closure.
Verification:
- Frozen v1/v2 round trips and tamper proof: [task 1.3](evidence/phase-1.md#task-13); v3 semantic recomputation: [task 2.2](evidence/phase-1.md#task-22); source refresh/race/history/write-failure/restart safety: [task 2.5](evidence/phase-1.md#task-25), [recovery](evidence/phase-1.md#task-25-recovery), [current gate](evidence/phase-1.md#phase-gate). Frozen successor/approved-byte/stale-request/restart/render safety verified: [task 3.4](evidence/phase-2.md#task-34). Remaining real-project/full acceptance/final audit stays with tasks 4.3–4.5. Sibling PIL-49 remains Open.
