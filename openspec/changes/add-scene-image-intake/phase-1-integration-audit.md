# Phase 1 integration audit — 2026-10-17

Phase 1 (Sections 1–2, eight tasks) is complete at boundary-implementation level.
Image HTTP/UI reachability, frozen package consumption and visible render proof
remain owned by Phases 2–4. No image runtime closure is claimed.

## Executed gates

- `npm test -- --maxWorkers=2` outside sandbox: 298 files passed, 1,332 tests
  passed, 4 opt-in tests skipped. Log: `/tmp/scene-image-phase1-gate.log`.
- `npm run build`: passed after the full suite.
- `npm test -- tests/27_scene-image-intake`: 8 files / 134 passed.
- Strict OpenSpec validation and diff checks passed; rechecked after handoff edits.
- Real subprocess exits at promotion, registry write, ledger write and registration
  recover the prior consistent state after explicit stopped-owner lock cleanup.
  Cross-process busy behavior, actual registration failures and divergent-state
  preservation are tested. Fixtures use disposable projects and supplied source
  evidence; they do not claim default-startup HTTP, provider, browser or final-render
  proof. Generated project roots are cleaned, including two failed fixture roots.

## Dependency surface and configuration audit

There is no declared formal blocking change. Consumed foundations remain the
shipped editorial/approval, asset-registry, workspace, materialization and
prepared producer/package interfaces described in `integration-audits.md`.
PIL-12/27/28/29 remain indexed Closed in the archive; the current producer and
persisted package regression suites exercise their consumed interfaces. Their
closures are not relabeled as image-upload proof. No newly unowned dependency
capability was found.

| Surface | Implemented and verified | Exact remaining owner |
|---|---|---|
| Schema-3 image intent, guarded structured edit, coherent brief/description | Section 1 tests; stable IDs, no-op semantics and shared bundle-version approval freshness | 3/4: API/client/UI; 6.4: guided existing-project lifecycle |
| Image presentation and registry identity | Per-use contain/cover hashing, legacy absent-field hashes, source/approved-asset policy, shared bytes and fit-only mutation | 5: frozen package/producer consumption; 6: visible rendering |
| Current/historical authority | Nonmutating reads, explicit absent state, exact definitions and historical project/version/hash/approval evidence, activation rereads | 3.1: construct readers/reconciliation in default startup |
| Coordinated activation | Original media, registry, versioned ledger and actual workspace registrations; rollback/recovery evidence and shared filesystem lease | 3.1: startup recovery and default image dependency construction; 3.2–3.4: routes/default-startup uploads |
| File safety | Strict image source/destination checks, no-overwrite promotion, missing/tampered-byte rejection, no cleanup through replaced directory links | 3.1: contained orphan/stale partial cleanup and actionable storage discovery; 6.3: production-route repetition |
| Native decoder | Pinned direct sharp 0.34.5; real full decoding/orientation/static formats and animation/corruption rejection; lazy typed missing capability | 3.1/3.4: startup/configuration diagnostics; 7.1: complete install/rebuild/setup guidance |
| Limits | Validated decoder/store options: 20 MiB encoded, 40 MP, 16384 px/dimension, exactly one frame; typed invalid configuration | 3.1: startup options; 3.2: parser, streaming/metadata limits and abort handling; 7.1: operator documentation |
| Shared lease and journal | `.render-package-visuals.lock` + `owner.json`, legacy lock compatibility, no automatic stealing, schema-1 journal and validated recovery | 3.1: recovery reachability before mutations, storage failures and private partial cleanup; 7.1: full operator recovery instructions |
| Source/video scope | Generic contracts remain available; strict image store rejects video; no source-byte upload or clip-audio feature added | 4.5/7.1: truthful metadata-only labeling/image-only controls; 6.3: route rejection; PIL-36/37 retain named future triggers |

No new provider credential, environment variable, service, port, bucket, database,
model selection or daemon was introduced. Multipart parsing is not implemented
and has no dependency yet; task 3.2 must declare its direct dependency. Decoder
messages include `npm ci`/`npm rebuild sharp` recovery. Lock/journal changes are
documented in `docs/render-package.md`; complete image setup remains PIL-35/7.1.

## Public-surface sweep

Swept root exports, artifact/edit contracts, visual contracts/persistence,
candidate intake, reconciliation, production visual composition, workspace
mutation/registration, actual producer command, dependency metadata and current
backend construction. Startup currently consumes assets/materialization but does
not construct or expose the new image intake/reconciliation routes. This is the
explicit task 3.1–3.4 owner, not a completed capability.

Later phases must preserve these conventions:

- Image callers echo `SceneImageExpected`; they never supply file hashes or paths
  as media authority. Missing/stale saved-state guards return an explicit
  refresh/review/retry conflict, including before unchanged success.
- Only the strict image store establishes operator static-image validation.
  Generic media-store injection remains a trusted lower-level boundary.
- Repository project paths, raw activation document identities and staging paths
  are server-private. Routes must return shaped DTOs and resolve previews by
  project/asset ID, never serialize the repository snapshot as a public DTO.
- Activation's `verifyCurrent` callback must run under the shared lease. Changed
  registrations reread under it; verified no-op registrations remain read-only.
- A blocked activation with `preservePreparedMedia` leaves ownership with recovery;
  callers must not unconditionally delete promoted/shared media afterward.
- Reconciliation must hold the lease across review revalidation and persistence.
  The low-level expected hash alone is not an atomic cross-process compare/swap.
- Restore original directory containment before cleaning orphan partials after a
  directory replacement. Startup must not follow links or remove frozen media.
  Atomic journal-write partials and pre-journal candidate partials also need
  contained startup cleanup in 3.1; no operator cleanup command is advertised yet.
- Reads cannot silently reconcile stale coverage, insert legacy default framing,
  approve editorial changes or launch package authoring/rendering.

Design refinement: strict image intake rejects symlinked components even when
their targets remain inside an allowed root; the existing generic store remains
compatible. This implements task 2.4's source/destination symlink rejection. No
editorial approval, timeline, package authority or product-scope divergence.

## Ledger disposition

All 37 project index rows agree with their active/archive record title, status
and location; all six local PIL links resolve. Project counts: 29 Closed,
1 Deferred, 4 In progress, 3 Open. Local: 3 In progress, 3 Open.

- PIL-32/ICL-1: In progress; consume/carry to 3.1–3.4 and production lifecycle 6.
- PIL-33/ICL-2: In progress; consume/carry to API/UI 3–4 and guided lifecycle 6.4.
- PIL-34/ICL-3: Open; confirm not yet, owner package/render Phases 3–4.
- PIL-35/ICL-4: In progress; carry startup/config/parser and complete setup owners
  above. Runtime dependencies are not considered closed solely by decoder tests.
- PIL-36/ICL-5 and PIL-37/ICL-6: Open; image-only/source-label graceful behavior
  must be verified before Deferred transitions to their named future triggers.
- PIL-31 is unrelated and unchanged. PIL-6 remains Deferred to the named future
  agent-handoff owner; current manual handoff behavior is unchanged.

No Closed or Deferred transition was made. The closure checklist is intentionally
not satisfied for the image capability as a whole; every remaining obligation
has an exact later task/phase owner.
