# Integration Closure Ledger
> Maintained by apply runs. Project ledger: [active index](../../../planning/integration-ledger.md); [archive](../../../planning/integration-ledger-closed.md).
> New obligations are Open. Prior session fixes are partial implementation, not closure evidence for this proposal.

<a id="icl-1"></a>
#### ICL-1: Acoustic references and contextual cut evidence must share versioned authority

Status: Open
Project row: PIL-45
Source: [design](design.md) and [dependency/configuration audits](planning-audit.md)
Needed by: `improve-acoustic-boundary-recovery`
Required closure:
- Use one model-compatible reference policy for construction/validation/cache identity, preserve caption spelling/native source support, and enable contextual cut acceptance only with evaluated endpoint/PCM/crop/ambiguity safeguards. Owner: Tasks 1.1–3.4 and 6.3.
Verification:
- Planned, not executed for this proposal: encoded-reference/evidence/cache tests, native-frame overlap tests and labeled actual-audio safe/unsafe boundary evaluation with durable acceptance table.

<a id="icl-2"></a>
#### ICL-2: Boundary review must be reachable and source-bound across service storage and consumers

Status: Open
Project row: PIL-46
Source: [design](design.md) and [dependency/configuration audits](planning-audit.md)
Needed by: `improve-acoustic-boundary-recovery`
Required closure:
- Wire read/confirm/revoke and contained bounded preview through public service/command/default startup/HTTP/client; validate eligible candidates, binding/revision races, history/restart and reviewed-decision freshness before coordinated timeline/media/caption publication. Owner: Tasks 2.1–2.3, 4.1–4.4 and 6.2–6.4.
Verification:
- Planned, not executed for this proposal: real-route review/preview tests, containment/stale/revision/fault/restart tests, current/revoked decision timeline and immutable-package integration tests.

<a id="icl-3"></a>
#### ICL-3: Acoustic runtime and preview dependencies need reproducible setup and actionable failures

Status: Open
Project row: PIL-47
Source: [design](design.md) and [dependency/configuration audits](planning-audit.md)
Needed by: `improve-acoustic-boundary-recovery`
Required closure:
- Document and verify pinned Python/ONNX/model/runtime/FFmpeg prerequisites, model cache selection, NARRATION_PYTHON override, native preview and writable review storage; first-use checks distinguish missing/invalid assets and never download implicitly. Owner: Tasks 3.4, 4.1 and 6.1.
Verification:
- Planned, not executed for this proposal: fresh-cache/missing/invalid/runtime/tool/permission cases plus README and narration-runtime setup verification on a disposable environment.

<a id="icl-4"></a>
#### ICL-4: Narration UI must expose actionable boundary review without duplicate warning noise

Status: Open
Project row: PIL-48
Source: [design](design.md) and [dependency/configuration audits](planning-audit.md)
Needed by: `improve-acoustic-boundary-recovery`
Required closure:
- Show exact boundary-side diagnostics, contained audio preview and explicit candidate confirmation/revocation in mounted Narration; separate deduplicated caption warnings and guard stale responses, keyboard/narrow presentation and current next-action state. Owner: Tasks 5.1–5.4 and 6.2–6.4.
Verification:
- Planned, not executed for this proposal: typed stage/route/client/mounted frontend and browser cases for review/save/reload/revoke, setup and weak-evidence recovery, distinct word warnings and obsolete action responses.

<a id="icl-5"></a>
#### ICL-5: Consume corrected effective words without inventing acoustic authority

Status: Open
Project row: PIL-49
Source: [caption design](../archive/2026-10-26-improve-caption-boundary-reconciliation/design.md) and [planning audit](planning-audit.md#dependency-surface-audit)
Needed by: `improve-acoustic-boundary-recovery`
Required closure:
- Consume the existing versioned effective-word result, support explicit refresh/version compatibility from the caption change and prove corrected script words reach acoustic encoding, review, paced exports and package readiness without edits to the project script. Owner: Tasks 2.1, 3.1, 4.4 and 6.2.
Verification:
- Caption prerequisite verified in [caption task 3.4](../archive/2026-10-26-improve-caption-boundary-reconciliation/evidence/phase-1.md#task-34): algorithm-2 effective names reach existing context/expected references with original IDs, unsupported references and unsafe PCM remain blocked; 54 existing acoustic tests pass. This is compatibility evidence only. New review/package/end-to-end acceptance remains unexecuted and Open under tasks 2.1, 3.1, 4.4 and 6.2. PIL-49 now tracks this future consumer obligation separately from PIL-43 current-caption producer closure; no sibling status or task completion changes.

<a id="icl-6"></a>
#### ICL-6: Resolve refined-boundary overlap with the synced canonical specification

Status: Open
Project row: none
Source: [planning audit](planning-audit.md#baseline-and-existing-work)
Needed by: `improve-acoustic-boundary-recovery`
Required closure:
- Preserve every existing scene-pacing/freshness/publication requirement; explicitly reconcile the canonical blanket weak-character rejection and new contextual/reviewed-evidence contract before archive, without claiming the parent change’s old proof establishes new acceptance. Owner: Tasks 1.2 and 6.4.
Verification:
- Planned, not executed for this proposal: Synced canonical/delta requirement comparison, exact scenario retention check and strict validation after baseline resolution.

