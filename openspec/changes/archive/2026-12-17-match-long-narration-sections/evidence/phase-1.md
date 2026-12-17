# Phase 1 — Matching and proof

## Approved scope and interfaces

The operator approved the recorded two-phase plan and Phase 1 interface in the apply session. Phase 1 covers Section 1. Its public boundaries are the existing original-evidence matcher and the script timing generation/replay functions. The windowed match returns section-relative correspondence or a localized partition failure distinct from a reviewable wording conflict. An internal module owns seam selection and work limits. A windowed success uses a versioned proof with ordered seams and the existing raw timing, audio, approval and review bindings. Replay recomputes the windowed result. Existing proof versions keep their semantics. No new provider or external dependency is injected. Phase 2 owns runtime publication and Narration recovery (ICL-1) and export/timeline verification (ICL-2).

## Task 1.1

Exploratory baseline. No runtime-facing change. A behavior RED would test an unrelated change here. A mismatch in baseline assumptions fails the existing matcher assertions or the new characterization assertions at the same public boundary. Ledger delta is none because this task establishes evidence and adds no wiring or dependency.

- The saved Book of Enoch `speech-caption-failure.json` records `caption-correspondence-unresolved` for `script-timeline`, the correspondence budget reason, and approved tokens `[0, 2904)`. Publication records the same failure. The diagnostic covered all 2,868 original word identities across 384 phrases and 914.176 seconds. It gives no evidence that the section's wording fails correspondence. The saved acceptance is for `script-context` at `[120, 121)` and matches both the current script approval ID and the raw timing hash in the diagnostic.
- Source bindings from the diagnostic and original timing: raw timing `sha256:7ee7ebcfb003118a305bb07e57dac805128495546aeaa8946d8a5bb5e80064fb`, approved text `sha256:1a6d452c97d4d829d6bb35827aa6cc1045a01551b59d2d8a1885dfc6da9553d1`, and Timeline audio `sha256:ff71518411cc0fa19ae616f60353107ff5c022af3bc2b282d4d3d0d6fcb9ae85`. Read-only inspection used the stored diagnostic and alignment. The runtime replay is task 3.2.
- A read-only `./node_modules/.bin/tsx -e` check using `pacingLexicalTokens` under `NUMERIC_SPEECH_POLICY` counted 2,904 approved and 2,893 observed tokens from the diagnostic and `speech-alignment-raw.json`. `(2904 + 1) * (2893 + 1)` gives 8,407,070 entries against the 2,000,000-entry cap. The first invocation was blocked before executing by the sandbox's IPC socket restriction. The approved elevated rerun returned those counts.
- `./node_modules/.bin/vitest run tests/44_match-long-narration-sections/baseline.test.ts tests/31_reconcile-anchored-caption-spans/anchored-correspondence.test.ts --maxWorkers=2` passed 33 tests across 2 files. The deterministic unique and repetitive fixtures each contain 1,500 approved and observed lexical tokens (2,253,001 grid entries), both reproducing the guard. The short fixtures pin one original-measurement replacement and a separate protected wording conflict at its original offsets.

## Task 1.2

Behavior and boundary implementation at `matchAnchoredCaptionCorrespondence`. Tasks 2.1, 2.2 and 3.2 own default-runtime reachability, operator recovery and the isolated project replay. No new external dependency or configuration was added.

- RED: `./node_modules/.bin/vitest run tests/44_match-long-narration-sections/windowed-matching.test.ts --maxWorkers=2` initially failed 5 of 7 public cases. The legacy grid guard blocked valid long matching and masked the intended partition diagnostics.
- GREEN: `./node_modules/.bin/vitest run tests/44_match-long-narration-sections tests/31_reconcile-anchored-caption-spans/anchored-correspondence.test.ts tests/31_reconcile-anchored-caption-spans/article-support.test.ts tests/31_reconcile-anchored-caption-spans/bundled-substitution.test.ts tests/38_recover-caption-sentence-boundaries/sentence-breaks.test.ts tests/32_resolve-numeric-acoustic-references/numeric-correspondence.test.ts --maxWorkers=2` passed 239 tests across 7 files. The long fixtures verify ordered coverage, stable repeated-context diagnostics, contradictory order, missing timing, cross-seam correction context, complete reviewed/numeric groups, whole-section ambiguity, a per-window grid bound and both candidate and aggregate work limits. The legacy short path retains its existing corpus results. `npm run build` passed after fixing a shadowed section-bound variable reported by TypeScript.
- Observed at the matcher boundary using `node --import tsx --input-type=module -e` with `longSection()` and `windowed: true`: seams at approved/measured tokens 600 and 1,200, peak grid 361,201, sum 813,003, about 48 ms elapsed for that run. Limits are 12,000 lexical tokens per sequence, 512 Ki UTF-16 code units per text side, 2,000,000 cells per grid, 8,000,000 aggregate grid cells, and 8,000,000 charged context-work units. Candidate discovery indexes fixed-width 16-token contexts in both full sequences and requires the matched pairs to retain measured support across each seam. One bounded excerpt covers at most 24 lexical tokens per side.
- ICL-1/PIL-86 is in progress with boundary proof. Reassembly and replay remain with task 1.3. Runtime wiring and operator acceptance remain with Phase 2.
- Extra integration check: a broader sandboxed selection had 382 passing, 2 skipped and 2 package fixture failures when the existing visual-producer subprocess returned empty stdout. Both failed cases passed in the approved host rerun, `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/span-package.test.ts --maxWorkers=2` (2 passed). Run the phase suite in the normal host environment so those subprocesses and the loopback tests can run.

## Task 1.3

Behavior and boundary implementation at `reconcileScriptSpeechTiming` and `resolveReconciledSpeechTiming`. Task 2.1 owns selecting windowed generation in the default timing service. Tasks 3.1 and 3.3 own exports, timeline and compatibility acceptance. ICL-2/PIL-87 is in progress with replay proof. No added external dependency or configuration.

- RED: `./node_modules/.bin/vitest run tests/44_match-long-narration-sections/windowed-replay.test.ts --maxWorkers=2` initially failed 10 of 11 cases because the producer and reader lacked windowed proof. The focused `-t 'genuine localized wording review'` follow-up exposed acceptance of a changed script-approval binding. The windowed proof now binds the applied review identity and source, and replay checks that binding.
- GREEN: `./node_modules/.bin/vitest run tests/44_match-long-narration-sections tests/31_reconcile-anchored-caption-spans/versioned-contract.test.ts tests/31_reconcile-anchored-caption-spans/effective-spans.test.ts tests/31_reconcile-anchored-caption-spans/anchored-correspondence.test.ts tests/32_resolve-numeric-acoustic-references/numeric-correspondence.test.ts tests/38_recover-caption-sentence-boundaries/sentence-break-replay.test.ts --maxWorkers=2` passed 287 tests across 8 files. The tests cover one complete effective original segment in raw order, exact times and token positions, retained removal evidence, numeric and nonnumeric restart replay, tampered seams/policy, duplicate or omitted evidence, changed audio or approved text, and missing or stale wording reviews. The legacy specs exercise historical policy, original spans, numeric correspondence and sentence-break semantics.
- `npm run build`, `openspec validate match-long-narration-sections --strict` and `git diff --check` passed. The build caught two unsafe union accesses during implementation. Both were narrowed before verification.
- The persisted policy is the nested `windowedCorrespondence` envelope (`schemaVersion: 1`) on existing anchored and numeric reconciliation envelopes. Each section carries `segmentId`, `policy: "unique-original-context-v1"`, ordered `seams` (`approved`, `observed` positions), `largestGrid`, `totalGrid`, and `wordingReviewHash` when a saved review supplied authority. Replay derives those fields and the entire reconciled result from source. Under-budget and legacy replay preserve the previous envelope. `partitionFailure` only marks partition failures and has the values `unsupported-boundary`, `conflicting-order` and `work-limit`.

## Phase gate

- The operator reported `npm test -- --maxWorkers=2` and the subsequent `npm run build` passed. Test counts were not supplied. The agent confirmed the recorded branch, HEAD and source/test digest and reran `openspec validate match-long-narration-sections --strict` and `git diff --check`, both successful. OpenSpec reports 3 of 8 tasks complete, all from Phase 1.
- Workspace `/home/miika/GitHub/video_creator`, HEAD `755d3d83d2970a2bd7cbd9e1246cf7a7d7be4543`. Digest of modified and untracked source/test inputs `901aad21b25a2438c14478a381ee98462b6146863bc61d1eae11bb395af4fcf7`, from `git ls-files --modified --others --exclude-standard -- src tests test scripts runtime package.json package-lock.json vitest.config.ts | sort -u | xargs -r sha256sum | sha256sum`.
- The host environment uses Node 22 and installed repository dependencies and must allow existing loopback tests and subprocesses. The default suite requires no additional environment settings for this change.

### Public surfaces and integration audit

- [Original correspondence matcher](../../../../src/narration/anchored-caption-correspondence.ts#L43) takes `windowed?: boolean`. Its result statuses are `matched` and `blocked`. An over-budget match with the flag carries `windowProof`. A window selection or verification failure carries `partitionFailure` with the complete value set `unsupported-boundary`, `conflicting-order`, `work-limit`. Genuine wording and sentence-break diagnostics retain their existing fields and eligibility rules. Phase 2 must preserve this distinction when projecting issues and recovery actions. Partition failures provide no listening-confirmation authority.
- [Window proof and work limits](../../../../src/narration/caption-correspondence-windows.ts#L6) use `policy: "unique-original-context-v1"`, ordered `seams` of `{ approved, observed }` in section-relative lexical token positions, `largestGrid`, and `totalGrid`. The two-million-cell per-window guard is unchanged. Candidate witnesses use eight tokens per side, unique in both complete sequences, with distinct and ordered measured words. Whole-section correspondence and eligibility checks use original coordinates and source context across window edges. Phase 1 rejects an unverified partition without retrying unchecked seams. The design allows localized blocking when a safe partition cannot be proven. Phase 2 still needs to prove the policy against the actual project and downstream consumers.
- [Timing contract](../../../../src/narration/index.ts#L330) keeps outer schema/algorithm versions `(2, 3)` and `(3, 4)` for anchored and numeric proof. `windowedCorrespondence` is an optional nested proof with `schemaVersion: 1` and ordered `sections`. Each section adds its `segmentId` and optional `wordingReviewHash` to the window proof. [Generation and replay](../../../../src/narration/script-word-reconciliation.ts#L35) return `resolved` or `blocked`. Explicit generation opts in with `reconcileScriptSpeechTiming(input, { windowed: true })`. Persisted replay enables window matching from the validated marker and requires equality with regeneration from original inputs. Historical proofs replay under the frozen dispatch and under-budget generation retains its existing shape. Preserve immutable raw timing, source and review bindings, and separate publication freshness from replay validity.
- [Production speech timing](../../../../src/narration/production-speech-timing-service.ts#L166) owns fresh/cached generation and current replay, and [numeric speech runtime](../../../../src/narration/numeric-speech-runtime.ts#L98) has a direct anchored support call. Phase 1 provides boundary implementation and leaves runtime reachability to Task 2.1. No startup or registration, routes, UI, providers, environment keys, ports, credentials, install steps, or build/runtime configuration were changed. The reassembly, history, numeric, and sentence-break proof is scoped to the boundaries in Tasks 1.2 and 1.3.
- The declared blocker audit found no blocking change or intentionally unexposed prerequisite capability. The closed runtime baselines are [PIL-44, PIL-50, PIL-52, PIL-53 and PIL-85](../../../../planning/integration-ledger-closed.md). This phase reuses the shipped timing/cache/review routes, source-bound evidence and numeric grouping. No new external dependency or configuration was introduced or consumed by the phase implementation. Normal installed repository tooling suffices for verification. No design decision diverged from Section 1. The nested versioned proof and bounded fail-closed partition policy were implementation choices approved within the Phase 1 interface.
- The [project index](../../../../planning/integration-ledger.md) has 87 records, with 82 Closed, 3 Deferred and 2 In progress. The two In progress records match the two [change-local records](../integration-ledger.md), both by identifier and status, and their evidence resolves to the focused boundary checks. No change record was closed or deferred. ICL-1/PIL-86 carries to Tasks 2.1, 2.2 and 3.2 for publication, operator recovery, and project replay. ICL-2/PIL-87 carries to Tasks 3.1 and 3.3 for export/timeline reachability and regression evidence. Phase 1 tasks enumerate one exploratory baseline and two boundary implementations. Neither asserts default runtime capability.

## Superseded handoff — Phase 1 completed

Historical completed-phase handoff for the Section 1 boundary. Current completion is recorded in [the final gate](phase-2.md#final-gate).

<!-- HISTORICAL-PHASE-HANDOFF:1 -->
### Phase 1 Handoff — Section 1 complete

**Change/schema/branch:** `match-long-narration-sections` / `spec-driven` / `match-long-narration-sections`\
**Progress:** 3/8 · Phase 1: 3/3\
**Gate:** Operator-reported full suite and build passed. Strict OpenSpec validation and whitespace check passed. [Exact commands and proof](#phase-gate)\
**Build check:** `npm run build`\
**Test directory:** `tests/44_match-long-narration-sections/`

#### Decisions carried forward

- `reconcileScriptSpeechTiming(input, { windowed: true })` provides current windowed generation. `resolveReconciledSpeechTiming` verifies persisted window proofs and replays earlier versions with their recorded policy. [Generation and replay](../../../../src/narration/script-word-reconciliation.ts#L35)
- Keep complete source segment coordinates, original word and phrase ownership, measured times and source-bound reviews. A new match only becomes current under existing publication freshness and atomic activation checks. Partition failures stay separate from ordinary wording reviews and missing or stale alignment. [Approved interface](#approved-scope-and-interfaces) · [Exact public contracts and result values](#public-surfaces-and-integration-audit)
- **Design divergence:** None in Section 1. The current proof adds a nested versioned envelope to the existing anchored and numeric outer versions. [Replay contract](#task-13)

#### Next phase

Phase 2 covers Section 2, Runtime publication and Narration recovery, and Section 3, Compatibility and long-project acceptance. Next is Task 2.1, wiring windowed results through normal timing generation, explicit cached refresh and current proof validation under default startup. Preserve source bindings, saved reviews, atomic publication and freshness. Verify no synthesis or recognition on cached refresh and no partial current captions after a failed window.

Focused boundary check for Phase 2: `./node_modules/.bin/vitest run tests/44_match-long-narration-sections tests/31_reconcile-anchored-caption-spans/versioned-contract.test.ts tests/38_recover-caption-sentence-boundaries/sentence-break-replay.test.ts --maxWorkers=2`. It covers matching, review, deterministic replay and version compatibility. Phase 2 adds default-runtime and operator proof.

#### Required context

- [Proposal](../proposal.md), [task plan and checkboxes](../tasks.md), [design decisions](../design.md#decisions), and [integration ledger](../integration-ledger.md).
- Complete [narration-subtitle-pipeline spec](../specs/narration-subtitle-pipeline/spec.md) and [local-frontend-backend-shell spec](../specs/local-frontend-backend-shell/spec.md).
- [Public surfaces and integration audit](#public-surfaces-and-integration-audit). This records exact persisted fields, status values, source invariants and runtime owners. Cross-check the matcher, speech-timing types and reconciliation entry points it links before wiring the runtime.

#### Supporting evidence

- [Task 1.1](#task-11) records the existing Book of Enoch guard and source bindings. [Task 1.2](#task-12) covers bounded matching and scoped failures. [Task 1.3](#task-13) covers coverage and replay. [Phase gate](#phase-gate) records verification and workspace identity.

#### Integration closure status

Project index has 82 Closed, 3 Deferred and 2 In progress. The two change-local records are In progress. [ICL-1 / PIL-86](../integration-ledger.md#icl-1) carries to Tasks 2.1, 2.2 and 3.2 for runtime publication, recovery and project replay. [ICL-2 / PIL-87](../integration-ledger.md#icl-2) carries to Tasks 3.1 and 3.3 for default exports, timeline and compatibility acceptance. No Deferred record applies to this change.

**Resume:** Clear context and run `/opsx:apply match-long-narration-sections`.
<!-- END-HISTORICAL-PHASE-HANDOFF:1 -->
