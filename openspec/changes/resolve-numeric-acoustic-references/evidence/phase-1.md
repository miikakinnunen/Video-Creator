# Phase 1 evidence

## Phase gate

Phase 1, Sections 1–2, 11/11 tasks verified; overall 11/30 after committing the
2.8 checkbox. This is a completed-phase boundary, not whole-change completion.

Task 2.8 began as verification. During the public-surface audit it was reclassified
to **behavior** before a cardinal/year-cue repair: ordinary `In twelve days`,
`Since one person` and `During five minutes` incorrectly became unsupported years.
Public parser RED → 3 failed / 218 passed; GREEN after applying year context only
to an eligible year → 221 passed. Completion level for the repair is boundary
implementation, with real producer/caption consumers still owned by Phase 2.
The first final-suite attempt was deliberately interrupted (exit 130) before the
repair and provides no gate proof. The restarted complete run below is current.

Final focused check:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references --maxWorkers=2`
→ PASS, 7 files / 584 tests. It includes all semantic/reading/plan/reference/
candidate scenarios and the new cue regression.

Final full suite, outside sandbox for the established producer subprocess limit:
`./node_modules/.bin/vitest run --maxWorkers=2`
→ **exit 0, 391 files / 2611 tests passed; 6 files / 8 opt-in tests skipped**,
359.46 seconds. Raw supplemental log `/tmp/numeric-phase1-final-tests.log`.
This supersedes task 2.3's historical 15 adapter-matrix failures. No failed,
expected-failure or skipped numeric acceptance test establishes support.
The eight opt-in production render/creative checks remain outside this Phase 1
pure-boundary claim and owned by the real-runtime Phase 3 gate.

Post-suite `npm run build` → PASS. `openspec validate resolve-numeric-acoustic-references --strict`
and `git diff --check` → PASS. Build command continuity remains exactly
`npm run build` from the approved phase interface.

Integration/dependency/configuration/public-surface audit:
[complete contracts, version staging, ownership and dependency findings](../phase-1-public-contract-audit.md).
All enums/statuses, public seams and later-phase conventions are enumerated there.
Default startup, routes, API client, public exports, narration provider requests
and current format constants were re-read: no numeric service/operation/new-format
writer is registered, and `segment.text` remains the actual provider request until
3.4. Pure plans/reference resolution do not establish runtime production readiness.
Current context errors still need actual-source persistence/projection in 4.1.

No formal blocked-by change, new dependency/configuration gap or ownerless consumed
capability found. One pinned local model/Python/ONNX/FFmpeg probe has actual proof
in [2.7](#task-27); missing model-directory probe exits 1 with actionable pinned
runtime/model guidance and no download/report. Full new operator/storage/setup
coverage retains owner 4.4. All automated families remain disabled; required manual
recovery is owned by Phase 2. Public-ID transport compactness must be settled at
the Phase 2 interface checkpoint before persisted/HTTP contracts (3.1/4.2/4.6),
recorded in ICL-6/PIL-55; no unbounded preview-URL support is claimed.

Ledger audit: 55 unique project index IDs, 4 Open / 3 In progress / 3 Deferred /
45 Closed; local 2 Open / 4 In progress. All local PIL-45/49/48/54/55 references,
numeric reciprocal links and statuses agree. No Closed/Deferred transition;
unrelated Deferred PIL-6/36/37 are not consumed. ICL-1/2/4/5 boundary-only work
can carry to exact Phase 2/3 owners in the public audit and current ledger;
ICL-3/6 remain Open. Earlier ledger chronology was compacted into current summaries
with task-specific proof retained above. No runtime obligation is waived by suite
or build success.

Original project/WAV/raw/editorial/package bytes are unchanged. Owned probe
temporary storage is removed; negative model lookup produced no report. No smoke
server/browser was launched. The existing watch server's appended tracked
`.dev-server/backend.log` is left intact. No whole-project six-WAV acceptance,
real fresh-provider request or browser/operator recovery is claimed in this phase.

The previous Section 1 handoff is preserved below before replacement. File/anchor,
task/phase-count, branch, ledger and new-handoff cross-checks are recorded in the
final handoff verification section after safe promotion.

## Phase 1 handoff verification

The completed-phase handoff was written to a temporary sibling and atomically
promoted only after the current full suite/build and audits passed. The complete
prior Section 1 handoff is preserved under `Superseded Section 1 handoff`, with
historical markers and repaired relocated links.

- Pre-promotion local file/anchor audit → PASS, 159 links across 16 selected
  documents/record blocks (including current and temporary handoffs).
- After promotion → PASS, 133 links across 15 selected documents/record blocks.
- Branch, one completed-phase marker pair, 11 checked / 19 pending tasks, five
  sections, next task 3.1 and exact `npm run build` continuity → PASS.
- `openspec instructions apply --change resolve-numeric-acoustic-references --json`
  → ready, total 30 / complete 11 / remaining 19.
- Strict OpenSpec validation and `git diff --check` → PASS after promotion.
- No temporary handoff sibling or owned empirical media directory remains.

Phase 2 has not started. Stop at this completed Phase 1 boundary as required by
the apply protocol; a fresh context resumes with its interface checkpoint and
the recorded bounded public-ID decision before task 3.1 implementation.

## Task 2.7

Classification: behavior — evaluate bounded candidate evidence and expose explicit
review/rejection reasons while freezing the empirical eligibility policy.
Completion level: boundary implementation. All automatic families remain disabled;
normal startup must use manual review for them. Phase 2 owns real source/worker
identity readers and mounted review; Phase 3 owns broader real audio/cut acceptance.

Public policy: `numeric-lexical-candidates-v1` in
`src/timeline/numeric-candidate-policy.ts`. Both .1/.18 crops require mean >= .95,
minimum character >= .8, competing mean separation >= .1 and endpoint spread <= .04
seconds. All values concern lexical disambiguation only. `eligibleFamilies: []`
is frozen, with no selected-success result. Even synthetic criteria-passing scores
return `review-required: unqualified-family`; unavailable competition, weak support,
competition or crop disagreement remain review. Invalid source/policy/character/
bound/size evidence is blocked. Existing acoustic cut thresholds are unchanged.

The resolver now consumes optional complete current candidate evidence, preserving
its original binding and exact reading set. Stale/partial/unknown evidence cannot
authorize a reference. `ProductionTimelineCurrentInputs.numericSpeechCandidateEvidence`
is a normalized optional per-segment adapter handoff; there is no implicit worker
search, model startup or provider call. Real unqualified families return full-source
pronunciation review. Manual application recovery remains Phase 2, not claimed here.

RED: public policy/evaluation scaffold → 4 failed. Candidate consumer public
probe → 1 failed / 119 passed. GREEN:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references --maxWorkers=2`
→ PASS, 7 files / 581 tests; `npm run build` → PASS. Policy tests prove high scores
alone, weak absolute support, plausible competitors, crop disagreement, missing
competition, stale IDs/bindings, nonfinite/partial and >8 candidate data; resolver
tests prove no automatic success and exact complete-set/source rejection.

Actual pinned-worker experiment command (exit 0, 12 reference/case pairs, 24 crops):
`runtime/narration/.venv/bin/python -B tests/32_resolve-numeric-acoustic-references/evaluate-pinned-candidates.py --audio /mnt/e/Video_Projects/story-of-jesus/artifacts/narration/audio/script-timeline.wav --model-directory /home/miika/.cache/video-creator/narration/acoustic-edges/wav2vec2-large-xlsr-53-english-1069a135 --output openspec/changes/resolve-numeric-acoustic-references/evidence/numeric-candidate-evaluation.json`

[Durable scores/identities/limitations](numeric-candidate-evaluation.json): original
WAV hash `sha256:8428edb3b26a6b9be9336172981c2b272689efa8cef3069f06db129996f53999`,
all four model-file hashes checked by the unchanged worker against the runtime
manifest. Python 3.12.13 / numpy 2.2.6 / ONNX Runtime 1.27.0 verified. Worker-owned
FFmpeg conversion used source-native slices; no threshold or model switch.

Source-12 support 28.10–28.36 seconds: TWELVE mean .9618/.9768, minimum character
.7740/.8685, endpoints 28.285/28.405 (120 ms spread). ONE TWO means .1696/.1756,
THIRTEEN .3504/.3588, TWENTY .6286/.6654. A nonnumeric child crop (21.12–21.50)
and exact synthetic silence are negative audio; all candidate means there are
below .25. Cardinal 12 fails the frozen absolute/crop gates despite highest mean.
The source labels are approved/captured-recognition labels, not independently
listening-confirmed truth. One speaker/example cannot qualify any family; all
eight remain review-required. No year/date/money/etc automatic claim is made.

The script copies one WAV into disposable storage, hashes original/copy before/
after, and removes the temporary directory. No source project/raw/editorial/WAV
was modified; no TTS or recognition invoked. This is not the six-WAV workflow
probe in 5.2 or safe-cut proof in 5.3. No smoke server or temporary probe directory
remains. Report is retained; optional test script is reproducible with explicit
installed assets and actionable no-download failure. `docs/numeric-speech.md`
records criteria, eligibility, limitations, reproduction and existing setup link.

Ledger delta: ICL-1/4 empirical policy boundary progressed, no Closed/Deferred
transition. Source/worker binding and actual mounted listening recovery remain
3.1/4.1–4.7, and independent broader production acceptance 5.2–5.6. Candidate
automation is intentionally unavailable under the delivered v1 policy; manual
pronunciation support is fully owned by this change's Phase 2 rather than deferred.

## Task 2.6

Classification: behavior — compose exact synthesis text with source mapping and
validate semantic custom readings. Completion level: boundary implementation;
provider preflight/request and atomic persistence remain 3.4–3.5, choice storage/
operations 4.5, actual synthesis proof 5.5.

Public module: `src/narration/numeric-speech-plan.ts` exports
`composeNumericSpeechPlan` and `validateNumericReading`. Plan input is a normalized
approved segment snapshot, document revision and exact-expression new-synthesis
choices. Resolved schema-1 plans bind script approval, display/spoken hashes,
numeric source maps, chosen wording/interpretation/revisions and plan hash; blocked
results carry actual segment/expression/range issues with no partial plan. This
plan is intent, not audio/provider provenance. Unknown/duplicate/stale choice IDs,
invalid revisions, conflicting reading/custom shapes and unsupported interpretation
are rejected. The planner invokes no provider, ASR, filesystem writer or model.

RED: public blocked scaffold → 42 failed / 32 passed. Caller-mutation snapshot
probe → 1 failed / 74 passed; approval/interpretation/meaning snapshots now copy
caller data rather than alias it. Final `numeric-plan.test.ts`: 75 passing cases.

Acceptance map: all 33 display families compose exact expected spoken text and
source ranges; Unicode/whitespace/punctuation around numeric ranges remain byte-
equivalent; nonnumeric text stays unchanged. Currency/date interpretation and
reading/custom year selection work by exact source identity. Repeated occurrences,
source changes, unknown/duplicate/malformed choices and changed approval/document
revisions are guarded/bound. All 26 forward/reverse semantic-conflict cases reject
custom overrides; complete equivalent cardinal/ordinal/precision/digits/date custom
wording succeeds; extra text, multiple expressions, numeric input, excessive length
and quantity-context reinterpretation reject. This verifies pure plan boundaries,
not persisted source races or atomic audio activation.

Verification:
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts --maxWorkers=2`
  → PASS, 8 files / 585 tests.
- `npm run build` and `git diff --check` → PASS.

Ledger delta: ICL-5/PIL-54 pure plan/custom semantics progressed; normalized source
provenance readers, real producer/atomic/caption integration and operator storage
remain the exact Phase 2 owners above. No new external dependency or closure.

## Task 2.5

Classification: behavior — bounded deterministic readings, synthesis defaults and
contextual interpretation change public parser output. Completion level: boundary
implementation; actual provider preflight/request/provenance owners 3.4–3.5.

`parseNumericSpeech` parsed results now expose stable `readings`, `defaultReadingId`,
per-reading `spokenText`, optional interpretation and a selection reason. Choices
expose bounded `interpretationChoices`. Readings derive from the same exact semantic
union; no OS locale, model, I/O or new dependency is used. Cardinal/ordinal/year/
decimal/percent/currency/date/digit wording is finite and deterministic. Grouped
quantities and quantity/unit contexts remain cardinal and reject year/digit
reinterpretation. Unmarked years expose cardinal/year/digit alternatives; explicit
year contexts expose conventional year variants. Saved authorities/default intent
remain distinct: the historical resolver still requires evidence and never reads
defaultReadingId as proof.

Public RED `numeric-readings.test.ts` → 48 failed (missing public reading/default/
interpretation output). Added all-candidate semantic round trips and quantity
guards exposed 2 failures / 79 passed (quantity reinterpretation and grouped digit
alternative); both fixed. Mixed spoken/symbol notation probes exposed 5 failures /
81 passed; those whole expressions now remain unsupported instead of losing sign/
currency/percent/fraction punctuation. Final reading file: 86 passing tests.

Acceptance map: all 33 display family rows' reviewed defaults, full candidate
round trips through explicit interpretation, matrix plain/cued year and 12
alternatives, exact signs/fraction/trailing zeroes, cardinal maximum, singular and
plural money/minor units, zero minor units, one-digit monetary precision, JPY,
calendar years 0001/9999, repeated deterministic IDs and 64 spoken digits within
the 512-unit limit. Existing full matrices and source/reference tests remain green.
One-digit money fractions use point/digit wording so exact precision is retained;
two-digit fractions use cents/pence. `docs/numeric-speech.md` records these rules
and the remaining application staging explicitly.

Verification:
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts --maxWorkers=2`
  → PASS, 7 files / 510 tests.
- `npm run build` and `git diff --check` → PASS.

Ledger delta: ICL-5/PIL-54 deterministic intent boundary progressed; composition
2.6, actual synthesis/atomic provenance 3.4–3.5, caption correspondence 3.6 and
real-provider proof 5.5 remain. ICL-4 policy documentation progressed; no record
closed/deferred and no dependency introduced.

## Task 2.4

Classification: mechanical — document the extension contract and verify the
already-implemented compatibility matrix without introducing new behavior.
Completion level: not runtime-facing. RED skipped: new tests would duplicate
the owning 2.1–2.3 public behavior cycles. If this classification is wrong, the
existing matrix/request/expected, legacy reconciliation and unsafe-PCM/cut suites
below detect the runtime difference. No runtime file changed in this task.

`docs/numeric-speech.md` records one-parser ownership, family/length/semantic limits,
frozen legacy reads, complete original support, candidate policy qualification,
version/freshness duties and required both-direction/negative public proof for
future families. It explicitly distinguishes pure boundaries from pending reading
generation, persistence, synthesis and UI readiness.

Acceptance/proof map:
- Table-wide semantics and request/expected equality with immutable source data:
  current `tests/32_resolve-numeric-acoustic-references` (all 66 family rows).
- Missing articles, replacement/removal bundles and no internal measured cuts:
  `article-support.test.ts` and `acoustic-spans.test.ts`.
- Frozen legacy/current correction readers: `versioned-contract.test.ts` and
  `versioned-reconciliation.test.ts`.
- Independent unsafe-PCM, weak/ambiguous evidence, stale native cut and caption
  provenance rejection: `acoustic-pacing.test.ts` and `acoustic-captions.test.ts`.
- Shared accent/alphabet behavior: `acoustic-reference.test.ts`.

Verification:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/31_reconcile-anchored-caption-spans/article-support.test.ts tests/31_reconcile-anchored-caption-spans/versioned-contract.test.ts tests/30_improve-caption-boundary-reconciliation/versioned-reconciliation.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts --maxWorkers=2`
→ PASS, 11 files / 517 tests. Strict OpenSpec validation and `git diff --check`
→ PASS. These use synthetic boundary evidence; actual numeric-model/PCM/provider
proof remains 2.7 and Phase 3. No new dependency, runtime path or closure claim.

Ledger delta: ICL-4 extension rule documentation and ICL-1/2 compatibility proof
progress, without status change. Empirical candidate/setup/runtime documentation
owners remain 2.7–2.8/4.4/5.3–5.4. Required full Phase 1 gate remains 2.8.

## Task 2.3

Classification: behavior — replace independently derived request/expected speech
with one current/legacy complete-group adapter. Completion level: boundary
implementation. Phase 2 owns real numeric authority readers, schema/evidence
binding and durable actual-source diagnostics (3.1–3.2/3.6/4.1); this is not
application readiness or persisted-format closure.

Public surfaces: `resolveTimelineAcousticReferenceGroups` adapts validated current
effective units/removals and legacy correspondence to the same v1 resolver.
`createSpeechEdgeContexts` throws `NumericAcousticReferenceError` with structured
actual-source issues; `sceneSpeechEdgeReference` uses the same groups and returns
undefined on blocked resolution. `ProductionTimelineCurrentInputs.numericSpeechAuthorities`
is an optional per-segment normalized authority handoff, not a disk format or
pending intent. `speechLexicalSpans` retains original combining-mark ranges.
No acoustic/PCM/frame/crop thresholds changed. Caption/raw/audio inputs are not
mutated; policy-default legacy reconciliation remains frozen.

RED: replacement of old characterization assertions with public current/legacy
request/expected acceptance → 3 failed / 1 passed. Additional all-family adapter
matrix → 15 failed / 58 passed: legacy lexical group ranges lost leading signs,
currency/percent symbols and year context. Complete semantic ranges and contextual
year interpretation fixed these gaps. Existing decomposed-accent compatibility
also exposed original-versus-normalized token offsets; original lexical spans fix
that regression. Two old error-message expectations now retain the actual
expression/segment while permitting structured pronunciation review.

Acceptance map in `reference-characterization.test.ts` (now acceptance, 73 cases):
66 both-direction complete expressions through request construction and expected
lookup; current and legacy twelve/12; digit-only 12/year actual-source review;
current and legacy saved year-plan requests/lookup plus stale rejection; recognition
removal retained acoustically and partial current support rejected. Existing
`acoustic-spans.test.ts` proves replacement/missing-article bundles and no internal
cut; `acoustic-reference.test.ts` proves composed/decomposed accents and unsupported
scripts. Raw confidence/IDs/timing/display/audio identities survive unchanged.

Verification:
- Final focused command:
  `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts --maxWorkers=2`
  → PASS, 6 files / 424 tests.
- `npm run build` → PASS after correcting a readonly mutation in the test fixture.
- Shared-refactor full regression command outside sandbox:
  `./node_modules/.bin/vitest run --maxWorkers=2`
  → 387 files / 2427 tests passed, 6 files / 8 opt-in tests skipped, 1 file /
  15 tests failed, 378.31 seconds. The 15 are exactly the added adapter-matrix
  RED above, loaded before its fixes during the run; their final corrected file
  and all affected acoustic boundaries pass in the final focused selection.
  No unrelated full-suite failure. This is not a green full gate; task 2.8 must
  run the full suite/build on the final Phase 1 implementation.

Ledger delta: ICL-1/2 and PIL-45/49 progress without status change. Both consumers
are wired at the injected-input boundary. Current persistence/readiness/version
closure remains with 3.1–3.2/3.6 and Phase 3; actual-source stage/HTTP/UI propagation
remains 4.1–4.7. No new dependency or runtime closure claimed.

## Task 2.2

Classification: behavior — establish selected model speech over complete original
groups. Completion level: boundary implementation; adapters/request/expected
consumers remain task 2.3, empirical candidate selection task 2.7, durable plan/
choice readers and source freshness tasks 3.1–3.2/3.5/4.5.

Public seam: `src/timeline/numeric-acoustic-references.ts` exports
`resolveAcousticReferenceGroups(AcousticReferenceInput): AcousticReferenceResult`.
Input is one segment's original text/audio/raw identity, measured words with phrase
ownership, validated effective/legacy groups and normalized optional plan/confirmed
choice authorities. These are adapter inputs, not newly persisted document shapes.
Resolved groups retain display, exact original ranges/IDs/outer support, selected
speech/provenance, binding and authority hashes under `numeric-acoustic-reference-v1`.
Blocked results carry typed actual-expression/segment/range/support issues. Shared
parser/English encoder provide semantic/alphabet authority. No default/model/cut
decision is introduced. Candidate automation remains disabled pending 2.7; this
resolver currently returns pronunciation-required rather than accepting a score.

Acceptance map (`reference-groups.test.ts`, 119 cases): all 66 both-direction
counterpart rows; all 42 unsupported/semantic rejection rows; digit-only 12/year/
percentage review; bound plan/listening-choice success and conflicting authorities;
unknown versions, stale audio/raw/binding, altered values and unconfirmed/new intent;
counterpart conflicts; repeated occurrence identity, complete bundles, partial/
reordered/duplicate/fabricated support and lost outer bounds; recognition removals
and positive approved-gap support; common accent/alphabet handling and unsupported
script diagnostics. Inputs remain unchanged. This is synthetic pure-boundary proof,
not actual model speech, persisted decision verification or runtime reachability.

RED: minimal blocked/empty-issues scaffold through the public boundary → 73 failed /
43 passed. Additional ownership probes → 1 failed / 118 passed (lost outer support;
duplicate group identity also now rejected). GREEN:
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references --maxWorkers=2`
  → PASS, 4 files / 345 tests.
- `npm run build` → PASS; `git diff --check` → PASS before evidence updates.

Ledger delta: ICL-1/2 and PIL-45/49 progress; no status change or new external
dependency. Complete groups are verified at this boundary; actual consumers 2.3,
candidate eligibility 2.7 and all Phase 2 runtime owners remain explicit above.

## Task 2.1

Classification: behavior — complete-expression parsing and opt-in lexical matching
change caller-visible numeric semantics. Completion level: boundary implementation;
current/legacy acoustic consumers remain task 2.3, versioned caption refresh 3.6.

Public surfaces: `src/shared/numeric-speech.ts` exports the v1 policy, exact semantic
union, original UTF-16/token ranges, range-bound interpretation options and
`parseNumericSpeech`. `matchPacingLexicalUnits` accepts explicit `numericPolicy`
opt-in; omitted policy retains the original implementation unchanged. No existing
reconciliation producer/reader selects the new policy yet. Expression identities
bind policy, source identity, complete source text and occurrence range. Readings
and synthesis defaults remain task 2.5, planning/custom validation task 2.6.

Acceptance/proof map in `numeric-parser.test.ts`:
- All 66 both-direction correspondence rows: original range/token ownership and
  exact cardinal/ordinal/year/sign/fraction/unit/currency/date/digit meaning, plus
  complete lexical mapping through the new policy.
- All 16 unsupported rows: complete original unsupported range with typed recovery;
  all 42 rejection rows block through the lexical boundary (including semantic
  differences in both directions).
- Repeated/source-bound/UTF-16 identities, currency/date interpretation-required
  states, range-bound USD/date/digit interpretation and invalid interpreted date.
- Approved 64/512 limit correction, 124-character maximum-cardinal counterpart,
  long leading-zero/explicit-digit sequences and oversized spoken rejection.
- Protected scene/sentence edges, complete multiword support and endsGroup flags,
  invalid numeric grammar, detached symbols, scientific/identifier/date fragments,
  calendar years outside special year-reading range and unchanged legacy limits.

RED: initial missing-module collection failure was not used as behavior proof.
With a minimal empty-result public parser scaffold and existing lexical behavior,
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-parser.test.ts --maxWorkers=2`
→ 161 failed / 50 passed, including missing parsed expressions and unsupported
whole-expression numeric matching. Additional boundary probes exposed long digit
sequence incorrectly receiving the cardinal value limit (1 failed / 210 passed),
then detached-symbol/calendar-year gaps (5 failed / 213 passed); both were fixed
within this behavior task. No failing tests are retained as acceptance.

GREEN:
- Same parser command → PASS, 1 file / 218 tests.
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans tests/30_improve-caption-boundary-reconciliation tests/29_add-natural-scene-pauses/pacing-lexical-equivalence.test.ts --exclude tests/31_reconcile-anchored-caption-spans/span-package.test.ts --maxWorkers=2`
  → 487 passed / 2 opt-in render skipped; 2 package subprocess failures (empty
  producer stdout). The CLI exclusion did not remove that file under the project
  configuration. Same known sandbox failure as the first focused run (480 passed
  / 2 skipped before the final seven added parser cases).
- Exact affected selection outside sandbox:
  `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/span-package.test.ts --maxWorkers=2`
  → PASS, 1 file / 2 tests, 54.59 seconds. This is the repository's documented
  producer subprocess sandbox limitation, independently recorded in archived
  caption phase-2 evidence; no product assertion was weakened.
- `npm run build` → PASS; `openspec validate resolve-numeric-acoustic-references --strict`
  → PASS; `git diff --check` → PASS before evidence/checklist update.

Ledger delta: ICL-1/2 and PIL-45/49 progressed with pure semantics/lexical proof;
statuses remain In progress, with exact later runtime owners unchanged. No new
external dependency, model/tool execution, runtime readiness or cut claim. Existing
backend watcher appended `.dev-server/backend.log` when source files changed;
this session did not launch or stop that server and leaves its log alone.

## Expression-limit correction approval

The user replied `sure` on 2026-10-27 to the concrete limit correction in
[the issue pause](#task-21-expression-limit-issue-pause). Numeric notation remains
limited to 64 UTF-16 code units; complete spoken expressions/candidate/custom
readings are limited to 512 on either correspondence side, with no partial
acceptance. All semantic/value/precision limits and the eight-candidate cap remain.
The numeric capability, design and contract inventory now agree. This resolves
the issue pause without changing task IDs, phase scope or completion state.

## Section 2 resume audit

2026-10-27: resumed incomplete Phase 1 from the Section 1 handoff. Branch matches
`resolve-numeric-acoustic-references`; working tree was clean. Read the complete
required artifacts, acceptance data and handoff evidence; existing public lexical,
reconciliation and acoustic consumers match the inventory. Prior interface/task-order
approvals and `npm run build` gate selection remain binding.

Fresh checks:
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references --maxWorkers=2`
  → PASS, 2 files / 8 tests. Characterization/data-contract checks only.
- `openspec validate resolve-numeric-acoustic-references --strict` → PASS.
- `git diff --check` → PASS before this evidence update.
- Targeted Python index/local/active-record reconciliation → PASS: 55 unique
  project IDs, 4 Open / 3 In progress / 3 Deferred / 45 Closed; local 2 Open /
  4 In progress. PIL-45/49/48/54/55 statuses agree. No formal blocked-by metadata.

Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project active/archive paths: `planning/integration-ledger.md` and
`planning/integration-ledger-closed.md`. Local: `integration-ledger.md`.
Consume and carry ICL-1/2/4/5 into Section 2 with their recorded Phase 2/3 owners;
confirm ICL-3/6 are not yet implemented. No closure, deferral or status change.

## Task 2.1 expression-limit issue pause

Task 2.1 has not started its public RED or production implementation. Intended
classification: behavior; boundary implementation, with current/legacy consumer
wiring in tasks 2.3 and 3.6. A material parser-policy conflict was found during
artifact readiness, before edits to the public contract:

- The numeric capability's first requirement and design decision 1 cap an
  expression at 64 characters without separating notation from spoken wording.
- `numeric-acceptance-matrix.ts` requires both directions for maximum-cardinal:
  `999999999999` has 12 characters, while its complete equivalent spoken expression
  has 124. Literal enforcement rejects required speech-to-display acceptance.
- The 65-zero negative requires a bounded notation limit; simply removing or
  globally increasing 64 would contradict that acceptance case.

Proposed artifact correction, **pending user decision**: distinguish a 64 UTF-16
code-unit limit for numeric notation from a 512 UTF-16 code-unit limit for complete
English spoken expressions/candidate/custom readings, retaining the eight-candidate
cap and all value/precision/semantic limits. Apply the same spoken limit on both
correspondence sides; never split or accept a prefix of an oversized expression.
These bounds accommodate the existing 124-character maximum-cardinal case and
up to 64 spoken digits (at most 383 ASCII characters). Existing segment limits
still apply.

If approved, update the numeric capability requirement, design decision 1 and
contract inventory together; add public parser boundary acceptance for the
124-character counterpart, 64 versus 65 notation characters and oversized spoken
expressions before implementation. This is a concrete proposal, not an adopted
policy or completed task. No runtime files, task checkboxes, source media, raw
timing, packages or ledger statuses changed. The existing section handoff remains
the resume point; read this issue before task 2.1 until the decision is resolved.

## Approved interface and scope

The user replied `proceed` to Phase 1 (Sections 1–2, 11 tasks) and the interface
checkpoint on 2026-10-27. Shared pure numeric authority, exact groups, separate
speech plans and injected evaluated candidates were approved. Runtime persistence,
startup, transports and UI remain Phase 2. Test directory:
`tests/32_resolve-numeric-acoustic-references/`. Build check: `npm run build`.
See [contract inventory](../contract-inventory.md#phase-1-pure-interfaces).

## Task 1.1

Classification: exploratory/design — inspect existing contracts and fix the
implementation contract before new writes. Completion level: not runtime-facing.
No RED: this task changes design/evidence only. If misclassified, public numeric
request/reference regressions and current/legacy reconciliation tests would
observe a runtime difference; no runtime file is modified here.

Acceptance map:
- Grammar, TTS request/state/provenance, legacy/current source ownership and
  binding/readiness consumers: [inventory](../contract-inventory.md#existing-public-surfaces-and-consumers).
- Exact plan/choice/evidence/correction/pacing versions and transport decisions:
  [versions](../contract-inventory.md#version-allocation-and-frozen-compatibility),
  [operations](../contract-inventory.md#phase-2-transport-and-side-effect-contract).
- Sibling ownership and dependencies:
  [disposition](../contract-inventory.md#integration-and-dependency-disposition),
  cross-checked sibling proposal coordination note and project active PIL blocks.
- Task-order conflict and concrete proposed correction:
  [pending decision](../contract-inventory.md#task-order-issue-and-proposed-correction).

Public runtime surfaces changed: none. New execution tests: none. New dependency:
none. Verification:
- `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts tests/29_add-natural-scene-pauses/pacing-lexical-equivalence.test.ts --maxWorkers=2` → PASS, 3 files / 44 tests. Existing compatibility baseline only, not numeric enhancement acceptance.
- `openspec validate resolve-numeric-acoustic-references --strict` → PASS.
- `git diff --check` → PASS.
- Manual source cross-check of the named public symbols, current version constants,
  provider request, client request helper and sibling ownership note → complete.

Ledger delta: ICL-1/2/4/5 and PIL-45/49/54 → In progress for the completed
inventory; runtime implementation and proof remain with the exact task owners
above. ICL-3/6 and PIL-48/55 remain Open. Project counts now 4 Open / 3 In
progress / 3 Deferred / 45 Closed; local 2 Open / 4 In progress. No record closed
or deferred. Existing caption archive/history unchanged.

Task 1.1 complete. Execution pauses before 1.2 pending the explicit task-order
correction decision linked above. This is an issue pause, not a section/phase
handoff or implementation completion.

## Task-order correction approval

The user replied `i approve` on 2026-10-27 to the concrete correction in the inventory. Task IDs/counts, scenarios and phase boundaries stay unchanged. Section 1 owns passing current-behavior characterization and executable acceptance data; Section 2 owns public RED–GREEN behavior implementation. This approval resolves the task 1.1 issue pause.

## Task 1.2

Classification: verification — approved current-behavior characterization through
existing public interfaces. Completion level: not runtime-facing (no runtime change).
RED skipped because this task documents the present bug, not its implementation;
if incorrectly treated as final acceptance, the explicitly required task 2.2–2.3
public acceptance assertions would fail. The diagnostic suite must be replaced
when desired resolution/review behavior is introduced, not preserved as policy.

Proof: `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/reference-characterization.test.ts --maxWorkers=2`
→ PASS, 1 file / 3 tests.

Scenarios: algorithm-3 approved twelve/measured 12, digit-only 12/12 and
1989/1989 all reach semantic boundaries; context construction rejects the literal
numeric reference and expected-reference lookup independently returns the digits.
Deep before/after comparison preserves effective captions, raw text/confidence/IDs/
timing, input audio identities and all fixture inputs. This uses synthetic timing
and no WAV/model/provider; it establishes neither real audio quality nor synthesis
provenance. Desired twelve/12 and saved-authority references belong to 2.2–2.3;
digit-only synthesis/default and historical review distinctions also belong to
2.5–2.7.

Ledger delta: none — existing ICL-1/2 own the characterized gap and remain In
progress; no new runtime dependency or surface was added. Task 1.2 complete.

## Task 1.3

Classification: contract — executable acceptance data and its type/integrity
checks only. Completion level: not runtime-facing. RED skipped because no parser,
resolver or runtime behavior is introduced; manufacturing RED would only test
data construction. If misclassified, the owning Section 2 public behavior suites
and the build would fail. Data-integrity checks alone do not establish acceptance.

Changed artifacts:
- `tests/32_resolve-numeric-acoustic-references/numeric-acceptance-matrix.ts`: typed
  original UTF-16 ranges and exact string semantics, both-direction correspondence
  for cardinal/ordinal/year/decimal/percentage/money/date/digits; unsupported syntax
  and semantic conflicts, synthesis-versus-historical policies, repeated occurrence
  ranges and independent source/cut/legacy authority cases.
- `tests/32_resolve-numeric-acoustic-references/acceptance-matrix-contract.test.ts`:
  unique IDs, exact source slices, reversible correspondence, all family coverage,
  string-valued meanings, explicit rejection reasons, bounded alternatives, required
  interpretation without a default, repeated UTF-16 ranges and authority coverage.

Verification:
- Baseline `npm run build` before contract edits → PASS.
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references --maxWorkers=2`
  → PASS, 2 files / 8 tests (5 data-contract tests, 3 diagnostic characterizations).
- `npm run build` after contract edits → PASS.
- `openspec validate resolve-numeric-acoustic-references --strict` → PASS.
- `git diff --check` → PASS.

An optional `tsx -e` corpus-count report failed before application execution
because its IPC socket was denied by the sandbox (`listen EPERM` in `/tmp/tsx-1000`).
It is not required proof and was abandoned; no numeric count is inferred from it.
The required Vitest data checks and build completed successfully.

Ledger delta: existing ICL-2/4 acceptance inventory progressed, no status change,
closure or new dependency. Actual parser/resolver/candidate behavior remains owned
by Section 2. Task 1.3 complete.

## Section 1 boundary assessment

Progress: 3/30 overall, 3/11 in Phase 1. Section 1 complete; Section 2 has not
started. User-approved correction preserves all task IDs and phase boundaries.

Current session has loaded complete change specs/design, ledger/schema protocols,
legacy/current caption and acoustic contracts and the new corpus. No platform
context meter is available; no percentage is asserted. Next section has eight
tasks covering parser, resolver, legacy/current wiring, table-wide compatibility,
reading generation, mapped plans and empirical pinned-worker candidate evaluation,
followed by full tests/build. It has substantially more runtime and empirical
risk than Section 1.

Recommendation: write a mid-phase handoff and resume in a fresh session. The
contract inventory, approval and task evidence are durable; exact next task is
2.1, test directory and build command are fixed, and all runtime obligations
retain named owners. Reorientation cost is modest relative to the next section's
workload. The user chose `ok create the handoff`; the handoff verification below
records this choice and replaces the pending checkpoint.

## Section 1 handoff verification

User choice: `ok create the handoff`, 2026-10-27. Write the incomplete Phase 1
handoff and stop before classifying or implementing task 2.1.

Fresh checks:
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references --maxWorkers=2`
  → PASS, 2 files / 8 tests. Diagnostic/data-contract evidence only.
- `openspec validate resolve-numeric-acoustic-references --strict` → PASS.
- `git diff --check` → PASS.
- Targeted Python ledger reconciliation → PASS: all 55 unique index IDs counted;
  linked PIL-45/49/48/54/55 index, active block and local statuses agree; archive
  exists. The first audit script's multiline header matcher was corrected before
  the successful audit; no ledger status changed to address that script error.
- Python pre-promotion audit → PASS: 57 file/anchor links, single incomplete-phase
  marker pair, exact branch, 3 checked / 27 pending tasks, next task 2.1 and build
  continuity verified; temporary sibling atomically promoted to `handoff.md`.
- After promotion, strict OpenSpec validation and `git diff --check` → PASS.

Project counts: 4 Open / 3 In progress / 3 Deferred / 45 Closed. Local counts:
2 Open / 4 In progress. No Closed/Deferred transitions. No unrelated Deferred
record is relied on: PIL-6 is agent handoff wiring, PIL-36 video intake and PIL-37
source screenshot intake, all outside this numeric scope.

Build continuity: `npm run build`, selected in the approved interface/scope and
passed before and after task 1.3's contract changes. No code changed since that
pass. This handoff is not the Phase 1 full-suite/build/integration gate; task 2.8
still owns that gate. No runtime production file, WAV, raw timing, operator
project or historical package was changed. No smoke server/artifact cleanup is
pending. There was no prior handoff to archive.

## Superseded Section 1 handoff

Historical incomplete-phase checkpoint, superseded by the verified Phase 1 gate.
Original base directory was the change root; links below were adjusted on relocation.

<!-- HISTORICAL-MID-PHASE-HANDOFF:1 -->
# Phase 1 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` / `resolve-numeric-acoustic-references`
**Trigger:** Section 1 completed; recommended fresh-session handoff for Section 2's substantial implementation/empirical workload; user chose `ok create the handoff`.
**Boundary assessment:** Existing contracts, ledger and acceptance data are durable; eight implementation/evaluation tasks remain in this phase. No context percentage is asserted. [Detailed assessment](phase-1.md#section-1-boundary-assessment).
**Progress:** 3/30 overall; Phase 1: 3/11; Phase 1 of 3 remains incomplete.
**Completed section:** 1. Contract inventory and failing regressions (approved correction: green characterization and acceptance data).
**Next section:** 2. Numeric normalization and complete group resolution.
**Last completed task:** 1.3 — executable acceptance data and data-contract checks.
**Next task:** 2.1 — implement one complete-expression semantic parser shared with existing lexical authority, preserving original ranges/meaning, protected edges and precise unsupported recovery.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`
**Build check:** `npm run build`; [selection](phase-1.md#approved-interface-and-scope), [passing proof](phase-1.md#task-13). Retain this command at the Phase 1 gate.

**Focused verification:**
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references --maxWorkers=2` → 2 files / 8 tests passed.
- `openspec validate resolve-numeric-acoustic-references --strict` → passed.
- `git diff --check` → passed.
- On resume, cross-check these claims and rerun the focused selection before editing.

**RED/GREEN evidence since previous handoff:**
- No previous handoff; no runtime behavior implemented and no behavior RED claimed.
- 1.1: design inventory; existing compatibility baseline 3 files / 44 tests passed.
- 1.2: three passing characterizations reproduce the current public numeric reference gap while preserving inputs.
- 1.3: five passing acceptance-data checks; build passed. These are not parser/resolver acceptance.
- [Task evidence](phase-1.md#task-11), [characterization](phase-1.md#task-12), [matrix](phase-1.md#task-13).

**Changed public surfaces and carried decisions:**
- No production export, registration, schema implementation or runtime behavior changed.
- `tests/32_resolve-numeric-acoustic-references/reference-characterization.test.ts` reproduces algorithm-3 twelve/12, 12/12 and 1989/1989: contexts reject digit references while expected lookup returns digits. Replace diagnostic failure expectations when tasks 2.2–2.3 implement acceptance; do not preserve the bug as policy.
- `tests/32_resolve-numeric-acoustic-references/numeric-acceptance-matrix.ts` exports correspondence/rejection/policy/ownership/authority datasets. They are acceptance inputs, not normalized parser output or acoustic proof.
- Phase 1 interface approach remains approved; reuse it unless materially changed. The user separately approved the task-order correction: Section 1 stays green; each owning Section 2 behavior family starts with meaningful public RED and reaches GREEN within its task. [Approval](phase-1.md#task-order-correction-approval).
- Parser, plan composition and reference-group seams are specified in the inventory. Preserve display text, raw measurements, complete original IDs/support, recognition-only removals and all cut thresholds. Both request and expected lookup must consume one group result.
- Version allocations: numeric/reference/candidate policy v1; numeric document/plan/decision schema 1; narration schema 3; reconciliation schema 3/algorithm 4; acoustic evidence schema 2/algorithm 3; pacing schema/algorithm 3. These are design allocations, not formats already implemented. Legacy reads remain frozen; explicit refresh/generation writes successors. Full contracts and compatibility rules are Required context below.
- New-synthesis defaults are intent, never historical evidence. Historical candidates require task 2.7's empirical policy; unsupported automatic families stay review-required. Choice/plan/counterpart conflicts block. Pronunciation never establishes a safe cut.
- Persistence, provider atomicity, startup, JSON DELETE and binary preview, service/HTTP/client/UI and readiness wiring remain Phase 2; real production/browser/audio acceptance remains Phase 3.

**Required context:**
- [Tasks and phase plan](../tasks.md): complete; exact scope, approved task correction and next task.
- [Contract inventory](../contract-inventory.md): complete; pure interfaces, exact version allocations, transport/error/source contracts, consumers and sibling ownership. These contracts constrain new writes.
- [Numeric normalization spec](../specs/numeric-speech-normalization/spec.md): complete; families, limits, interpretation, planning and historical resolution invariants.
- [Narration spec](../specs/narration-subtitle-pipeline/spec.md): complete; legacy/current correspondence and synthesis/display separation.
- [Timeline spec](../specs/production-timeline/spec.md): complete; group ownership, reference/evidence/cache/freshness and cut safeguards.
- [Shell spec](../specs/local-frontend-backend-shell/spec.md): complete; future reachable typed recovery and pronunciation lifecycle.
- [Design](../design.md), [proposal](../proposal.md), [dependency/configuration audit](../planning-audit.md): complete; intended behavior, phase ownership, empirical-policy limitations and setup owners.
- [Change ledger](../integration-ledger.md): all six records; [project active index](../../../../planning/integration-ledger.md) and relevant PIL-45/48/49/54/55 records. Archive exists at [project archive](../../../../planning/integration-ledger-closed.md); no wholesale archive read is needed.
- All three files in `tests/32_resolve-numeric-acoustic-references/`: current diagnostics, typed acceptance data and integrity tests. Inspect the actual production seams named in the inventory before implementing.

**Supporting evidence:**
- [Approved phase/interface](phase-1.md#approved-interface-and-scope) and [approved task correction](phase-1.md#task-order-correction-approval).
- [Task 1.1](phase-1.md#task-11), [task 1.2](phase-1.md#task-12), [task 1.3](phase-1.md#task-13).
- [Boundary assessment](phase-1.md#section-1-boundary-assessment) and [handoff verification](phase-1.md#section-1-handoff-verification).

**Integration ledger state:** Project: 4 Open / 3 In progress / 3 Deferred / 45 Closed (55 index IDs); local: 2 Open / 4 In progress. ICL-1/2/4/5 In progress; ICL-3/6 Open. PIL-45/49/54 In progress; PIL-48/55 Open; reciprocal statuses verified. No record closed/deferred. Unrelated Deferred PIL-6/36/37 are outside scope and not consumed.
**Unresolved obligations:**
- ICL-1/PIL-45: parser/resolver/candidate work 2.1–2.7; runtime evidence/freshness 3.1–3.2 and Phase 3. Sibling contextual cut acceptance remains independent.
- ICL-2/PIL-49: complete current/legacy groups, removals and no internal cuts 2.1–2.6; downstream publication 3.2/3.6 and Phase 3.
- ICL-4: family extension docs and empirical candidate/setup proof 2.4–2.8, 4.4 and 5.3–5.4. No automatic family is empirically qualified yet.
- ICL-5/PIL-54: deterministic readings/pure plans 2.5–2.6; actual synthesis/atomic provenance/correspondence 3.4–3.6; real provider proof 5.5.
- ICL-3/PIL-48: actual-source persisted diagnostics/mounted recovery 4.1–4.7 and Phase 3; sibling owns general cut review.
- ICL-6/PIL-55: read/set/revoke/preview persistence and startup/transport/UI reachability 4.2–4.7, 5.6.
- Full Phase 1 suite/build/integration/dependency/public-surface gate remains task 2.8; this handoff supplies focused checks only.

**Resume:** Clear context, then run `$openspec-apply-change resolve-numeric-acoustic-references` (or `/opsx:apply resolve-numeric-acoustic-references`). Resume incomplete Phase 1 at task 2.1 after the prescribed cross-check and focused rerun.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:1 -->

## Superseded Phase 1 handoff at Phase 2 task checkpoint

Historical completed-phase checkpoint, superseded by the user-requested Phase 2 task pause.

<!-- HISTORICAL-PHASE-HANDOFF:1 -->
# Phase 1 Handoff — Sections 1–2 complete

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` / `resolve-numeric-acoustic-references`
**Progress:** 11/30 overall; Phase 1: 11/11; Phase 1 of 3 complete.
**Gate:** 391 files / 2611 tests passed, 6 files / 8 opt-in tests skipped; post-suite build passed. [Exact current proof and limitations](../evidence/phase-1.md#phase-gate).
**Build check:** `npm run build` (carried approved command, run after the final suite).
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.

**Decisions carried forward:**
- Shared `english-numeric-speech-v1` parser owns exact complete semantics and bounded English readings. User approved separate 64 UTF-16 notation / 512 spoken-expression limits; integer maximum 999999999999, six fractional digits and eight-reading cap remain. [Approval](../evidence/phase-1.md#expression-limit-correction-approval).
- Original UTF-16/token ranges and complete measured IDs/outer support remain indivisible. Default lexical matching remains frozen for recorded reconciliation; explicit new-policy matching and acoustic grouping use the shared parser. Preserve raw/confidence/audio/caption identities, removals, missing articles and all acoustic/PCM/crop/frame cut limits.
- Both `createSpeechEdgeContexts` and `sceneSpeechEdgeReference` now use `resolveTimelineAcousticReferenceGroups`. Structured actual-source issues exist at that boundary; provider persistence/stage projection still needs 4.1. `ProductionTimelineCurrentInputs.numericSpeechAuthorities` and `.numericSpeechCandidateEvidence` are normalized optional injected handoffs, not runtime storage readers or disk schemas.
- Pure `composeNumericSpeechPlan` / `validateNumericReading` bind exact intent, script/document/choice snapshots and original versus spoken maps. They perform no synthesis, recognition, persistence or independent audio verification. Normal narration still sends `segment.text`; 3.4–3.5 must wire exact spoken requests and atomic verified audio provenance.
- Candidate policy `numeric-lexical-candidates-v1` freezes mean >= .95, every character >= .8, competitor separation >= .1, crop spread <= .04 seconds for .1/.18 crops. **No automatic family is qualified.** Real historical 12 had highest TWELVE means but failed minimum-character/crop criteria; all eight families remain review-required. No selected-success result or score/default fallback exists. [Empirical evidence](../evidence/phase-1.md#task-27), [durable scores](../evidence/numeric-candidate-evaluation.json).
- Allocated production successors remain narration schema 3, reconciliation schema 3/algorithm 4, acoustic schema 2/algorithm 3, pacing schema/algorithm 3. None has a new runtime writer yet. Plan schema 1 is implemented as pure intent only. Preserve historical readers and explicit-successor rules from the inventory.
- At Phase 2's interface checkpoint, settle bounded public/persisted expression-ID representation before 3.1/4.2/4.6: current internal IDs encode complete source text, so direct preview URL transport can exceed bounds. ICL-6/PIL-55 owns this. No new ID format was silently adopted.

**Patterns established:**
- One numeric authority; no consumer-specific grammar, project/value exception, default-as-history, changed semantic override or invented internal timing.
- Public behavior work uses RED–GREEN within the owning task. Tests 1.2–1.3 were baseline/data only; old numeric failure expectations have now been replaced with acceptance. Task 2.8's year-cue audit repair has its own public RED and is included in the green full gate.
- Input plan/choice/candidate objects are normalized trusted-reader boundaries. Phase 2 must validate real schema/source/model/audio identities, commit-time revisions and current-readiness hashes rather than passing arbitrary client assertions into pure consumers.
- Keep proof in phase evidence, current obligations compact in ledgers, and handoffs resumable. Full discriminants/fields and non-self-enforcing obligations are mandatory context in the public contract audit.

**Approved contract sketches used by later phases:**
- [Public contract audit](../phase-1-public-contract-audit.md): complete implemented unions/statuses, functions, exact fields/policies, version staging, preservation and runtime owners.
- [Contract inventory](../contract-inventory.md): exact allocated production versions and typed read/set/revoke/preview operations, JSON DELETE/binary preview, error/revision/containment and transaction ownership.
- New Phase 2 interface approval is required before implementation; the earlier approval covers Phase 1 only. Include the public-ID decision and all persistence/provider/transport seams in that checkpoint.

**Design divergence:** Only the approved split length limits amend the design. Empty automatic eligibility and exact-precision monetary wording follow its conservative policy. No persistence/UI/ready-plan capability is claimed from this boundary phase.

**Next phase covers:** Sections 3–4, 13 tasks — narration/evidence/provenance/freshness plus reachable pronunciation lifecycle. Next task **3.1**: bind numeric/reference/candidate policy, wording/provenance, revisions and original group ownership into evidence/context and correction validation. Task 3.3's Phase 2 full gate must run after Section 4 wiring, as the plan requires.

**Focused checks for next phase:**
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts --maxWorkers=2` — parser/readings/plans/reference/candidate/current/legacy/accent/bundle boundaries.
- `openspec validate resolve-numeric-acoustic-references --strict` and `git diff --check`.

**Required context:**
- [Task artifact/phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md), [planning audit](../planning-audit.md): complete phase scope and ownership.
- [Numeric spec](../specs/numeric-speech-normalization/spec.md), [narration spec](../specs/narration-subtitle-pipeline/spec.md), [timeline spec](../specs/production-timeline/spec.md), [shell spec](../specs/local-frontend-backend-shell/spec.md): complete capabilities before using them.
- [Public contract audit](../phase-1-public-contract-audit.md) and [inventory](../contract-inventory.md): complete; all current contracts, future allocations and pending ID seam.
- Current public modules: `src/shared/numeric-speech.ts`, `speech-lexical-spans.ts`, `speech-lexical-equivalence.ts`; `src/narration/numeric-speech-plan.ts`; `src/timeline/numeric-acoustic-references.ts`, `numeric-candidate-policy.ts`, `timeline-acoustic-reference-groups.ts`, `speech-edge-contexts.ts`, `scene-acoustic-boundaries.ts`, `timeline-input-reader.ts`. Inspect actual implementation/types before consuming or versioning them.
- All files in `tests/32_resolve-numeric-acoustic-references/` and [developer policy](../../../../docs/numeric-speech.md): matrix, public proof and reproducible empirical probe.
- [Change ledger](../integration-ledger.md); [project active index](../../../../planning/integration-ledger.md) and relevant PIL-45/48/49/54/55 blocks. [Archive](../../../../planning/integration-ledger-closed.md) exists; no wholesale archive read needed.

**Supporting evidence:**
- [Approved phase/interface](../evidence/phase-1.md#approved-interface-and-scope), [task-order correction](../evidence/phase-1.md#task-order-correction-approval), [length correction](../evidence/phase-1.md#expression-limit-correction-approval).
- [Parser](../evidence/phase-1.md#task-21), [resolver](../evidence/phase-1.md#task-22), [consumer wiring](../evidence/phase-1.md#task-23), [compatibility](../evidence/phase-1.md#task-24), [readings](../evidence/phase-1.md#task-25), [plans/custom semantics](../evidence/phase-1.md#task-26), [candidate empirical policy](../evidence/phase-1.md#task-27).
- [Current full gate](../evidence/phase-1.md#phase-gate), [superseded Section 1 handoff](../evidence/phase-1.md#superseded-section-1-handoff). Earlier failed/aborted runs are historical and do not replace the current gate.

**Integration closure status:** Project: 4 Open / 3 In progress / 3 Deferred / 45 Closed (55 index IDs). Local: 2 Open / 4 In progress. No newly Closed/Deferred record. ICL-1/2/4/5 remain boundary-only In progress with exact Phase 2/3 owners; ICL-3/6 remain Open. PIL-45/49/54 In progress; PIL-48/55 Open. [Exact remaining owners](../phase-1-public-contract-audit.md#current-versions-and-deferred-runtime-ownership). Unrelated Deferred PIL-6/36/37 are not consumed.

**Preservation/cleanup:** One WAV copied for the lexical probe, original/copy hashes verified and disposable media removed. No original project/raw/editorial/audio/package write, TTS or ASR. No smoke server/browser launched. Existing watch server appended `.dev-server/backend.log`; it was left intact.

**Resume:** Clear context, then run `$openspec-apply-change resolve-numeric-acoustic-references` (or `/opsx:apply resolve-numeric-acoustic-references`). Resume from this completed Phase 1 boundary, cross-check required contracts/evidence and obtain the Phase 2 interface approval before task 3.1.
<!-- END-HISTORICAL-PHASE-HANDOFF:1 -->
