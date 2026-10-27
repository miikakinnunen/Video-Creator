# Integration Closure Ledger
> Maintained by apply runs. Project ledger: [active index](../../../../planning/integration-ledger.md).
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
- Source v3 publication/cache/diagnostics/history/binding safety remains verified under the Phase 1 gate; current following-word article policy, frozen absent-marker reads and six-WAV source recovery are verified in [task 4.3](evidence/phase-2.md#task-43-article-repair-and-acceptance), [scope/reader repairs](evidence/phase-2.md#task-45-defensive-reader-and-gate-recovery) and [final gate](evidence/phase-2.md#final-gate). No downstream success is inferred from source alone.

<a id="icl-2"></a>
#### ICL-2: Replacement spans must survive pacing and frozen output

Status: Closed
Project row: PIL-51
Source: [design decisions](design.md#decisions), [planning audits](planning-audit.md); tasks 3.1–3.4, 4.3–4.4
Needed by: `reconcile-anchored-caption-spans`
Required closure:
- Semantic and existing acoustic consumers must handle span-to-original support, prohibit invented internal cuts and map whole units into paced exports and current frozen render inputs without rewriting source audio or approved history.
- Complete tasks 3.1–3.4, 4.3–4.4; retain durable subject-specific proof before closure.
Verification:
- Whole-unit semantic/acoustic/paced/frozen successors verified in tasks 3.1–3.4; both original and missing-article full package/restart/actual-render cases pass in [task 4.4](evidence/phase-2.md#task-44). All six real source sections succeed; separate acoustic “12” blockage is inventoried and sibling-owned in [task 4.3](evidence/phase-2.md#task-43-article-repair-and-acceptance). [Final gate/closure](evidence/phase-2.md#final-gate) passed; no real-project paced/render success is claimed.

<a id="icl-3"></a>
#### ICL-3: Automatic caption correction and precise recovery must reach operators

Status: Closed
Project row: PIL-52
Source: [design decisions](design.md#decisions), [planning audits](planning-audit.md); tasks 4.1–4.2, 4.5
Needed by: `reconcile-anchored-caption-spans`
Required closure:
- Default startup, service/command/route/client and both Narration render paths must treat accepted replacements as ordinary success and expose inspectable non-blocking details, while retaining original-location unresolved recovery across reload.
- Complete tasks 4.1–4.2, 4.5; retain durable subject-specific proof before closure.
Verification:
- Default service/command/HTTP/client/stage automatic success and durable original-conflict recovery verified in [task 4.1](evidence/phase-2.md#task-41); both mounted preview paths, history/reload/deduplication/obsolete responses in [task 4.2](evidence/phase-2.md#task-42). Runtime setup/current policy/recovery documentation and [final gate](evidence/phase-2.md#final-gate) pass. Corrections remain informational and require no extra approval.

<a id="icl-4"></a>
#### ICL-4: Replacement successors must preserve source bindings and legacy history

Status: Closed
Project row: PIL-53
Source: [design decisions](design.md#decisions), [planning audits](planning-audit.md); tasks 1.3, 2.5, 3.4, 4.3–4.5
Needed by: `reconcile-anchored-caption-spans`
Required closure:
- Version-3 readers, refresh, correction warnings, downstream invalidation and successor publication must preserve frozen v1/v2 semantics, original raw/audio identities and approved package history; current sibling consumers must have explicit span compatibility ownership.
- Complete tasks 1.3, 2.5, 3.4, 4.3–4.5; retain durable subject-specific proof before closure.
Verification:
- Frozen v1/v2 and absent-marker v3 semantics, current policy tamper protection, original raw/WAV identities and six-WAV source recovery verified in [task 4.3](evidence/phase-2.md#task-43-article-repair-and-acceptance); immutable approved bytes/stale requests/restart/full output in [task 4.4](evidence/phase-2.md#task-44). Source race/storage/history proof from Phase 1 plus [current whole-change gate](evidence/phase-2.md#final-gate) pass. Sibling new acoustic consumers remain explicitly owned by PIL-49.
