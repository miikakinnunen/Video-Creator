# Integration Closure Ledger

Maintained during apply. See the [project ledger](../../../planning/integration-ledger.md).

## Proposal audits

- **Dependency surface.** There is no declared blocking change. Existing operations used here are ordinary subtitle timing, cached caption refresh, stage preview and diagnostics, scoped audio preview, wording acceptance, export, production timeline and package freshness. Tasks 2.1–2.2, 3.1–3.3 and 4.1–4.2 exercise these surfaces. Existing pronunciation choices and acoustic review retain their own entry points and eligibility. This proposal introduces no unassigned dependency capability or planned deferral. [Prior caption integration evidence](../archive/2026-10-27-reconcile-anchored-caption-spans/evidence/phase-2.md#integration-closure)
- **External configuration.** The implementation uses the existing local alignment model, verified project WAVs, raw-alignment storage, local backend and browser workflow. It introduces no new model, executable, provider, credential, port, feature flag or storage service. Tasks 2.1, 3.1 and 4.1 cover cached use, unavailable previews and operator guidance. Existing setup and runtime failure handling remain applicable. [Narration runtime guide](../../../docs/narration-runtime.md)

## Runtime obligations

<a id="icl-1"></a>
#### ICL-1: Sentence-break inference reaches current caption generation and refresh

Status: Closed
Project row: PIL-72
Source: [Design](design.md) and [implementation tasks](tasks.md)
Needed by: Phase 1 tasks 1.1–2.1
Required closure:
- Wire the same bounded break inference, current proof replay and correction diagnostics through ordinary subtitle timing, cached refresh, preview/reload and subtitle exports. Keep raw recognition, WAV bytes and earlier-policy artifacts intact.
Verification:
- Default timing, provider-free cached refresh, preview/reload and JSON/SRT/VTT expose verified sentence-break evidence while preserving WAV, raw alignment and earlier replay. [Runtime and closure evidence](evidence/phase-1.md#task-21)

<a id="icl-2"></a>
#### ICL-2: Sentence-break review reaches source-bound confirmation and refresh

Status: Closed
Project row: PIL-73
Source: [Design](design.md) and [implementation tasks](tasks.md)
Needed by: Phase 2 tasks 3.1–4.1
Required closure:
- Connect the backend candidate, bounded original audio, typed save route/client and Narration control to cached publication. Guard ambiguous, unavailable and stale evidence and preserve existing wording and numeric review modes.
Verification:
- Verified current and unavailable playback, the source-bound save, cached publication across restart, existing wording and numeric modes, and the real browser flow through subtitle export and progression. [Browser proof](evidence/phase-2.md#task-41) · [Closure audit](evidence/phase-2.md#integration-closure-audit)

<a id="icl-3"></a>
#### ICL-3: Caption sentence-break decisions participate in downstream freshness

Status: Closed
Project row: PIL-74
Source: [Design](design.md) and [implementation tasks](tasks.md)
Needed by: Phase 1 task 2.2 and Phase 2 task 4.2
Required closure:
- Carry the current caption identity from automatic inference and listening confirmation through production timeline and render-package freshness, and retain separate acoustic-cut verification and immutable approved history.
Verification:
- Automatic and confirmed caption identities reach timeline and package freshness, preserve approved history and require independent cut evidence. [Automatic proof](evidence/phase-1.md#task-22) · [Confirmed-break proof](evidence/phase-2.md#confirmed-break-downstream-proof)
