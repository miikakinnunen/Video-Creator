<!-- PHASE-HANDOFF:1 -->
# Phase 1 Handoff — Sections 1–2 complete

**Change/schema/branch:** `reconcile-anchored-caption-spans` / `spec-driven` /
`reconcile-anchored-caption-spans`.
**Progress:** Overall **8/17**; Phase 1 **8/8**; Phase 2 **0/9**.
**Gate:** 375 files / **1,984 tests passed**, six existing opt-in tests skipped;
post-suite TypeScript build and strict OpenSpec validation passed.
[Exact commands, scenario map and closure audit](evidence/phase-1.md#phase-gate).
**Build check:** `npm run build`; established at the
[approved phase/interface checkpoint](evidence/phase-1.md#approved-phase-and-interfaces).
**Test directory:** `tests/31_reconcile-anchored-caption-spans/`.
**Worktree:** Implementation/tests remain uncommitted, including new untracked
modules. Preserve them. Pre-existing deleted `.dev-server/backend.pid` and
`frontend.pid` were not changed by this work. No user project/media was modified.

## Decisions carried forward

- Explicit generation/refresh emits schema-2/algorithm-3 proof and explicit
  effective units; reads dispatch frozen schema-1 algorithms 1/2 without writing.
  Raw timing stays schema 1. Unknown/mixed/stale/tampered proof blocks.
- `script-word-reconciliation-v3.ts`: approved UTF-16/token ranges, measured-word
  versus indivisible replacement-span, auditable removal and positive anchor-gap
  support. Never invent internal word IDs/times/confidence or cut authority.
- `anchored-caption-correspondence.ts`: complete monotonic original correspondence,
  unique original context, protected numeric/negation checks, at most four conflict
  tokens/three seconds, four original anchors within eight positions per side and
  2,000,000-cell work bound. Corrected tokens cannot corroborate a new span.
- Pure/envelope `effectiveSegments` means explicit units. Production service
  `effectiveCaptionSegments` means explicit units; its older `effectiveSegments`
  remains measured-word-shaped compatibility and cannot represent bundled wording.
- Preserve numeric/compound and individually measured spelling presentation.
  Separately measured nonlexical display tokens retain exact character ranges,
  zero lexical width and original measurement; they never supply lexical anchors.
- Shared source formatter groups whole units, preserving existing hard/soft rules,
  final millisecond validation and optional cue unit/source/span IDs. Line wrapping
  inside a span does not authorize a timed split. JSON/SRT/VTT share one cue stream.
- Default startup persists separate raw alignment, source-bound failure/history,
  timing history and atomic source publication. Source readiness rechecks audio,
  timing and rich-proof identity. Missing/unreadable source audio returns typed
  recovery while independent pacing-media-invalid remains visible.
- `caption-publication.json` pending/failed blocks readiness across restart;
  successful current refresh completes it. Stale source bindings invalidate old
  barriers. Writes use `.partial` then rename; do not manually clear barriers.
- Source `captionFormattingIssues` also carries correspondence/storage categories.
  Raw/model/confidence/formatting/cut failures remain distinct. No cached refresh
  invokes a model. Prior source/history/approved package bytes remain historical.
- Child mutation feedback precedes the parent dashboard/stage refresh. Mounted
  primary-link assertions await the public parent projection; the final repair
  changed test synchronization only, with exact recovery link/href retained.

## Patterns and approved contracts

Inject existing alignment/hash/store dependencies. Keep source clocks immutable,
recompute proof before consuming units, recheck bindings before/after activation,
and preserve diagnostics/history without presenting old success as current.
Complete discriminants, literal paths/registrations and consumer conventions are
mandatory context in the [public sweep](evidence/phase-1-public-surfaces.md) and
[v3 wire contract](evidence/v3-contract.md).

**Design divergence:** no product-policy divergence. Compatibility field naming,
additive source documents/barriers, bounded work guard and exact nonlexical units
are documented implementation choices in the public sweep. Source success is
neither spoken-audio proof nor new span compatibility for downstream consumers.

## Next phase

**Phase 2 covers:** Sections 3–4 — pacing/acoustic/frozen-output consumers and
operator/end-to-end acceptance; nine tasks. Next task **3.1**: timeline readers,
semantic scene correspondence and source coverage consume replacement spans,
including an interior mismatch followed by a valid later scene boundary.
Begin only after the normal Phase 2 interface checkpoint; no Phase 2 interface
approval or implementation is claimed here.

**Focused checks for next phase:**
`./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans tests/30_improve-caption-boundary-reconciliation tests/13_production-narration-timeline --maxWorkers=2`
protects current source/v3/legacy contracts. Existing subprocess/media tests need
outside-sandbox execution as recorded in phase evidence. Full phase gates use
`npm test -- --maxWorkers=2`, followed by `npm run build`.

## Required context

- [Tasks/phase plan](tasks.md), [proposal](proposal.md), [design](design.md).
- Complete capability specs: [narration](specs/narration-subtitle-pipeline/spec.md),
  [timeline](specs/production-timeline/spec.md),
  [shell](specs/local-frontend-backend-shell/spec.md).
- [V3 contract](evidence/v3-contract.md) and complete
  [public sweep](evidence/phase-1-public-surfaces.md), including Recovery audit
  additions and Exact source pointers for Phase 2: all unit/proof discriminants,
  service field naming, nonlexical units and no internal acoustic authority.
- [Change ledger](integration-ledger.md), [planning audit](planning-audit.md),
  project [active index](../../../planning/integration-ledger.md) and source
  [PIL-50 archive record](../../../planning/integration-ledger-closed.md#pil-50).
- Current public source surfaces enumerated in the sweep, especially timing
  service/reader, v3 resolver, formatter and backend default storage injection.

## Supporting evidence

- [Task 1.3](evidence/phase-1.md#task-13): frozen reads and version/hash contract.
- [Task 2.1](evidence/phase-1.md#task-21), [2.2](evidence/phase-1.md#task-22),
  [2.3](evidence/phase-1.md#task-23): anchored matching, units/proof, allocation.
- [Task 2.4](evidence/phase-1.md#task-24), [2.5](evidence/phase-1.md#task-25),
  [recovery](evidence/phase-1.md#task-25-recovery): raw cache, default source
  publication/diagnostics/history/races, compatibility and deleted-audio repairs.
- [Primary-link synchronization](evidence/phase-1.md#task-25-primary-link-synchronization)
  and [current phase gate](evidence/phase-1.md#phase-gate): successful final suite,
  build, audits and source closure. Earlier failed gates are historical.

## Integration closure

Project: **42 Closed / 3 Deferred / 7 Open / 1 In progress**.
Local: **1 Closed / 2 Open / 1 In progress**.

- ICL-1/PIL-50 **Closed**: source generation/refresh/publication/cache/legacy proof.
- ICL-2/PIL-51 **Open**: tasks 3.1–3.4 and 4.3–4.4 own semantic/acoustic/paced/
  package/render span compatibility; source success cannot close it.
- ICL-3/PIL-52 **Open**: tasks 4.1–4.2 and 4.5 own typed operator success,
  inspectable details and durable precise recovery in both Narration render paths.
- ICL-4/PIL-53 **In progress**: source version/binding/history safety verified;
  tasks 3.4 and 4.3–4.5 own remaining frozen-package/history/real-media/full proof.
- Sibling PIL-45–49 remain Open under `improve-acoustic-boundary-recovery`;
  PIL-49 explicitly owns its new review/package consumers' v3 compatibility.
- Unrelated Deferred PIL-6/36/37 retain manual handoff, image-only/video-rejection
  and metadata-only source screenshot behavior and their existing named triggers.
  No new deferral, model, env var, tool or credential was introduced.

**Resume:** Clear context, then
`$openspec-apply-change reconcile-anchored-caption-spans`.
<!-- END-PHASE-HANDOFF:1 -->
