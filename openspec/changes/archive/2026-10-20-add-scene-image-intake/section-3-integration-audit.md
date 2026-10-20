# Section 3 runtime/API evidence — 2026-10-17

Section 3 is complete: tasks 3.1–3.4, 12/28 overall, Phase 2 4/9.
Section 4 is untouched; this is not a phase handoff or whole-change completion.

## Verification

- Full `npm test -- --maxWorkers=2` outside sandbox: 302 files passed,
  1,371 tests passed, four opt-in tests skipped. Log:
  `/tmp/scene-image-section3-tests-unsandboxed.log`.
- Default-startup HTTP matrix: nine passed. Runtime/image route suites add
  original-byte, actual disconnect, journal restart, orientation, containment,
  conflict and metadata/format/limit proof. Existing producer/finalizer,
  workspace, artifact/approval, shell and package tests pass in the full suite.
- `npm run build`, `openspec validate add-scene-image-intake --strict` and
  `git diff --check` pass.
- Initial full sandbox run failed 22 localhost/subprocess-output cases with
  EPERM and empty child JSON. Approved identical outside-sandbox rerun passed.
- Public RED caught absent runtime services/routes, malformed recovery-directory
  removal, startup directory creation during read-only inspection, and concurrent
  first-upload parent creation returning storage failure. Corrected production
  code; assertions were retained. Concurrent directory creation accepts EEXIST
  only after checking that the component remains a real directory, not a link.
- Tests use disposable roots and close their servers. No operator project,
  package, approval or render output was used for this evidence.

## Public surfaces for Section 4

- `src/backend/start.ts`: `sceneImageOptions` threads validated decoder limits
  and optional native loader. Defaults are 20 MiB encoded, 40 MP decoded,
  16,384 pixels/dimension, one frame. No new environment variable or credential.
- `src/visual-materialization/production-visual-runtime.ts`: constructs
  `sceneImages`. Its `ProductionSceneImageService` type is root-exported.
- `production-scene-images.ts`: `recover`, `readState`, `resolveImageCandidate`,
  `changePresentation`, `review`, `reconcile`, limits/configuration diagnostics.
  `readAuthority` is server-internal: never serialize project paths or activation
  document snapshots. Reconciliation holds the shared project lease.
- `src/backend/server.ts`: optional sceneImages injection; default construction
  supplies real services. onReady recovers discovered projects before requests.
  Blocked recovery retains evidence; image mutations retry recovery and report
  actionable failure while sibling resources remain accessible.
- Recovery never steals locks. Preserve journals and confirm stopped owners
  before explicit lock cleanup. Cleanup removes only recognized private partials
  older than 24 hours; preserves recent/unknown files, frozen and historical media.
  Incomplete atomic journal-write partials are cleaned under the recovery lease;
  unknown/malformed recovery directories remain blocked.
- `src/shared/scene-image-contracts.ts`: attachment metadata, presentation and
  reconciliation request shapes/validators; `SceneVisualStateResponseDto` and
  `SceneVisualStateDto`. State returns authority, per-scene readiness/issues,
  guarded expected identities and optional assignment/framing/preview/rights
  metadata. Readiness does not treat rights warnings as legal approval.

Routes under `/api/projects/:projectId/visuals`:

| Operation | Route | Contract |
|---|---|---|
| State | GET base path | Shaped state, including blocked approval and stale reconciliation state |
| Attach/replace | POST `/images` | multipart field `metadata` containing JSON plus one file field `image` |
| Presentation | POST `/presentation` | sceneId, requirementId, expected, presentation |
| Review | GET `/reconciliation` | exact review expected identities and eligible scene/requirement pairs |
| Reconcile | POST `/reconciliation` | expected, mode carry-forward/reset, reviewed pairs |
| Preview | GET `/images/:assetId` | inspected MIME, nosniff, private/no-store, original verified bytes |

Multipart metadata: sceneId, requirementId, expected, presentation, asset,
optional replaceAssetId. One file, one metadata field, two parts, 16 KiB field,
64-byte field name and 32 header pairs; file-byte limit follows validated options.
Reject unknown fields, caller paths/hashes, clip types and invalid rights/approval.
No buffered whole-file multipart API is used. File order is independent of metadata
order; filenames and declared MIME are untrusted. Staging is opaque, contained and
removed on success/rejection/error/disconnect; unsafe replacement directories are
left for contained recovery instead of followed during cleanup.

Successful mutations return status, optional asset identity, ledger version/hash
and refreshRequired. They do not return the whole ledger or private paths. Errors
return typed issues: invalid 400, rejected 415, limits 413, conflict 409,
unavailable 503 (explicitly omitted services 501), missing preview 404.
Saved-state conflicts require refresh, review and retry; no automatic overwrite.
Presentation-only updates preserve registry identity. Preview reads never take
raw paths or another project's registry as fallback; identity and bounded full
decode precede byte serving. Oriented JPEG dimensions are display dimensions;
the original EXIF bytes are preserved for the browser/composition.

## Dependency and integration disposition

Pinned direct decoder sharp 0.34.5 remains; pinned direct parser
@fastify/multipart 10.1.4 is new. Installed README/types/source confirm Fastify 5
compatibility, streaming parts, deep-merged limits and truncated-file handling.
Native decoder unavailable reports npm ci / npm rebuild sharp. Parser installation
used approved registry access. Complete setup/operator recovery documentation is
still task 7.1/PIL-35; current runtime tests verify actionable configuration,
decoder, storage, lock and journal failures. No provider, daemon, port, database,
bucket, flag or model selection was added.

There is no declared blocking change. Archived PIL-12/27/28/29 foundations remain
Closed and are exercised by the full regression suite. Their original closures
do not establish image UI/package/render proof. No consumed capability was newly
orphaned. All 37 project index records agree with active/archive status/title/
location and all six local links resolve. Counts: project 29 Closed, 1 Deferred,
4 In progress, 3 Open; local 3 In progress, 3 Open.

- PIL-32/ICL-1 and PIL-33/ICL-2: In progress. Runtime/API verified here;
  Section 4 owns client/UI, task 6 owns full lifecycle/reapproval proof.
- PIL-35/ICL-4: In progress. Native/parser/runtime/config proof here; task 4.2
  owns Open Design access/provenance, 7.1 full setup documentation and 7.2 gates.
- PIL-34/ICL-3: Open; Section 5 package/producer consumption and Section 6
  visible browser/final-video proof remain mandatory.
- PIL-36/37, ICL-5/6: Open; task 4.5 and later lifecycle/docs must verify image-only
  selection/video rejection and truthful source metadata labeling before Deferred
  transitions to their named future triggers.
- Unrelated PIL-31 and existing Deferred PIL-6 are unchanged.

## Section boundary

Next task is 4.1; reuse `tests/27_scene-image-intake/`. Phase 2 interface approval
remains valid. Section 4 has five substantial client/UI/design/browser tasks,
including required accepted Open Design handoff retrieval, review and retained
browser/critique evidence before React translation. Do not silently bypass that
prerequisite. This session already spans runtime/authority/storage/HTTP contracts,
two product regressions and sandbox verification diagnosis. A fresh-session
handoff is recommended; exact contracts, proof and ledger owners are durable.
The user chose the fresh-session handoff. Read MID-PHASE-HANDOFF:2 inline after task 3.4 in tasks.md before resuming Section 4; no Section 4 work was started.
