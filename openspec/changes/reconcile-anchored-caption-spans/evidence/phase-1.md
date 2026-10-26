# Phase 1 evidence

## Approved phase and interfaces

The user approved the two-phase plan and Phase 1 (sections 1–2, eight tasks)
with “yes” on 2026-10-26. Branch: `reconcile-anchored-caption-spans`.
Test directory: `tests/31_reconcile-anchored-caption-spans/`.
Build check: `npm run build` (approved with the phase checkpoint).

Approved sketch: pure reconciliation owns `measured-word` / `replacement-span`
effective units, approved text/token/character ranges, original measured IDs,
anchors and measured outer support. A schema-2/algorithm-3 reconciliation
envelope is separate from frozen schema-1 algorithms 1/2. Reads do not migrate;
explicit generate/refresh creates successors. Four-token/three-second limits,
unique original anchors and protected meaning remain mandatory. Source
formatting consumes indivisible spans; valid raw timing survives correspondence
failure. Source bindings are rechecked before publication. Existing injected
alignment/storage boundaries are reused. Phase 2 owns downstream acoustic,
pacing, package and operator completion; Phase 1 cannot claim those paths ready.

## Task 1.1

Classification: exploratory-design; not runtime-facing. No runtime edit and no
behavior RED. If classification is wrong, the legacy/source suites, phase build
and public-surface sweep must detect a changed contract. Verification is the
consumer inspection and canonical requirement/scenario comparison below.

### Consumer inventory

| Public or consumed surface | Current assumption / invariant | Owner |
|---|---|---|
| `src/narration/index.ts`, `src/index.ts` | Public raw measured timing and correction exports; schema 1 / algorithms 1 or 2; effective words currently reuse measured-word shape | 1.3, 2.2 |
| `src/narration/script-word-reconciliation.ts`, `script-word-reconciliation-v1.ts` | Pure producer/reader; provisional one-to-one substitutions can drift; read validates by deterministic recomputation/hash | 1.3, 2.1–2.2 |
| `src/shared/speech-lexical-equivalence.ts` | Numeric/compound reviewed groups and complete monotonic correspondence; preserve existing lexical families | 2.1–2.3, 3.1 |
| `src/narration/speech-timing.ts` | Stable serialization/hash excludes timestamps, raw/audio binding checks; envelope currently checked at resolver, not raw structural validator | 1.3, 2.4–2.5 |
| `src/narration/production-speech-timing-service.ts` | Producer saves only after correspondence succeeds; generate/reuse-current share producer, readiness dispatches persisted proof | 2.4–2.5 |
| `src/narration/speech-alignment-adapter.ts` | Runtime/model/response/confidence failures are distinct; coarse lexical similarity <0.85 rejects before resolver | 2.4 |
| `src/narration/caption-formatter.ts`, `caption-policy.ts` | Splitting/grouping iterates individual measured words; complete global millisecond allocator, 20 CPS, 300 ms default synchronization, 40 ms safe gap, soft grouping preferences | 2.3 |
| `src/narration/subtitle-export-bundle.ts` | One cue list generates JSON/SRT/VTT; final rounded intervals and readability validated; rich cues can carry extra provenance | 2.3 |
| `src/narration/narration-subtitle-service.ts` | Formats effectiveSegments; copies correction envelope into rich JSON, generates word-based warnings, owns caption failure/history/registration/invalidation | 2.3–2.5, 4.1 |
| `src/backend/start.ts` | Creates timing store/service, source reader and timeline runtime; history before atomic replacement, source identity rechecks | 2.4–2.5, 4.1 |
| `src/timeline/production-timeline-runtime.ts`, `timeline-input-reader.ts` | Passes effective phrase words/envelope and compares correction hashes against rich captions | 3.1 |
| `src/timeline/scene-speech-boundaries.ts`, `scene-silence-planner.ts`, `scene-pacing-planner.ts`, `timeline-coverage.ts` | Scene semantic matching and coverage use measured words/endpoints; later exact scene boundary must survive interior count mismatch | 3.1 |
| `src/timeline/speech-edge-contexts.ts`, `scene-speech-edge-provider.ts`, `acoustic-reference.ts`, `scene-acoustic-boundaries.ts` | Original word IDs/ranges feed reference construction/cache/independent acoustic authority; no synthetic span-internal evidence | 3.2 |
| `src/timeline/pacing-derived-timing.ts`, `pacing-captions.ts`, `paced-timeline-generation.ts`, `pacing-validation.ts`, `timeline-persistence.ts`, `timeline-state.ts`, `scene-pacing-plan.ts` | Derived original-word provenance, whole-source coverage and atomic successors; mapped captions currently rebuild word-shaped regions, forward envelope | 3.2–3.3 |
| `src/timeline/pacing-successor-publication.ts`, `pacing-artifacts.ts` | Canonical audio/caption/timeline identities activate together | 3.3–3.4 |
| `src/production-workflow/production-package-request-builder.ts`, `production-package-preparation-inspector.ts` | Current registered canonical captions/timeline/media hashes determine request preparation, not hand-edited subtitle paths | 3.4 |
| `src/render-package/pacing-package-inputs.ts`, `pacing-package-placement.ts`, `render-package-input-reader.ts`, `production-upstream-reader.ts`, `render-package-members.ts`, `render-package-service.ts` | Validate current mapped cue identities then freeze package member bytes; source correction must flow through paced successor | 3.4, 4.3–4.4 |
| `src/render/render-package-execution-preparer.ts`, `production-render-runtime.ts`, `storyboard-renderer-service.ts` | Execute frozen approved member bytes, preserve approved package history | 3.4, 4.4 |
| `src/quality/structured-caption-quality-analyzer.ts`, `src/shared/caption-readability.ts` | Same exported-clock cue text and 20 CPS contract | 2.3, 3.3, 4.4 |
| `src/narration/narration-stage.ts`, `src/entrypoint/narration-command.ts`, `src/backend/server.ts`, `src/shared/shell-contracts.ts`, `src/frontend/api-client.ts`, both Narration paths in `src/frontend/App.tsx` | Existing timing action/route/modes, warnings and reload blockers; ordinary success/next action and obsolete-response guards must remain coherent | 4.1–4.2 |

### Baseline and scope audit

Compared complete modified requirement bodies with canonical specs under
`openspec/specs/` and inspected archived
`2026-10-26-improve-caption-boundary-reconciliation/evidence/final-audit.md`
(`Whole-change public surface`, `Baseline and specification merge`,
`ICL-1 and PIL-43`, `ICL-2 and PIL-44`, `Ownership reconciliation`). Historical
proof is a compatibility baseline, not current v3 runtime acceptance.

Verification command:
`python3 openspec/changes/reconcile-anchored-caption-spans/evidence/audit-spec-scenarios.py`
→ exit 0; original scenario titles retained: shell 10, narration 41, timeline 15;
none missing. This compares identities, not identical scenario semantics:
the bounded-family exceptions are intentional changes described below.

Canonical blanket rejection of missing/extra words and adjacent substitutions
is intentionally narrowed only for validated v3 spans. Existing isolated,
numeric/compound, measurement-safety, grouping, exported-clock readability,
global-clock, independent acoustic/PCM and immutable approval/history behavior
remains binding. No new inference engine or manual correction UI is introduced.

No formal blocked-by change exists. PIL-49 stays Open for sibling
`improve-acoustic-boundary-recovery` tasks 2.1/3.1/4.4/6.2; this change owns
compatibility with shipped acoustic consumers, not that sibling's new review,
calibration, preview or package operations. Unrelated deferrals PIL-6/36/37 stay
unchanged. No new external configuration dependency is introduced by this task.

Ledger delta: none (inspection only). ICL-1/PIL-50 own source integration;
ICL-2/PIL-51 own downstream production; ICL-3/PIL-52 own operator reachability;
ICL-4/PIL-53 own version/history/source safety. All remain Open.

## Task 1.2

Classification: exploratory-design; not runtime-facing. This captures immutable
diagnostic/acceptance inputs and characterizes shipped behavior; it does not
implement v3. RED skipped: a failing new-behavior test would belong to tasks
2.1/2.2. If classification is wrong, the portable legacy characterization,
raw structural validator and later public v3 matrix expose the discrepancy.

Recovered the original diagnostic worker output from
`/tmp/jesus-alignment-inspect-2kfgj3k3/script-timeline/alignment.json` and froze
its complete content with approved active timeline text in
`tests/31_reconcile-anchored-caption-spans/fixtures/story-of-jesus-timeline.json`.
No inference ran, no source project bytes changed. Measured WAV duration:
192.29866666666666 seconds; SHA-256:
`8428edb3b26a6b9be9336172981c2b272689efa8cef3069f06db129996f53999`.
Model revision was not present in diagnostic data and is explicitly unrecorded.
Capture/reacquisition and limitations are documented in the fixture README.

Acceptance-to-proof map:
- Original “to” at 78.58–78.76 s, confidence 0.2986477315425873 versus approved
  “but a”, including the comma: captured complete alignment/approved text.
- Later unchanged “cannot” at 92.94 s: public shipped producer reproduces
  false observed “cannot” / approved “who” diagnostic; input stays byte-equal.
- Raw measurements survive serialization and satisfy structural validation.
- Nineteen portable cases cover one-to-many, many-to-one, adjacent errors,
  punctuation, repeated anchors, both sentence edges, cross-sentence and
  insufficient anchors, positive/absent-support omissions, recognition removal,
  four/five/six-token bounds, exactly 3 / 3.001 seconds and protected numeric/
  negation differences. Each input satisfies structural timing validation.
  Desired outcomes are acceptance data, not claims of passing v3 behavior.

Command:
`./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/portable-regression.test.ts --maxWorkers=2`
→ exit 0; one file / three tests passed. Fixture capture reproduced to `/tmp`
with `fixtures/capture.py` and compared byte-for-byte to the committed capture.

Public surfaces changed: none. Ledger delta: none; fixture acquisition consumes
existing read-only project/diagnostic files, while deterministic tests depend on
neither. Runtime/model setup remains owned by 2.4/4.5; full six-WAV acceptance
by 4.3/4.4. ICL-1/PIL-50 remain Open until source integration is verified.

## Task 1.3

Classification: contract; completion level: boundary implementation. Runtime
behavior remains v2, with v3 production/semantic validation owned by tasks
2.1/2.2 and source/runtime publication by 2.3–2.5. Approved contract details:
[algorithm-3 wire contract](v3-contract.md). No v3 production envelope is emitted.

RED skipped: added types and an exact legacy-policy extraction have no new
behavior. If classification is wrong, frozen golden proof, legacy public
producer/reader/service/route/client/UI tests and TypeScript build expose it.
The optional result `effectiveSegments` is inert scaffolding: no current
producer sets it and no caller branches on it. It is the approved explicit
effective-unit seam for tasks 2.1/2.2, not measured-word substitution.

Public surfaces:
- `src/narration/index.ts`: discriminated legacy schema-1 and anchored schema-2
  proof types; explicit unit, range, anchor, policy and removal/span contracts.
- `src/index.ts`: re-exports all new public contract types.
- `src/narration/script-word-reconciliation.ts`: same producer/read signatures,
  optional inert effective-segment result, explicit dispatch to frozen v2.
- `src/narration/script-word-reconciliation-v2.ts`: preserved policy for reads;
  not a new root export or operator action.

Acceptance-to-proof map:
- Captured pre-edit v2 document replays through frozen v2 and public reader
  with identical raw/proof bytes and correct individually supported output.
- Independently constructed v1 proof dispatches without added fields/migration.
- Thirteen legacy tamper cases cover versions, raw/approved hashes, anchor/
  decision order, replacement text/support, word order/coverage, section
  coverage/duplication and audio binding; all block before effective exposure.
- V3 typed wire example serializes deterministically, preserves raw measurements
  and ordered arrays, and ignores transient timestamp changes in content hash.
  Seven mutations bind policy, support, approved ranges, anchor order, original
  word support, unit coverage and audio to identity. This proves hashing, not
  v3 semantic acceptance; tasks 2.1/2.2 must reject tampered recomputed proof.
- Until that validator exists, public reader rejects schema-2/algorithm-3 with
  existing unsupported-version refresh guidance. No unvalidated v3 units leak.
- V2 policy body compared byte-for-byte with `git show HEAD:src/narration/script-word-reconciliation.ts`
  from `const protectedWords` through producer end, after function rename only.
  V1 and shared lexical-equivalence source have no diff.

Verification:
- Baseline `npm run build` → exit 0.
- Fixture capture initially hit sandbox `tsx` IPC `listen EPERM`; the same
  capture ran successfully after tool escalation. No product test failed.
- First extraction build exposed an omitted wrapper `blocked` helper
  (`TS2304`); restoring that unchanged helper fixed the extraction.
- `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans tests/30_improve-caption-boundary-reconciliation --maxWorkers=2`
  → exit 0; 11 files / 85 tests passed, including default startup/service/route,
  typed client/command, mounted UI/history/restart legacy tests. New directory:
  27 tests (3 capture + 24 contract).
- Final `npm run build` → exit 0.

Ledger delta: ICL-1/PIL-50 and ICL-4/PIL-53 → In progress, for verified contract/
legacy boundary work only. ICL-2/PIL-51 and ICL-3/PIL-52 remain Open. No record is
Closed or Deferred, and no end-to-end v3 capability is claimed. No new external
dependency/configuration was added; existing tests use disposable fixtures.

## Section 1 boundary assessment

Section 1 complete: tasks 1.1–1.3, overall 3/17, Phase 1 3/8. No task in
section 2 has been classified, tested for new behavior or implemented.

Recommendation: write a mid-phase handoff and resume in a fresh session.
The user selected this path: “ok, create the handoffs”. The active resume
instructions are in `../handoff.md`; this evidence records the assessment.

- Current session load: complete planning/spec/ledger orientation, archived
  compatibility audit, whole consumer inventory, actual diagnostic acquisition,
  wire-contract decisions and legacy checks are now in context. No platform
  context meter is available; no numeric utilization is inferred.
- Next-section workload: five substantial tasks combine bounded correspondence,
  proof construction, effective-unit resolution/punctuation, complete caption
  allocation, adapter/cache orchestration, persistent diagnostics and race-safe
  publication. They cross pure algorithm and real storage/runtime boundaries
  and require source/legacy gates. Completing that cohesive section reliably
  warrants fresh context; no new product/design blocker was found.
- Handoff recoverability: approved interfaces, exact wire fields, original
  recognition and portable cases, compatibility proof, test commands/results,
  public surfaces and unfinished owners are durable. The next task is exactly
  2.1. Reorientation has a cost, but no required knowledge depends on ephemeral
  diagnostic files after capture; handoff loss is lower risk than carrying
  the whole orientation into the heavy implementation section.

Build check remains `npm run build`. Focused verification is task 1.3's
11-file/85-test suite and build, both passing. Later documentation/ledger edits
were checked with `git diff --check` (exit 0), all four reciprocal project/local
status links were checked, and current relevant evidence file/anchor links
resolve. Generated watcher-only additions to `.dev-server/backend.log` were
restored to its clean initial bytes; the user's existing server was untouched.

Project index counts: 41 Closed, 3 Deferred, 7 Open, 2 In progress.
Change-local counts: 2 Open, 2 In progress. ICL-1/PIL-50 and ICL-4/PIL-53 are
In progress with remaining tasks named above; ICL-2/PIL-51 and ICL-3/PIL-52
remain Open for Phase 2. Sibling PIL-45–49 and unrelated deferrals remain owned
and unchanged. No phase closure or end-to-end v3 acceptance is claimed.

## Section handoff verification

The user requested the handoff after the verified Section 1 boundary. Only
handoff/evidence documentation changed after task 1.3's passing focused suite
and build; no implementation or test changes required repeating them.

Checks performed for publication:
- `python3 openspec/changes/reconcile-anchored-caption-spans/evidence/audit-spec-scenarios.py`
  → exit 0; shell/narration/timeline retain 10/41/15 existing scenario titles.
- `git diff --check` → exit 0.
- Checked matching branch, exactly tasks 1.1–1.3 complete (3/17 overall, 3/8
  Phase 1), next task 2.1, frozen producer/reader dispatch, and all handoff
  file/anchor links. All four reciprocal local/project records and index
  statuses agree. Counts remain project 41 Closed / 3 Deferred / 7 Open /
  2 In progress; local 2 Open / 2 In progress.
- No earlier handoff exists to supersede. Prepared a temporary sibling,
  validated its contents and links, and published one active mid-phase handoff.

This is an incomplete-phase handoff, not a phase/full-change gate. Resume must
reuse the approved interfaces and `npm run build`, cross-check this proof and
rerun the recorded focused suite before task 2.1. No Section 2 task was begun.
