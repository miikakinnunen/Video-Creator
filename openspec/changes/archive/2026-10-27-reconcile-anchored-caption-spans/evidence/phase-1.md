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

## Task 2.1

Classification: behavior; completion level: boundary implementation. Public
pure boundary: `matchAnchoredCaptionCorrespondence` in
`src/narration/anchored-caption-correspondence.ts`. Task 2.2 owns effective-unit
construction and version-3 semantic validation; tasks 2.3–2.5 own runtime source
formatting/publication. The default producer remains frozen v2 during staging.

Acceptance-to-proof map: `anchored-correspondence.test.ts` covers all 19 portable
cases, complete ordered coverage, immutable input, captured original “to” →
“but a” support without later cannot/who drift, original oversized-conflict
location, corrected-anchor exclusion, competing monotonic placements,
sentence-edge independent original evidence, reviewed numeric/compound families,
currency protection, earlier protected conflict before later ambiguity, and a
bounded section-work rejection. Matching uses original lexical streams only;
replacement candidates never become matching or anchor evidence. Resource bound:
at most 2,000,000 correspondence grid cells (including terminal row/column),
with actionable split-section recovery, independent of four-token repair policy.

Public RED:
- `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/anchored-correspondence.test.ts --maxWorkers=2`
  → exit 1; 12 failed / 10 passed against the inert boundary, proving missing
  repairs and original-location diagnostics. Two additional public cases then
  exposed currency-context loss and earlier protected-region diagnostic priority;
  both failed before their fixes.
- First implementation run: 21 passed / one failed; assertion incorrectly used
  raw word indices for lexical-token correspondence. Corrected assertion expands
  multi-token measured words; captured data and expected repair are unchanged.

GREEN:
- `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans tests/30_improve-caption-boundary-reconciliation --maxWorkers=2`
  → exit 0; 12 files / 114 tests passed (29 correspondence cases).
- `npm run build` → exit 0; `git diff --check` → exit 0.

Ledger delta: ICL-1/PIL-50 remain In progress, now with correspondence boundary
proof; source formatting/cache/publication remains tasks 2.2–2.5. No new external
dependency/configuration, no closure/deferral, no source-project writes. The
project and local links/statuses agree. ICL-4/PIL-53 remain In progress; downstream
ICL-2/PIL-51 and operator ICL-3/PIL-52 remain Open.

## Section 2 resume verification

Incomplete Phase 1 resume on matching branch; all required planning, complete
capability specs, v3 contract, fixture helpers/README, relevant current ledger
records and supporting task 1.1–1.3/handoff evidence were cross-checked. Retain
approved interfaces and `npm run build`. No AGENTS.md was found in the project
or parent directories. Shared schema:
`/home/miika/project-skills/.claude/shared/ledger-schema.md`.

Recorded focused resume command reran before edits and passed: 11 files / 85
tests. Public wrapper still delegates to frozen v2; v3 wire example remains
inert. No formal blocking change is declared. Archived PIL-43/44 and their
final-audit public-surface/closure sections were read as historical compatibility
constraints. Project index counts: 41 Closed / 3 Deferred / 7 Open / 2 In progress;
local counts: 2 Open / 2 In progress. Sibling PIL-45–49 and unrelated deferrals
remain owned and unchanged. No repeated interface approval is required.

## Task 2.2

Classification: behavior; completion level: boundary implementation. Public
`reconcileScriptSpeechTimingV3` produces schema-2/algorithm-3 units; existing
`resolveReconciledSpeechTiming` now dispatches v3 and recomputes the entire
proof before exposing it. Default generation stays on v2 until source formatter
and service wiring in tasks 2.3/2.4. Phase 2 still owns downstream consumption.

Acceptance-to-proof: `effective-spans.test.ts` (39 cases) maps the 19-case
portable family to exact script ranges/punctuation, ordered units, raw identity,
removal audit, positive anchor gaps, serialization/reload, and protected/bounded
rejection. Real capture asserts “but a” at 78.58–78.76 seconds, exact original
word ID, neighboring by,/Samaritan units and unchanged raw segments. Ten
recomputed-identity tamper cases reject policy, range, text, support, anchor,
coverage, ordering, raw/approved binding and missing replacement proof. Four
unsafe-input cases reject duplicate IDs, overlap, out-of-media support and zero
segment duration. Further tests prove multi-token original word indivisibility,
legacy numeric presentation, reviewed name/instrument correction provenance,
full measured sentence envelope and omission anchor-phrase support without a
synthetic measured word. Shared reviewed lexical code remains unchanged.

Public RED:
- `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/effective-spans.test.ts --maxWorkers=2`
  → exit 1; 21 failed / 13 passed against the inert producer.
- Four further unit/provenance cases failed before their fixes (34 passed);
  the reviewed complete instrument case also failed before its fix.
- The former task-1.3 unsupported-v3 assertion failed after implementation;
  updated it to assert semantic rejection of the same invalid wire example.
  No legacy v1/v2 behavior expectation was relaxed.

GREEN:
- `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans tests/30_improve-caption-boundary-reconciliation --maxWorkers=2`
  → exit 0; 13 files / 153 tests passed.
- `npm run build` → exit 0; `git diff --check` → exit 0.

Public surfaces: v3 producer module; additive reader dispatch in
`script-word-reconciliation.ts`; pure correspondence consumed by v3. V3 result
`segments` retains raw measured segments; consumers must explicitly use
`effectiveSegments` for units. This prevents replacement text from masquerading
as measured-word evidence. Exact/reviewed/legacy one-to-one decisions remain
in corrections; bundled repairs/removals are in replacements. Arrays and every
proof field participate in deterministic identity. Reads never write/migrate.

Ledger delta: ICL-1/PIL-50 and ICL-4/PIL-53 remain In progress with new boundary
proof, not runtime closure. Tasks 2.3–2.5 own source formatting/cache/durable
publication, and Phase 2 owns operator/downstream reachability. No new external
configuration/dependency, no user-project writes and no Closed/Deferred change.

## Task 2.3

Classification: behavior; completion level: boundary implementation. The shared
`formatCaptionCues` accepts legacy measured segments or validated explicit
effective-unit segments. Allocation boundaries remain whole units; whitespace
words inside a unit participate only in line layout, word preferences and text
count. Global millisecond scheduling, hard limits and soft scoring are unchanged.
Additive optional cue fields `unitIds`, `sourceWordIds`, `replacementSpanIds`
retain provenance in rich JSON; the same cue list produces SRT/VTT. Indivisible
span failures retain replacement ID, actual source start/end, text and constraint.
Service publication remains tasks 2.4/2.5; production pacing remains Phase 2.

Acceptance-to-proof: `span-formatting.test.ts` has five public cases covering
multiline span layout without a timed split, JSON/SRT/VTT identity/provenance,
approved “by, but a Samaritan” wording/coverage, exact layout and speed blockers,
and unchanged ordinary-word timing/grouping. Task 2.2's numeric/compound tests
retain reviewed presentation and original support. Existing allocation oracle,
global clocks, segment joins, rounding/readability, grouping and legacy service
suites protect unchanged hard/soft policy.

RED: `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/span-formatting.test.ts --maxWorkers=2`
→ exit 1; all five cases fail against the word-only formatter.

GREEN:
- `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans tests/30_improve-caption-boundary-reconciliation tests/26_align-caption-quality-contracts tests/28_improve-caption-phrase-grouping tests/13_production-narration-timeline/caption-formatter.test.ts --maxWorkers=2`
  → 31 files / 252 tests passed; four media-command subprocess tests failed with
  empty stdout under sandbox. A direct help invocation printed expected usage.
  Isolated sandbox selection reproduced the failure. The identical four-case
  selection outside sandbox passed (one file / four tests), proving environment
  sensitivity rather than a caption behavior failure. Combined: 32 files / 256
  passing cases. Initial narrower selection named two nonexistent directories;
  only its five new cases ran, so that run establishes no legacy coverage.
- `./node_modules/.bin/vitest run tests/26_align-caption-quality-contracts/caption-media-copy-command.test.ts --maxWorkers=2`
  outside sandbox → exit 0; one file / four tests passed.
- `npm run build` → exit 0; `git diff --check` → exit 0.

Ledger delta: ICL-1/PIL-50 remain In progress, with verified effective-unit
formatter/export boundary; tasks 2.4/2.5 own current runtime publication. No new
external dependency/configuration or closure/deferral. Default producer remains
v2 until task 2.4, protecting the intermediate word-only service path.

## Task 2.4

Classification: behavior; completion level: boundary implementation with default
source service wiring exercised by existing HTTP/command/restart tests. Task
2.5 owns durable original-location failures, final source rechecks and storage
race/recovery acceptance. Phase 2 owns span-specific operator/downstream runtime
completion. No whole-change readiness is claimed.

The public producer now uses algorithm 3; reads still dispatch frozen v1/v2.
Production timing generate/reuse-current share that producer and expose a new
`effectiveCaptionSegments` field separately from legacy word-shaped
`effectiveSegments`. The source service selects explicit units for formatting.
Individual legacy corrections remain measured words in the compatibility result;
raw `timing.segments` never changes. Existing validated v2 spelling/numeric
mapping is retained, without allowing a new span to use corrected anchors.

Store seam: optional `readRaw`/`writeRaw` preserve older injected stores; default
startup implements both at `artifacts/narration/speech-alignment-raw.json` using
atomic writes. Valid unresolved raw alignment survives independently of active
caption timing. Raw structural/media/project/section/order/reference/duration
checks precede caching/reuse; failed correspondence does not replace current
caption timing. The coarse 0.85 lexical screen is removed: correspondence owns
lexical failures, while model/runtime/malformed/low-confidence remain adapter
failures. Empty measured responses are invalid, not reusable recognition.

Acceptance-to-proof: `raw-cache.test.ts` (10 tests) covers durable injected raw
cache/restarted service, unresolved provider-free retry, one shared v3 resolver,
explicit units, immutable raw cache, five unsafe/stale binding cases, invalid
and empty recognition, and a bounded below-screen similarity case. Existing
production adapter tests retain runtime/model/confidence categories; the old
empty-evidence divergence assertion now correctly expects invalid response.
Default route tests verify missing cache → generate → cached refresh (409/200/
200), version 3, no additional inference, invalid mode and stale cache. Current
history tests invalidate both raw and effective caches deliberately; a valid raw
cache now provides recovery when only old effective timing is stale.

RED:
- `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/raw-cache.test.ts --maxWorkers=2`
  → exit 1; four failed / five passed. Additional empty-response case failed
  before its structural-cache fix.
- Broader legacy/source run exposed 25 failures: intended version/operation
  changes plus real punctuation/numeric/bundled-word regressions. Preserved
  measured punctuation and isolated-word semantics, retained numeric-before-
  substitution mapping, and blocked unsupported bundled spelling. Frozen-v2
  rejection matrix now imports frozen v2 explicitly; its assertions remain.

GREEN:
- `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans tests/30_improve-caption-boundary-reconciliation tests/13_production-narration-timeline --maxWorkers=2`
  → exit 0; 42 files / 245 tests passed.
- `npm run build` → exit 0. Diff check found one extra EOF blank line in the
  edited adapter; removed it before task completion.

Ledger delta: ICL-1/PIL-50 and ICL-4/PIL-53 remain In progress. Source failure/
race publication remains 2.5; downstream and operator obligations remain exact
Phase 2 owners. New internal cache file requires existing writable narration
storage, with failure/recovery proof assigned to 2.5 and setup docs to 4.5. No
new model/tool/environment variable/credential or source-project mutation.

## Task 2.5

Classification: behavior; completion level: boundary implementation plus verified
default source-route publication/restart. Phase 2 explicitly owns downstream
semantic/acoustic/paced/package consumption, operator correction inspection and
six-WAV/real-model/end-to-end acceptance. Source success cannot claim those paths.

Public scenario mapping:
- `source-failure-recovery.test.ts` (7): persisted original passage/anchors/ranges,
  raw/approved binding hashes and restarted provider-free diagnosis; audio/script
  races before cache/publication; current-store failure with actionable storage
  recovery and preserved raw journal; newer unresolved recognition cannot make
  older successful timing current; source race during activation is rejected on
  write and read; additional original anchors within eight positions distinguish
  a repeated nearest-four context.
- `source-runtime.test.ts` (3): normal default startup/HTTP cached span successor
  and consistent JSON/SRT/VTT; raw cache bytes unchanged and prior rich bytes
  retained in versions; protected original conflict survives restart as 409 plus
  durable exact recovery; explicit refresh clears failure and invokes no new
  TTS/recognition. Atomic rich-write failure preserves previous rich bytes and
  blocks readiness across restart until a successful cached refresh. Changed
  source audio hash invalidates current caption readiness.
- `publication-barrier.test.ts` (1): failed/pending barrier becomes stale after
  narration regeneration, even with identical media metadata.

Source timing now rechecks narration identity and current audio hashes before
caching and before/after activation. Valid raw timing remains separate from
caption readiness. Original diagnostics have exact approved UTF-16/token ranges,
observed passages, original IDs/context and available measured/gap interval.
Default startup persists source-bound `speech-caption-failure.json` and immutable
`correspondence-history/`; success writes null after preserving prior failure.
Readers recompute current raw correspondence rather than trusting stored failure
text as proof. New timing/source issue codes distinguish correspondence and
storage from alignment/model/confidence/formatting failures.

Source publication uses atomic rich-member replacement and a source-bound
pending/failed/complete barrier at `caption-publication.json`. Failure retains
caption history, withdraws readiness/current exports, and is carried in the
backward-compatible `captionFormattingIssues` property with its distinct code.
Source reads check current approval/audio/timing and rich correction identity;
reads never clear failures or migrate proof. Successful refresh clears failure.
`docs/narration-runtime.md` documents new storage paths, permissions, retry,
version bounds and the still-unverified downstream span path.

RED/evidence limitations:
- Sequencing deviation: structured conflict fields were implemented before the
  task-level RED. Correct code was retained; no artificial rollback manufactured
  RED. The missing persistence/race boundary then failed meaningfully:
  `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/source-failure-recovery.test.ts --maxWorkers=2`
  → exit 1; five failed / five total before persistence/recheck implementation.
- Default source runtime selection initially failed both new cases before source
  failure persistence and atomic publication. Further public RED exposed stale
  regeneration barriers, repeated-nearest-four context, and missing source audio
  invalidation; each was fixed and verified before completion.

GREEN:
- `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans tests/30_improve-caption-boundary-reconciliation tests/13_production-narration-timeline --maxWorkers=2`
  → exit 0; 45 files / 256 tests passed.
- `npm run build` → exit 0.
- `openspec validate reconcile-anchored-caption-spans --strict` → exit 0.
- `git diff --check` → exit 0.

Ledger delta pending phase audit: ICL-1/PIL-50 source implementation complete and
subject-specific proof now available for closure review; ICL-4/PIL-53 remain
In progress for package/history/real-media acceptance in Phase 2. ICL-2/PIL-51
and ICL-3/PIL-52 remain Open. No new model, tool, environment variable, credential
or user-project write. New cache/barrier/history files use existing narration
storage; injected write failure verifies actionable permissions recovery. All
runtime smokes used disposable roots and cleaned them; a pre-existing developer
watcher appended `.dev-server/backend.log`, which must be restored before handoff.

## Phase gate failed

**Current authoritative pause:** Phase 1 incomplete; task 2.5 reopened. Overall
7/17 complete, Phase 1 7/8; Phase 2 0/9. The older Section 1 handoff is historical
for progress and cannot authorize Phase 2 or substitute for this failed gate.
No completed-phase handoff was written. The apply phase-gate protocol explicitly
requires a pause on a product/implementation failure. No implementation/test fix
was performed after the full-suite failure; findings below guide the next action.

Exact required full suite:
`npm test -- --maxWorkers=2` outside sandbox
→ **exit 1**, 380 files: 11 failed / 364 passed / 5 skipped;
1,984 tests: **29 failed / 1,949 passed / 6 skipped**; duration 312.86 s.
Raw supplementary log: `/tmp/anchored-caption-phase1-full-tests.log`.
These are genuine product/test contract failures, not infrastructure failures.

Post-suite `npm run build` → exit 0.
`openspec validate reconcile-anchored-caption-spans --strict` → exit 0 before
full gate; repeat after final evidence/checklist changes.
Scenario inventory: shell/narration/timeline 10/41/15 original scenario titles
retained; no missing scenario title. `git diff` for frozen v1/v2 and shared lexical
modules is empty. Earlier focused 45-file / 256-test pass is valid only for that
selection and does not establish this phase gate.

### Failure map and next repair

1. **24 failures across existing caption allocation/publication/grouping/recovery
   tests:** tests/26_align-caption-quality-contracts (22 failures in seven files)
   and tests/28_improve-caption-phrase-grouping/production-grouping.test.ts
   (two). Expected generated but got blocked, plus one missing rich file after
   blocked generation and one frontend recovery-copy failure. The shared
   narrationCaptionFixture creates real timing orchestration with a deliberately
   nonpersisting timing store and missing script approval; historically identical
   text produced no correction envelope, avoiding the reconciliation-only binding
   check. V3 now emits an identity envelope even for unchanged measured text,
   causing `enforceBindings` to require approval; new readiness checks also expose
   the missing timing store. Preserve the intended injected-caller contract and
   production source safety together; do not weaken real correction/refresh
   binding checks or reduce line/readability/timing assertions. Distinguish
   legitimate fixture modernization from a public compatibility regression before
   changing expectations.
2. **One missing-audio runtime regression:**
   tests/29_add-natural-scene-pauses/reconciliation-runtime.test.ts:54 intentionally
   removes the source WAV and calls readStage. New source-readiness hashing throws
   ENOENT from backend/start.ts audioHasher through production timing readiness;
   it must return actionable blocked/stale recovery while preserving the existing
   pacing-media-invalid issue instead of escaping the public read boundary.
3. **Three stale rejection expectations:**
   tests/29_add-natural-scene-pauses/script-word-reconciliation.test.ts:100 expects
   blanket missing-word/extra-word/adjacent-substitution rejection. V3 resolves the
   qualifying bounded family as intended. Retain frozen-policy regression coverage
   and assert the new bounded exceptions through the public current producer;
   do not change protected/ambiguous/unsafe cases to success.
4. **One additive constant contract expectation:**
   tests/09_narration-subtitle-pipeline/narration-model-foundation.test.ts:33 expects
   the old NarrationValidationIssueCode list without caption-correspondence-unresolved
   and caption-storage-failed. These are deliberate new source categories; update
   exhaustive consumer/contract proof without hiding unsupported categories.

Next work remains task 2.5: fix source/injected compatibility and missing-audio
recovery, reconcile current versus frozen policy/constant tests, run the affected
public tests, then repeat the full suite/build/audits. Do not start task 3.1.
No design-policy change is approved by this failed gate.

### Incomplete integration audit

The public-surface/dependency/configuration inventory is captured in
[phase-1-public-surfaces.md](phase-1-public-surfaces.md); it describes intended
current contracts and carried risks, not a passing gate. The full-suite findings
qualify its compatibility claims. The source ICL-1/PIL-50 closure attempt is
**rejected by the failing verification checklist item**; no record transitioned.
ICL-1/PIL-50 remain In progress with task 2.5 as the exact repair owner.
ICL-4/PIL-53 remain In progress for remaining source safety/legacy proof plus
Phase 2 package/history/real-project acceptance. ICL-2/PIL-51 and ICL-3/PIL-52
remain Open for their exact Phase 2 task owners. Project counts remain 41 Closed,
3 Deferred, 7 Open, 2 In progress; local 2 Open, 2 In progress. Sibling PIL-45–49
and unrelated deferrals remain unchanged. No final or completed-phase closure
is claimed, and /opsx:verify or archive is not recommended yet.

Runtime tests used disposable projects. The pre-existing dev watcher appended
only generated backend log output; restore that tracked file to its initially
clean HEAD bytes without stopping the user's server. No source project or actual
six-WAV media was changed; real-media/end-to-end proof remains Phase 2.

### Final pause-state checks

After reopening task 2.5, strict OpenSpec validation passed; apply CLI reports
ready / 7 complete / 10 remaining. `git diff --check` passed. All four local /
project reciprocal statuses and links match, with unchanged index-derived counts.
The generated dev watcher log was restored and is no longer modified. Build
passed after the failed full suite. No further runtime edits, completed-phase
handoff, closure transition or Phase 2 implementation occurred after the failure.

## User-selected task 2.5 recovery handoff

The user explicitly requested: “Ok, create the handoffs, i start tomorrow with
fresh session.” This authorizes an incomplete recovery handoff despite the failed
gate; it does not authorize a phase-complete claim or waive repair verification.
The user reported 296K current context and 30% remaining five-hour usage. These
are user-reported values, not independently measured telemetry. A fresh session
was recommended because scope, contracts, failure diagnosis and commands are
recoverable from files while the long conversation includes superseded context.

No runtime/test changes occurred after the failed gate. Source implementation,
new tests and existing edited tests remain uncommitted, including untracked new
modules/fixtures. Preserve the current worktree. Tasks 1.1–1.3 and 2.1–2.4 stay
checked; task 2.5 remains pending, Phase 2 untouched. The next session repairs
2.5's known failures under the original apply authorization. Known failed full
checks are expected repair inputs, not evidence of a new discrepancy requiring
another permission question. Reuse the existing approved interfaces and exact
build command; pause for a material new design question or unexpected blocker.

The old handoff is archived below. The new single active handoff is an
interrupted-task/recovery handoff, not a verified section or phase completion.
It links all relied-on contracts, full specs, failure map and source evidence.
Documentation-only publication needs link/count/status checks, strict OpenSpec
validation and diff checking; it does not rerun or relabel the failed full suite.

## Superseded handoff section 1 checkpoint

Historical Phase 1 Section 1 checkpoint, superseded by the user-directed task-2.5 recovery handoff. Full prior content follows; only link bases and active-marker labels are adjusted for archival. Its old v3-inert claims describe that earlier checkpoint, not current code.

<!-- HISTORICAL-MID-PHASE-HANDOFF:1 -->
# Phase 1 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume Phase 1; this is not phase completion.

**Change/schema/branch:** `reconcile-anchored-caption-spans` / `spec-driven` / `reconcile-anchored-caption-spans`
**Trigger:** Section 1 completed; recommended fresh session for heavy Section 2;
user chose “ok, create the handoffs”.
**Boundary assessment:** Substantial planning, consumer, contract and compatibility
context loaded; five tightly coupled algorithm/formatter/cache/publication tasks
remain in this phase. Decisions, fixtures and evidence are durable, making a
fresh session lower risk. [Detailed assessment](phase-1.md#section-1-boundary-assessment).
**Progress:** Overall 3/17 · Phase 1: 3/8 · Phase 2: 0/9.
**Completed section:** 1. Contract and real-case regression.
**Next section:** 2. Reconciliation and source captions.
**Last completed task:** 1.3 Define algorithm-3 effective-unit/span proof and
serialization contracts; freeze v2 validation and add compatibility regressions.
**Next task:** 2.1 Implement bounded complete monotonic correspondence and unique
original-context anchors without provisional correction drift or corrected-anchor
chaining; reject ambiguity, protected differences and unsupported passage sizes
at the original region.
**Test directory:** `tests/31_reconcile-anchored-caption-spans/`.
**Build check:** `npm run build`; [user-approved phase/interface checkpoint](phase-1.md#approved-phase-and-interfaces).

## Focused verification

- `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans tests/30_improve-caption-boundary-reconciliation --maxWorkers=2`
  → exit 0; 11 files / 85 tests passed. Rerun on resume before editing.
- `npm run build` → exit 0 at task 1.3. Retain this command for the phase gate.
- `python3 openspec/changes/reconcile-anchored-caption-spans/evidence/audit-spec-scenarios.py`
  → exit 0; 10/41/15 existing shell/narration/timeline scenario titles retained.
- `git diff --check` → exit 0; documentation-only handoff edits verified.

## Task evidence and current implementation

- 1.1 exploratory-design: consumer inventory and canonical/archived baseline
  comparison; [proof](phase-1.md#task-11).
- 1.2 exploratory-design: actual complete diagnostic recognition captured,
  including measured “to” at 78.58–78.76 s and false later “cannot”/“who” at
  92.94 s; 19 synthetic acceptance cases; [proof](phase-1.md#task-12).
- 1.3 contract / boundary implementation: additive v3 type/serialization/hash
  contract, frozen v1/v2 dispatch, legacy tamper/order/coverage regressions;
  [proof and limits](phase-1.md#task-13).
- No new-behavior RED/GREEN cycle was performed: these tasks captured and
  defined contracts. Start task 2.1 with meaningful failing public behavior
  tests; acceptance data alone does not prove v3 behavior.
- **V3 behavior is not implemented.** Current producer delegates to frozen v2;
  reader rejects v3 as unsupported. Serialization/hash of a typed v3 example
  proves identity only, not correspondence/proof acceptance.

## Changed public surfaces and carried decisions

- [`src/narration/index.ts`](../../../../../src/narration/index.ts):
  `SpeechTimingReconciliation` = legacy schema 1 / algorithms 1 or 2, or
  anchored schema 2 / algorithm 3. Explicit measured-word/replacement-span
  units, original IDs, ranges, anchors, measured outer support and removal audit.
- [`src/index.ts`](../../../../../src/index.ts): new contract type exports only.
- [`script-word-reconciliation.ts`](../../../../../src/narration/script-word-reconciliation.ts):
  producer still uses v2, persisted reader explicitly dispatches v1/v2. Optional
  `effectiveSegments` result is inert scaffolding for explicit unit segments;
  it is not the service's existing word-shaped `effectiveSegments` field.
- [`script-word-reconciliation-v2.ts`](../../../../../src/narration/script-word-reconciliation-v2.ts):
  frozen policy body matches committed baseline after function rename only.
  V1 and shared lexical rules are unchanged; add v3 correspondence separately.
- Preserve immutable raw text/IDs/confidences/audio/timing and frozen v1/v2
  semantics. Reads never migrate; explicit generate/refresh creates successors.
- V3 policy: at most four conflict tokens per side, at most three seconds
  positive measured support, four exact original contextual anchors within
  eight lexical positions per side. Full unique monotonic correspondence,
  sentence-edge measured evidence and protected numeric/negation rules apply.
- Approved ranges use exact original UTF-16 character offsets and half-open
  token indices. Corrected text cannot corroborate another correction. No
  replacement-internal measured timestamps or acoustic cut authority.
- Raw valid alignment currently is not saved on correspondence failure, and
  adapter lexical similarity <0.85 may reject eligible spans early. Task 2.4
  owns these changes; preserve runtime/model/confidence failure distinctions.
- Source formatting, service publication, diagnostics, pacing, acoustic,
  package and operator consumers are not yet adapted. Do not claim v3 runtime
  readiness from the new type surface.

## Required context

- [Tasks and phase plan](../tasks.md): approved scope and exact pending order.
- [Complete proposal](../proposal.md) and [complete design](../design.md): bounded
  policy, exclusions, existing runtime integration and sibling ownership.
- Complete capability specs:
  [narration](../specs/narration-subtitle-pipeline/spec.md),
  [timeline](../specs/production-timeline/spec.md),
  [shell](../specs/local-frontend-backend-shell/spec.md).
- [Exact v3 wire contract](v3-contract.md): full discriminants, fields,
  lifecycle, validator responsibilities and downstream owners; read in full.
- [Approved interface checkpoint](phase-1.md#approved-phase-and-interfaces):
  reuse this approval unless the contract materially changes.
- [Consumer inventory and baseline constraints](phase-1.md#task-11):
  preserve unaffected behavior and exact consumer ownership.
- [Change ledger](../integration-ledger.md) and [planning audits](../planning-audit.md):
  source/runtime closure and formal dependency/configuration scope.
- [Fixture helpers and 19-case corpus](../../../../../tests/31_reconcile-anchored-caption-spans/fixtures.ts),
  [capture README](../../../../../tests/31_reconcile-anchored-caption-spans/fixtures/README.md),
  [portable recognition fixture](../../../../../tests/31_reconcile-anchored-caption-spans/fixtures/story-of-jesus-timeline.json),
  [contract regression](../../../../../tests/31_reconcile-anchored-caption-spans/versioned-contract.test.ts):
  actual baseline versus synthetic cases, acceptance expectations and proof limits.
  No `/tmp` capture or workstation project is needed by deterministic tests.

## Supporting evidence

- [Task 1.2](phase-1.md#task-12): capture provenance, measured audio hash
  and duration, no inference/source modification, incomplete model revision.
- [Task 1.3](phase-1.md#task-13): exact tests/build, frozen policy
  comparison, inert surface, corrected extraction build and tool escalation.
- [Handoff verification](phase-1.md#section-handoff-verification):
  task/branch/ledger/link checks and documentation-only final validation.

## Integration ledger state and unfinished owners

Project [active index](../../../../../planning/integration-ledger.md): 41 Closed,
3 Deferred, 7 Open, 2 In progress. [Archive](../../../../../planning/integration-ledger-closed.md)
contains historical closed records; read relevant blocks only.
Local [ledger](../integration-ledger.md): 2 Open, 2 In progress.

- [ICL-1](../integration-ledger.md#icl-1) / PIL-50 In progress: verified boundary
  contract only; tasks 2.1–2.5 own v3 correspondence, source formatter/cache,
  durable diagnostics and publication/race acceptance.
- [ICL-4](../integration-ledger.md#icl-4) / PIL-53 In progress: frozen legacy proof
  verified; tasks 2.5, 3.4, 4.3–4.5 own v3 successor/history/source safety.
- [ICL-2](../integration-ledger.md#icl-2) / PIL-51 Open: tasks 3.1–3.4, 4.3–4.4
  own semantic/acoustic/paced/frozen-output compatibility and acceptance.
- [ICL-3](../integration-ledger.md#icl-3) / PIL-52 Open: tasks 4.1–4.2, 4.5 own
  default startup/service/command/route/client/UI success and durable recovery.
- Sibling PIL-45–49 stay Open. PIL-49 explicitly owns its new acoustic-review
  consumers under sibling tasks 2.1/3.1/4.4/6.2; this change owns shipped
  acoustic consumer compatibility. No formal blocking change is declared.
- Unrelated deferrals PIL-6/36/37 remain unchanged and do not block Section 2.

**Resume:** Clear context → `/opsx:apply reconcile-anchored-caption-spans`.
Resume incomplete Phase 1 at task 2.1, retain approved interfaces/build command,
cross-check current code/ledger/evidence and rerun the focused suite before
editing. Stop after this handoff; do not begin Section 2 in this session.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:1 -->

## Recovery handoff verification

User-directed documentation-only handoff publication completed. Archived the
complete prior Section 1 checkpoint with historical markers and rebased links,
verified preservation, then published a temporary sibling as the single active
incomplete Phase 1 recovery handoff. No source/test file, task checkbox or ledger
status changed during handoff creation.

Checks: strict OpenSpec validation exit 0; git diff --check exit 0; matching
branch; 7/17 complete; task 2.5 pending and all nine Phase 2 tasks pending;
63 local handoff/evidence file-and-anchor references verified before adding this
verification link; four reciprocal local/project ledger statuses agree.
Project counts remain 41 Closed / 3 Deferred / 7 Open / 2 In progress; local
2 Open / 2 In progress. Developer watcher log remains unmodified. Runtime checks
were not rerun for documentation-only changes: the recorded full gate remains
FAILED, and no completed-phase handoff or closure is claimed.


## Task 2.5 recovery

Resumed incomplete Phase 1 under the existing approved interfaces and build
command; no Phase 2 work selected. Branch and 7/17 task state matched the
recovery handoff. Schema: spec-driven. Shared ledger schema:
`/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project index: 41 Closed / 3 Deferred / 7 Open / 2 In progress; local:
2 Open / 2 In progress, reciprocal PIL-50–53 links/statuses verified. No formal
blocked-by metadata exists. Existing archive PIL-43/44 and their final-audit
closure sections were read at the unique dated archive path; historical v2
proof is not v3 downstream acceptance. Existing source contracts, full proposal,
design, all three change specs, v3 contract and public-surface sweep were loaded.

Classification: behavior, same task 2.5; completion level: boundary implementation
with real default source-route/restart proof from task 2.5 and current suites.
Phase 2 tasks 3.1–4.5 retain downstream and operator completion. Integration
obligation: consume/progress ICL-1/PIL-50 source publication and ICL-4/PIL-53
source/history safety; no new dependency or obligation.

Resume proof:
`./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans tests/30_improve-caption-boundary-reconciliation tests/13_production-narration-timeline --maxWorkers=2`
outside sandbox → exit 0, 45 files / 256 tests passed.

Public RED and repairs:
- Affected-suite reproduction outside sandbox reproduced all known behavior/
  contract failures, including the real default-runtime deleted-WAV exception.
  New public timing-readiness tests (with and without persisted timing) both
  threw ENOENT before the repair: source-failure-recovery.test.ts → 2 failed /
  7 passed. Readiness now returns missing-audio with segment identity and
  restore/regenerate recovery, while the existing real runtime case preserves
  pacing-media-invalid. No inference is invoked by readiness.
- Modernized the shared caption fixture to persist its timing writes and supply
  current matching script approval. Its intentionally discarded store writes
  and missing approval did not meet the source publication contract. Production
  correction/refresh approval, live timing/audio checks and publication barriers
  were retained. Optional legacy injected raw/failure store methods remain optional.
- Current producer tests accept qualifying missing/extra/adjacent regions while
  explicitly verifying that frozen v2 still rejects each identical input; raw
  bytes, effective text and reload proof are asserted. Protected numeric/negation,
  ambiguity and unsafe timing rejections remain. Exhaustive issue-code proof
  includes the two approved source failure codes.
- Production grouping now compares every legacy cue field exactly and separately
  asserts all original word IDs, unit count and empty span IDs, accommodating the
  additive rich provenance without weakening grouping/timing assertions.
- The publication test exposed an actual symbol-token exception, previously
  mislabeled storage failure. A pure public v3 emoji test failed with undefined
  approvedStart; the edge matrix additionally failed for a leading emoji range.
  Lexical matching now excludes nonlexical measured words from anchor evidence;
  v3 retains uniquely located exact nonlexical display units with original IDs,
  measured support and disjoint UTF-16 ranges (zero lexical token width). No
  synthetic timestamp or new correction family was added. Interior, leading,
  trailing and symbol-only inputs, raw immutability and reload are verified.
- The mounted formatting-recovery fixture previously generated overlapping raw
  measurements. It now supplies valid ordered 20ms words at the audio end, still
  impossible to format within unchanged layout/synchronization/readability rules.
  The resulting real local deficit is asserted in the UI, replacing the old
  aggregate-deficit absence expectation. Existing diagnostic tests still verify
  absence when no local duration measurement is justified. Its cleanup now drains
  in-flight HTTP requests before removing the disposable workspace; initial
  ENOTEMPTY cleanup failure was not treated as passing application proof.

Passing recovery proof (outside sandbox for process/runtime suites):
- Combined source/legacy/affected selection:
  `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans tests/30_improve-caption-boundary-reconciliation tests/13_production-narration-timeline tests/29_add-natural-scene-pauses/reconciliation-runtime.test.ts tests/26_align-caption-quality-contracts tests/28_improve-caption-phrase-grouping/production-grouping.test.ts tests/29_add-natural-scene-pauses/script-word-reconciliation.test.ts tests/09_narration-subtitle-pipeline/narration-model-foundation.test.ts --maxWorkers=2`
  → 62 files / 362 tests passed; only mounted test's outdated duration assertion
  failed. Following that assertion repair, the exact mounted selection
  `./node_modules/.bin/vitest run tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx --maxWorkers=2`
  → exit 0, 1 file / 1 test passed (4.53s). Combined coverage: 63 files / 363
  tests, with final whole-suite gate still required.
- `npm run build` → exit 0. Full phase suite and post-suite build follow below.

Acceptance map: source original-diagnostic/history/race/write-failure/restart
scenarios remain mapped under [task 2.5](#task-25); the new deleted-audio cases
are in source-failure-recovery and existing reconciliation-runtime, emoji and
range cases in effective-spans, injected readability/global-clock/history in
caption suites 26/28, current/frozen policy in script-word-reconciliation,
and normal startup/HTTP/client/mounted recovery in caption-failure-shell-integration.
All runtime fixtures use disposable /tmp roots; no user project or source media
changed. Pre-existing deleted .dev-server PID files are preserved.


## Phase gate recovery failed

Required full gate:
`npm test -- --maxWorkers=2` outside sandbox, supplementary log
`/tmp/anchored-phase1-full-tests.log` → **exit 1**, **1 failed / 1,983 passed /
6 skipped tests**, **1 failed / 374 passed / 5 skipped files**, 210.34 seconds.
The original 29 assertion failures are repaired; this gate still fails and
cannot establish Phase 1 completion. Task 2.5 is reopened, leaving 7/17 overall,
7/8 Phase 1 and 0/9 Phase 2. No source closure or completed-phase handoff.

Remaining failure:
`tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx:45`
uses immediate `screen.getByRole("link", { name: "Review caption failure" })`.
The full-suite render already shows the child Narration workflow's blocked
state, original segment/cue, Review caption failure next-action text and the
correct local deficit, but the parent guided primary link still says
**Generate speech timing**, with href `#generate-subtitle-timing`. The exact
assertion fails because the Review caption failure link is absent at that
instant. The same complete mounted test passed in isolation (one test, 4.53s).
This is an asynchronous public UI/test failure, not a sandbox/tool invocation
failure; a focused pass cannot waive it.

Read-only diagnosis: `NarrationTab.runNarrationAction` updates child-local
`stage` from the blocked mutation payload and calls `onActionComplete`.
`stagePrimaryAction` independently reads parent `props.stageData`.
The next repair should distinguish transient parent refresh from persistent
stale/obsolete responses; wait for the public primary action if it is merely
pending, and add deterministic response-order proof before changing app state
logic if persistent. Do not remove the primary-link/href assertion or weaken
recovery, reload, history or next-action expectations. No new public schema or
product-policy decision has been selected.

Per phase-handoff.md completed-phase gate step 1 (product failure → pause),
implementation stopped after diagnosis. No UI source/test edit was made after
this full-gate failure. Existing recovery handoff is retained, not replaced by
a phase-complete or new phase handoff; its initial failed-gate counts/repair
list are historical relative to this current task/evidence update. On resumption,
load this section and task 2.5 recovery before relying on the older handoff's
starting-state claims. Continue task 2.5 only; Phase 2 remains untouched.

Post-suite `npm run build` → exit 0. Strict OpenSpec validation and diff check
passed before this documentation update and are repeated for the final pause.
No dependencies/configuration/model/credential were introduced. Existing
runtime prerequisites and actionable storage/media recovery remain documented.
All temporary runtime fixtures were disposable; source user projects/media and
approved packages are unchanged. Pre-existing .dev-server PID deletions remain
untouched; no generated watcher log delta is present.

Integration audit remains incomplete: project **41 Closed / 3 Deferred / 7 Open /
2 In progress**, local **2 Open / 2 In progress**. ICL-1/PIL-50 source closure
is rejected by checklist item Verified; task 2.5 owns the remaining full-gate
repair. ICL-4/PIL-53 remains In progress for source/history safety and exact
Phase 2 owners 3.4, 4.3–4.5. ICL-2/PIL-51 and ICL-3/PIL-52 stay Open under their
existing Phase 2 tasks; sibling PIL-45–49 and unrelated deferrals are unchanged.
No Closed/Deferred transition or archive recommendation is made.


## Task 2.5 primary-link synchronization

User authorized continuation with “yes continue” after the failed full gate.
Scope remains Phase 1 task 2.5, approved source interfaces/build unchanged.
Classification for this repair: verification (test synchronization only); no
runtime or public contract changed. New behavior RED would be low-signal:
the existing full-suite failure already observes the premature lookup.
If this classification is wrong, the unchanged primary-link/href assertion,
full mounted reload/retry/recovery flow and full phase suite will fail.
Ledger delta: no new obligation; ICL-1/PIL-50 and ICL-4/PIL-53 retain In progress
pending the gate. Original task 2.5 remains behavior work with its earlier RED.

Read-only trace confirms the child stage receives the blocked mutation result
before `refreshWorkflow` finishes `openProject` and `loadStageData`, then commits
parent stage data. The exact same link assertion now uses `findByRole` to await
the parent projection. Its required link name and `#caption-failure-review` href
are unchanged. No arbitrary delay, assertion removal, application state change,
new UI behavior or Phase 2 stale-response implementation was introduced.

`./node_modules/.bin/vitest run tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx --maxWorkers=2`
outside sandbox → exit 0, 1 file / 1 test passed, 4.24 seconds. This preserves
real startup/HTTP/client/mounted failure, exact segment/cue/deficit/link recovery,
prior-success labeling, restart, retry, exports/timeline and unchanged TTS count.
The required full gate is rerun below; a narrow pass alone does not close it.


## Phase gate

Phase 1 (sections 1–2) verified on branch `reconcile-anchored-caption-spans`,
schema `spec-driven`. All 8 Phase 1 tasks complete; 8/17 overall, Phase 2 0/9.
The two failed gates above remain historical evidence. The latest gate below
supersedes their pause instructions; it does not erase their failure history.

- `npm test -- --maxWorkers=2` outside sandbox → **exit 0**, **375 passed /
  5 skipped files; 1,984 passed / 6 skipped tests**, 211.86 seconds.
  Supplementary log: `/tmp/anchored-phase1-final-tests.log`.
- Post-suite `npm run build` → **exit 0** (TypeScript `tsc --noEmit`),
  `/tmp/anchored-phase1-final-build.log`.
- `openspec validate reconcile-anchored-caption-spans --strict` → exit 0.
- `git diff --check` → exit 0; repeated after ledger/handoff publication.
- Existing opt-in real render/sample/browser tests remain skipped. No real-model
  spoken synchronization, six-WAV project recovery, new span pacing or rendered
  output acceptance is inferred. Those remain Phase 2 work.

Task/scenario evidence is retained once under tasks 1.1–2.5, task 2.5 recovery
and primary-link synchronization. The full gate includes every portable captured
case, frozen v1/v2 proof, v3 recomputation/tamper case, effective-unit formatter,
raw-cache/diagnostic/history/race/storage/restart scenario, deleted-source and
symbol preservation regression, ordinary-word/numeric/compound compatibility,
source JSON/SRT/VTT and default HTTP/command/client/mounted recovery tests.
No test was skipped or policy relaxed to obtain this result. The mounted primary
link now awaits its asynchronous parent read while preserving the exact required
name/href; application UI behavior is unchanged by that final repair.

### Source closure checklist

ICL-1 / PIL-50 satisfies all six items for **source publication only**:

1. Implemented: original anchored correspondence, v3 explicit units and proof,
   frozen v1/v2 readers, shared source formatter, separate reusable raw cache,
   durable diagnostics/history and source binding/publication barriers exist.
   Tasks 2.1–2.5 and current public-surface inventory identify the implementations.
2. Reachable: `src/backend/start.ts` supplies all default store methods and
   timing service; normal generation and explicit reuse-current reach the same
   resolver. Existing timing HTTP route, client and typed timing command retain
   their mode contracts. Source-runtime tests exercise default HTTP publication
   and restart, including a real bundled-span cached successor and exact failure.
3. Verified: current full gate plus source-runtime (three cases), raw-cache,
   source-failure-recovery, publication-barrier, refresh-route/command/history,
   effective-spans/versioned-contract and formatter/export suites observe this
   source claim. Evidence: tasks 1.3, 2.1–2.5 and both recovery sections above.
4. Configuration-safe: no new binary, model, provider, env var, credential, port
   or deployment dependency. Existing pinned runtime/model/FFprobe prerequisites
   remain documented in docs/narration-runtime.md and actionable empty-cache/
   runtime/model/confidence failures remain tested. New cache/diagnostic/history/
   barrier files require existing writable narration storage; source-runtime
   verifies failed atomic writes block across restart and provider-free refresh
   recovers after restoring access. Missing source audio returns segment-specific
   restore/regenerate guidance and retains independent pacing-media-invalid.
5. Dependency-complete: no formal blocked-by metadata. Existing approved script,
   audio hashing, alignment/store, caption publication and route/command surfaces
   are used. Optional raw/failure methods retain injected-store compatibility;
   default startup implements all. No newly consumed source capability is hidden.
   Existing acoustic/pacing/package span consumption belongs to ICL-2/PIL-51
   tasks 3.1–3.4/4.3–4.4; operator details belong to ICL-3/PIL-52 tasks 4.1–4.2/4.5;
   remaining legacy/history/package/real-media acceptance is ICL-4/PIL-53 tasks
   3.4/4.3–4.5. Sibling new acoustic-review consumers remain PIL-49's exact owner.
6. Verification current: source-specific proof above and current full gate/build
   substantiate the concise local/project record. Closure applies to source
   publication; it does not close downstream/operator/spoken-audio obligations.

Transition: ICL-1/PIL-50 → Closed; project full PIL-50 record moves to archive
with active-index location/status updated and an active anchor forwarder.
ICL-4/PIL-53 remains In progress with source safety/history proof verified and
remaining Phase 2 owners 3.4/4.3–4.5. ICL-2/PIL-51 and ICL-3/PIL-52 stay Open.
No new Deferred record. Post-transition project counts: **42 Closed / 3 Deferred /
7 Open / 1 In progress**; local: **1 Closed / 2 Open / 1 In progress**.
Sibling PIL-45–49 and unrelated PIL-6/36/37 deferrals remain unchanged.

### Public surface and dependency resweep

Complete value sets, non-enforced consumer conventions, source contract naming,
exact paths/registrations and implementation choices are in
[phase-1-public-surfaces.md](phase-1-public-surfaces.md), including its recovery
additions and exact source pointers; [v3-contract.md](v3-contract.md) is required
Phase 2 context. Rechecked public exports/types, producer/reader dispatch,
production timing/store/readiness, formatter/provenance, source publication/state,
alignment adapter, backend DI/storage root and existing route/command/client modes.
Current UI/test synchronization does not add a new public contract.

Design sections 1–3/5 and migration/risks still apply: four-token/three-second
bounds, original anchors, explicit units, no invented internal measurements,
unchanged publication limits and raw evidence, current source rechecks and
nonmutating legacy reads. Implementation choices retain compatibility via
service effectiveCaptionSegments versus old word-shaped effectiveSegments,
additive source failure fields/barriers, and exact nonlexical units with zero
lexical width. No product-policy divergence; the work-budget guard is documented.
Both injected caller fixture and mounted fixture now honor the required source
persistence/approval/measurement contract, with original hard assertions retained.

Frozen v1/v2 policy files, shared lexical-equivalence module, package.json,
model manifest and narration uv.lock have no diff. Shipped baseline PIL-7/8/9/
31/38/43/44 closure summaries and relevant archived subject proof were inspected;
current suite protects their consumed behavior. Archived caption proof resolves
at `archive/2026-10-26-improve-caption-boundary-reconciliation`; old closed
records remain historical baseline, not v3 downstream evidence.
No source-project audio/document/package was edited. Runtime smokes use
independent /tmp roots and drain requests before cleanup. Pre-existing deleted
.dev-server/backend.pid and frontend.pid are preserved; no new watcher log delta.

Completion levels: 1.1 exploratory, 1.2 portable verification, 1.3 contract and
2.1–2.3 boundary implementations; 2.4–2.5 establish source service/route wiring
and recovery. Their source obligation is closed. The whole production workflow
remains incomplete at the named Phase 2 tasks, not an ownerless deferral.
The authoritative handoff is now a Phase 1 completion handoff; no Phase 2 task
has been read for implementation or started. Next task 3.1 requires the normal
Phase 2 interface checkpoint in a fresh context.


## Superseded recovery handoff task 2.5

Historical incomplete Phase 1 checkpoint, superseded by the verified phase gate.
Relative links were rebased from the change root into this evidence directory.
Its failed counts and repair instructions describe the earlier checkpoint only.

<!-- HISTORICAL-MID-PHASE-HANDOFF:1 -->
# Phase 1 Recovery Handoff — INCOMPLETE
> User-directed handoff during reopened task 2.5. The full phase gate FAILED.
> Resume Phase 1 repairs; this is neither section nor phase completion.

**Change/schema/branch:** `reconcile-anchored-caption-spans` / `spec-driven` / `reconcile-anchored-caption-spans`.
**Progress:** Overall **7/17** · Phase 1 **7/8** · Phase 2 **0/9**.
**Current section:** 2. Reconciliation and source captions — incomplete.
**Last completed task:** 2.4 Raw alignment cache and shared generate/reuse resolver.
**Next task:** **2.5** Durable original diagnostics/history, source-binding checks,
stale invalidation, race/write-failure recovery and source/legacy gates.
Its implementation exists, but task 2.5 was reopened after the full suite failed.
**Test directory:** `tests/31_reconcile-anchored-caption-spans/`.
**Build check:** `npm run build`; retain the
[approved phase/interface/build checkpoint](phase-1.md#approved-phase-and-interfaces).
**User choice:** Write this recovery handoff and resume in a fresh session tomorrow;
[authorization and context assessment](phase-1.md#user-selected-task-25-recovery-handoff).
**Worktree:** Implementation and tests are uncommitted, with new untracked files.
Preserve them; do not reset, regenerate or redo completed tasks.

## Verification state — failures are known, not waived

- Focused source/legacy selection:
  `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans tests/30_improve-caption-boundary-reconciliation tests/13_production-narration-timeline --maxWorkers=2`
  → **45 files / 256 tests passed**. Re-run on resume before editing.
- Required full gate: `npm test -- --maxWorkers=2` **outside sandbox**
  → **exit 1**, **29 failed / 1,949 passed / 6 skipped** tests;
  11 failed / 364 passed / 5 skipped files, 312.86 seconds.
- Post-suite `npm run build` → exit 0. Strict OpenSpec validation and diff check
  passed at the pause. These do not override the failed full gate.
- [Exact failed-gate evidence and diagnosis](phase-1.md#phase-gate-failed).
  Supplementary `/tmp/anchored-caption-phase1-full-tests.log` may be absent later;
  the durable evidence contains counts, affected files, symptoms and repair scope.
- Sandbox subprocess tests previously returned empty stdout; the same checks
  passed outside sandbox. The 29 full-gate failures also occurred outside sandbox:
  **they are product/test-contract failures, not infrastructure failures**.

## Next repair order

1. **Missing audio:** `tests/29_add-natural-scene-pauses/reconciliation-runtime.test.ts:54`
   deletes a WAV then calls readStage. New source readiness hashing lets ENOENT
   escape through `production-speech-timing-service.ts` and
   `narration-subtitle-service.ts`. Return actionable blocked/stale recovery and
   preserve existing `pacing-media-invalid` information.
2. **24 caption/injected-caller failures:** seven files in
   `tests/26_align-caption-quality-contracts/` (22 cases) and
   `tests/28_improve-caption-phrase-grouping/production-grouping.test.ts` (two).
   Inspect `tests/26_align-caption-quality-contracts/fixtures/narration-caption-fixture.ts`:
   it uses real timing orchestration, a deliberately nonpersisting store and a
   missing approval reader. Previously unchanged wording had no correction
   envelope; v3 now emits an identity envelope and the source service's
   `enforceBindings` gate treats it as a correction. New readiness checks also
   expose the missing store. Preserve supported injected callers; modernize a
   fixture only where it genuinely omits the required runtime contract. Do not
   weaken real correction/refresh binding, publication or readability checks.
   Trace the mounted shell failure too; do not assume all 24 are stale assertions.
3. **Three intentionally outdated rejection expectations:**
   `tests/29_add-natural-scene-pauses/script-word-reconciliation.test.ts:100`
   still expects blanket rejection of missing/extra words and adjacent errors.
   V3 correctly accepts qualifying bounded cases. Preserve frozen v1/v2 rejection
   proof and current protected/ambiguous/unsafe rejection tests.
4. **One intentionally outdated issue-code list:**
   `tests/09_narration-subtitle-pipeline/narration-model-foundation.test.ts:33`
   lacks `caption-correspondence-unresolved` and `caption-storage-failed`.
5. Run affected public suites, then the complete full suite, build, strict OpenSpec
   validation, integration/dependency/configuration audit and public-surface sweep.
   Check task 2.5 only with passing proof. A passing phase gate permits the normal
   Phase 1 handoff; **do not start 3.1 or Phase 2 during repair**.

This is the suggested repair order from the discussion, not authorization to
change product policy or replace legitimate safety assertions with success.
Original apply scope authorizes the repairs; known expected failures are the
starting state. No missing dependency or user requirement currently blocks them.

## Current implementation and still-binding contracts

- Public producer now uses **v3**; persisted reader recomputes v3 proof and retains
  frozen v1/v2 dispatch. Do not follow the archived Section 1 handoff's inert-v3
  claims. Frozen `script-word-reconciliation-v1.ts`, `-v2.ts` and shared lexical
  policy have no implementation diff in this session.
- `anchored-caption-correspondence.ts` matches original streams with complete
  monotonic uniqueness, protected numeric/negation checks, four-token/three-second
  conflict bounds, at least four original anchors within eight positions per side
  and a 2,000,000-cell work bound. Additional original anchors may distinguish
  repeated nearest-four context. Corrected tokens cannot establish a new span.
- `script-word-reconciliation-v3.ts` owns approved UTF-16/token ranges, measured
  words versus indivisible replacement spans, omission gaps/removal audit and
  deterministic proof. Raw text/IDs/confidence/audio/timing remain unchanged.
  Existing individually measured spelling/punctuation and reviewed families are
  retained; no replacement-internal measured word or cut authority is invented.
- **Important name distinction:** pure result/envelope `effectiveSegments` means
  explicit units; production-service `effectiveCaptionSegments` means explicit
  units, while its older `effectiveSegments` remains word-shaped compatibility.
  Word-shaped results cannot represent the bundled replacement wording.
- Shared formatter accepts explicit units without timed internal splitting,
  preserves existing hard/soft/global millisecond allocation and publication
  checks, and adds optional cue unit/span/source IDs. Source JSON/SRT/VTT share
  the same cue stream and rich correction proof.
- Default startup persists `speech-alignment-raw.json`, `speech-timing.json`,
  `speech-caption-failure.json` (null clears) and immutable timing/diagnostic
  history under `artifacts/narration/`. The adapter no longer applies the coarse
  0.85 lexical screen; runtime/model/confidence failures remain separate.
- `source-caption-publication.ts` uses `caption-publication.json` with
  pending/failed/complete and source bindings, plus atomic `subtitles.json.partial`
  → rename. Failed/interrupted writes block readiness. Source failures reuse
  `captionFormattingIssues` with distinct correspondence/storage/timing codes.
  Regenerated narration invalidates old barriers; successful refresh clears them.
- Timing generation rechecks current source/hash bindings before/after activation;
  source readiness now checks audio/timing/rich-proof identity. The known
  missing-file and injected-caller regressions are in these paths.
- Source success is **not** spoken-audio proof or downstream compatibility.
  Phase 2 still owns semantic/acoustic/paced/package/operator integration and
  six-WAV/portable full-render acceptance. No user-project media was changed.

## Required context

- [Tasks and phase plan](../tasks.md), [complete proposal](../proposal.md),
  [complete design](../design.md): approved Phase 1 scope and exclusions.
- Complete modified capability specs:
  [narration](../specs/narration-subtitle-pipeline/spec.md),
  [timeline](../specs/production-timeline/spec.md),
  [shell](../specs/local-frontend-backend-shell/spec.md).
- [Failed gate and next repair](phase-1.md#phase-gate-failed): read first.
- [Approved interfaces](phase-1.md#approved-phase-and-interfaces): reuse
  approval unless a material contract changes.
- [Complete v3 contract](v3-contract.md) and
  [public surfaces/full discriminants](phase-1-public-surfaces.md),
  including its **Failed gate qualification**: current contracts, naming and risks.
- [Change ledger](../integration-ledger.md), [planning audit](../planning-audit.md),
  project [active index](../../../../../planning/integration-ledger.md). Read relevant
  archived records through the index; never load the archive wholesale.
- The shared `narration-caption-fixture.ts`, failed test files above, and current
  `narration-subtitle-service.ts`, `production-speech-timing-service.ts` and
  `src/backend/start.ts`: verify the diagnosed branches before choosing a fix.
- New tests under `tests/31_reconcile-anchored-caption-spans/` and
  [portable corpus/capture helpers](../../../../../tests/31_reconcile-anchored-caption-spans/fixtures.ts):
  preserve the successful bounded-span/immutability/failure proofs during repairs.

## Supporting evidence

- [Task 2.1](phase-1.md#task-21): original correspondence/anchor RED–GREEN.
- [Task 2.2](phase-1.md#task-22): explicit units and proof/tamper validation.
- [Task 2.3](phase-1.md#task-23): formatter/export proof and sandbox limit.
- [Task 2.4](phase-1.md#task-24): raw cache/default resolver and compatibility.
- [Task 2.5](phase-1.md#task-25): focused persistence/race/default HTTP proof,
  plus disclosed diagnostic-before-RED sequencing deviation. This task is pending.
- [Failed full gate](phase-1.md#phase-gate-failed): supersedes any inference
  that focused passes establish Phase 1 completion.

- [Handoff publication verification](phase-1.md#recovery-handoff-verification):
  documentation-only link/count/branch/status checks.

## Integration ledger state and remaining owners

Project: **41 Closed / 3 Deferred / 7 Open / 2 In progress**.
Local: **2 Open / 2 In progress**. No record closed or deferred this session.

- [ICL-1](../integration-ledger.md#icl-1) / PIL-50 **In progress**: task 2.5 owns
  failed source compatibility/readiness/recovery gate. Source closure rejected.
- [ICL-4](../integration-ledger.md#icl-4) / PIL-53 **In progress**: task 2.5 source
  safety/legacy repair; tasks 3.4 and 4.3–4.5 own remaining package/history/full proof.
- [ICL-2](../integration-ledger.md#icl-2) / PIL-51 **Open**: tasks 3.1–3.4 and 4.3–4.4.
- [ICL-3](../integration-ledger.md#icl-3) / PIL-52 **Open**: tasks 4.1–4.2 and 4.5.
- Sibling PIL-45–49 remain Open with their named owners; no formal blocker change
  exists. Unrelated deferrals PIL-6/36/37 remain unchanged.
- Existing writable narration/cache/history storage has documented recovery;
  no new model, tool, env var or credential. All runtime proofs used disposable
  projects. The user's pre-existing watcher was left running and its generated
  tracked log restored at the pause.

**Resume in a fresh session:**
`$openspec-apply-change reconcile-anchored-caption-spans`

Resume incomplete Phase 1 **at task 2.5**, reproduce the known affected failures,
repair under the existing approved scope, and keep Phase 2 untouched until the
full Phase 1 gate passes. This file replaces all prior resume instructions.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:1 -->


## Phase handoff publication verification

Current handoff contains exactly one PHASE-HANDOFF:1 marker and records 8/17
completed (Phase 1 8/8, Phase 2 0/9), matching tasks and CLI. Original recovery
handoff is preserved above with all relative links rebased and checked before
replacement. No temporary handoff file remains. Build command continuity is
`npm run build`, retaining the original phase/interface approval reference.

Validated all four reciprocal local/project records and active/archive placement.
Project index has 53 unique IDs: 42 Closed / 3 Deferred / 7 Open / 1 In progress;
local 1 Closed / 2 Open / 1 In progress. Checked 52 current artifact Markdown
file/anchor links, including the archived source PIL-50 record and required
v3/public contracts. No sibling or unrelated closure status changed.

Post-publication strict OpenSpec validation passes. Diff check found one extra
EOF blank line from appending PIL-50; removed that whitespace and repeated the
check. Existing deleted developer PID files remain untouched; no generated log
delta or source-project changes. The phase-complete handoff is authoritative;
prior failed-gate/recovery instructions in evidence are historical.

## Superseded handoff Phase 1 completion

Historical completed-phase handoff, superseded by the user-selected Phase 2
Section 3 handoff. Links rebased from the change root to this evidence folder.

<!-- PHASE-HANDOFF:1 -->
# Phase 1 Handoff — Sections 1–2 complete

**Change/schema/branch:** `reconcile-anchored-caption-spans` / `spec-driven` /
`reconcile-anchored-caption-spans`.
**Progress:** Overall **8/17**; Phase 1 **8/8**; Phase 2 **0/9**.
**Gate:** 375 files / **1,984 tests passed**, six existing opt-in tests skipped;
post-suite TypeScript build and strict OpenSpec validation passed.
[Exact commands, scenario map and closure audit](phase-1.md#phase-gate).
**Build check:** `npm run build`; established at the
[approved phase/interface checkpoint](phase-1.md#approved-phase-and-interfaces).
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
mandatory context in the [public sweep](phase-1-public-surfaces.md) and
[v3 wire contract](v3-contract.md).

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

- [Tasks/phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md).
- Complete capability specs: [narration](../specs/narration-subtitle-pipeline/spec.md),
  [timeline](../specs/production-timeline/spec.md),
  [shell](../specs/local-frontend-backend-shell/spec.md).
- [V3 contract](v3-contract.md) and complete
  [public sweep](phase-1-public-surfaces.md), including Recovery audit
  additions and Exact source pointers for Phase 2: all unit/proof discriminants,
  service field naming, nonlexical units and no internal acoustic authority.
- [Change ledger](../integration-ledger.md), [planning audit](../planning-audit.md),
  project [active index](../../../../../planning/integration-ledger.md) and source
  [PIL-50 archive record](../../../../../planning/integration-ledger-closed.md#pil-50).
- Current public source surfaces enumerated in the sweep, especially timing
  service/reader, v3 resolver, formatter and backend default storage injection.

## Supporting evidence

- [Task 1.3](phase-1.md#task-13): frozen reads and version/hash contract.
- [Task 2.1](phase-1.md#task-21), [2.2](phase-1.md#task-22),
  [2.3](phase-1.md#task-23): anchored matching, units/proof, allocation.
- [Task 2.4](phase-1.md#task-24), [2.5](phase-1.md#task-25),
  [recovery](phase-1.md#task-25-recovery): raw cache, default source
  publication/diagnostics/history/races, compatibility and deleted-audio repairs.
- [Primary-link synchronization](phase-1.md#task-25-primary-link-synchronization)
  and [current phase gate](phase-1.md#phase-gate): successful final suite,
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
