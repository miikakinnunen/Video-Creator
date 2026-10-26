# Integration Closure Ledger
> Maintained by apply runs. Project ledger: [active index](../../../planning/integration-ledger.md).
> Apply evidence records verified boundaries; unexecuted runtime acceptance remains explicit.

<a id="icl-1"></a>
#### ICL-1: Versioned replacement spans must reach source caption publication

Status: In progress
Project row: PIL-50
Source: [design decisions](design.md#decisions), [planning audits](planning-audit.md); tasks 1.1–1.3, 2.1–2.5
Needed by: `reconcile-anchored-caption-spans`
Required closure:
- Source reconciliation, effective-unit formatting, valid raw cache and immutable legacy reads must be wired through generation and refresh, with current approved wording and exact proof.
- Complete tasks 1.1–1.3, 2.1–2.5; retain durable subject-specific proof before closure.
Verification:
- Verified contract/legacy boundary and portable original diagnostic corpus: [tasks 1.1–1.3](evidence/phase-1.md#task-13). V3 correspondence, formatting, cache and race/publication acceptance remain unexecuted, owned by tasks 2.1–2.5.

<a id="icl-2"></a>
#### ICL-2: Replacement spans must survive pacing and frozen output

Status: Open
Project row: PIL-51
Source: [design decisions](design.md#decisions), [planning audits](planning-audit.md); tasks 3.1–3.4, 4.3–4.4
Needed by: `reconcile-anchored-caption-spans`
Required closure:
- Semantic and existing acoustic consumers must handle span-to-original support, prohibit invented internal cuts and map whole units into paced exports and current frozen render inputs without rewriting source audio or approved history.
- Complete tasks 3.1–3.4, 4.3–4.4; retain durable subject-specific proof before closure.
Verification:
- Planned, unexecuted: Interior mismatch then safe scene boundary; internal-span cut rejection; acoustic/PCM regressions; sample coverage, mapped JSON/SRT/VTT, restart and disposable package/render integration.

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
- Frozen v1/v2 round trips, version/hash/order/coverage tamper and contract hashing verified: [task 1.3](evidence/phase-1.md#task-13). V3 refresh/race/history, frozen package and real-project proof remain with tasks 2.5, 3.4, 4.3–4.5; sibling PIL-49 remains Open.

