# Phase 1 evidence

## Interface approval

The operator replied “approach looks good” to the combined checkpoint. Phase 1 is sections 1–2 (six tasks), with sections 3–4 in Phase 2. Use `tests/38_recover-caption-sentence-boundaries/`.

The existing reconciliation entry points own generation and persisted replay. The matcher uses original timed words for sentence-break evidence and returns an eligible single-break candidate on a blocked conflict. An optional policy marker and source-bound proof cover isolated corrections and replacement spans. Existing timing and refresh paths own recording verification, diagnostics, and publication. Task 2.1 owns runtime publication, task 2.2 owns the automatic downstream proof, and Phase 2 owns the review operation and its downstream proof. No blocking change or new external configuration is declared.

## Task 1.1

Classification: mechanical, test-only baseline. Completion level: not runtime-facing. The task adds a portable regression and safety cases. A behavior RED belongs to the current matcher change in task 1.2. If the baseline assumptions are wrong, the matcher regression or safety matrix fails.

`./node_modules/.bin/vitest run tests/38_recover-caption-sentence-boundaries/sentence-breaks.test.ts --maxWorkers=2` passed (1 file, 7 tests). The split-phrase fixture reproduces the comma/name rejection at the measured sentence envelope through the exported matcher. The matrix preserves the block for repeated context, shared and overlapping measurements, changed numeric value and negation, and a substitution spanning two approved words at an unverified sentence end. Inputs serialize identically after the checks.

During fixture calibration, the full reconciliation entry point resolved the single-word comma/name case by retrying with the legacy spelling projection. The original matcher still rejected the case, and the same retry could mask a break inside a shared measurement. Task 1.2 must verify the current-policy path through the original matcher while preserving frozen legacy replay. This extends no integration obligation beyond ICL-1/PIL-72. The regression remains boundary evidence only.

## Task 1.2

Classification: behavior. Completion level: boundary implementation. Task 1.3 owns policy/replay wiring and task 2.1 owns runtime publication. ICL-1/PIL-72 moves to In progress.

- RED: `./node_modules/.bin/vitest run tests/38_recover-caption-sentence-boundaries/sentence-breaks.test.ts --maxWorkers=2` failed (2 expected missing-behavior failures, 8 passed). The opted-in matcher rejected the comma/name replacement and omitted the single safe review candidate for the sentence-end substitution.
- GREEN: `./node_modules/.bin/vitest run tests/38_recover-caption-sentence-boundaries tests/31_reconcile-anchored-caption-spans/effective-spans.test.ts tests/32_resolve-numeric-acoustic-references/numeric-correspondence.test.ts --maxWorkers=2` passed (3 files, 209 tests). The split-phrase fixture yields a break with original identities and times, touching measurements qualify, and recognizer punctuation keeps the existing supported path. Sentence-end mismatch yields measured candidate evidence without accepting the wording. Repeated placement, competing punctuation, shared/overlapping timing, numeric changes, and negation changes remain blocked.

The exported matcher accepts `inferSentenceBreaks`. Success can carry `inferredSentenceBreaks` on replacement correspondence groups. A block can carry `unverifiedSentenceEnvelope` and an eligible `sentenceBreakCandidate`. Both evidence paths use `CaptionSentenceBreak` (approved break indices, original neighbor IDs and endpoints, original lexical anchors).

## Task 1.3

Classification: behavior. Completion level: boundary implementation. Task 2.1 owns normal subtitle generation/refresh, preview, export, and registered recording evidence. ICL-1/PIL-72 remains In progress.

- RED: `./node_modules/.bin/vitest run tests/38_recover-caption-sentence-boundaries/sentence-break-replay.test.ts --maxWorkers=2` failed in four current-policy cases and passed the earlier-policy read. The numeric isolated correction lacked proof, the span remained blocked, the schema-2 isolated correction kept raw punctuation, and the sentence-end diagnostic omitted the candidate. A subsequent RED proved that a unique break in a shorter sentence was omitted when too little same-sentence context was available for automatic wording correction.
- GREEN: `./node_modules/.bin/vitest run tests/38_recover-caption-sentence-boundaries tests/31_reconcile-anchored-caption-spans/effective-spans.test.ts tests/32_resolve-numeric-acoustic-references/numeric-correspondence.test.ts tests/30_improve-caption-boundary-reconciliation --maxWorkers=2` passed (13 files, 273 tests). Both isolated and span reconciliation replay serialized evidence. Changed approved wording, policy, punctuation index, original identity, anchor order, measured time, recording identity, or raw recognition fails current validation. The historical comma/name correction still replays under its original semantics. Current blocked diagnostics carry the single safe candidate, including when a short sentence lacks automatic wording anchors, and shared timing remains blocked. Tests retain raw segment content.
- `npm run build`, `openspec validate recover-caption-sentence-boundaries --strict`, and `git diff --check` passed.

Explicit generation enables the new matcher rule. Readers enable it only for `sentenceBreakSupport: "original-measured-context-v1"`. Generation writes that marker when a correction or span records `inferredSentenceBreaks`. Replay recomputes the original word/phrase support and compares the full reconciliation together with the existing raw timing and approved wording hashes. The raw timing binds the original recording identity. The previous fallback continues under the historical policy. A current unverified internal break cannot retry using corrected legacy text. The current diagnostic field is `CaptionCorrespondenceConflict.sentenceBreakCandidate`.

### Supplementary regression run

`./node_modules/.bin/vitest run tests/38_recover-caption-sentence-boundaries tests/31_reconcile-anchored-caption-spans tests/32_resolve-numeric-acoustic-references --maxWorkers=2` initially reported a loopback permission error, two package producer empty responses, and a mounted operator transition failure. The rerun with loopback access passed (45 files, 1,188 tests, two opt-in render tests skipped). That run started before the final task 1.3 edits and is supplementary to the focused GREEN above.

## Task 2.1

The operator chose to continue with section 2 in the same session.

Classification: behavior. Completion level: runtime capability. Closing ICL-1/PIL-72 based on the default startup and mounted preview evidence.

- RED: `./node_modules/.bin/vitest run tests/38_recover-caption-sentence-boundaries/automatic-publication.test.tsx --maxWorkers=2` failed in both cases. Default timing published captions, but the stage warnings omitted their evidence for the inferred sentence break.
- GREEN: `./node_modules/.bin/vitest run tests/38_recover-caption-sentence-boundaries tests/31_reconcile-anchored-caption-spans/source-runtime.test.ts --maxWorkers=2` passed (4 files, 24 tests). Default startup, Fastify routes, typed client and mounted Narration preview publish and display the inferred join. Both the schema-2 isolated correction and schema-3 replacement span carry original phrase/word IDs and measured endpoints in preview and source JSON. JSON/SRT/VTT contain the approved name and period. Fresh generation and cached refresh yield equal proofs across restart. Cached refresh and exports make zero additional synthesis or alignment calls, with byte-identical WAV/raw alignment files. The existing source runtime history and failed-write rollback scenarios also pass.

Closure checklist: the existing generation/refresh, preview and export routes reach the production timing/store and registered recording support from the normal startup graph, with deterministic speech adapters injected only at the external boundary. The mounted Narration warning uses the existing details and shows the measured join. Task 1.3 verified the unchanged earlier-policy replay. Current configuration continues to use the documented narration environment and previously supported invalid-audio/cache recovery, exercised by the source-runtime regression. No adapter, external setting or blocking change was added.

## Task 2.2

Classification: verification. Completion level: runtime capability for automatic inference. The public workflow probe checks whether changed caption inputs can accidentally leave the prior package ready or disturb immutable history. No behavior RED or production change was needed. ICL-3/PIL-74 moves to In progress with task 4.2 owning the downstream proof for listening confirmation.

- `node --import tsx /tmp/caption-break-freshness-AzsLqE/probe.mjs` completed with status 0. The probe ran the actual timeline, package request, producer inspection, sealing, import, approval and readiness paths on a disposable default project. It started with approved “Charles Kaysing pointed up to the empty sky. One theory says otherwise.” and an approved structural package. After changing only the fixture's raw recognition to “Cacing … empty sky, one …”, cached refresh and subtitle export succeeded. The prior timeline and package were both blocked, with the timeline requesting coordinated regeneration. After regeneration, the timeline had a new caption identity with a replacement span and the approved name and period. The current package request referenced the regenerated rich captions, and the old request was rejected as stale. The approved successor was executable after restart and its frozen VTT matched the current paced VTT. Eleven predecessor package members, the original package request, earlier paced/source captions, the current WAV, and the cached raw alignment were byte-identical.
- The standalone probe used a temporary module so the production inspection worker could start without inheriting the inline Node module flag. After assertions passed and the disposable project was removed, its lingering Node process was stopped. The local package probe used the existing downstream fixture helpers and loopback inspection. It performed no video render.
- `node --import tsx --input-type=module` with the existing `spanTimelineFixture`, approved “Kaysing pointed to the empty sky.” and observed “Cacing pointed to the empty sky,” verified that the semantic scene join maps to original words `w5` and `w6`. Submitting caption reconciliation as acoustic evidence while supplying a measured quiet interval returned `blocked` with `unsafe-scene-boundary` and an independent-evidence remediation. The caption proof provides no independent cut authority.

No new configuration is involved. The package check exercises the existing default producer/inspection paths and their documented local renderer prerequisites. The listening-confirmation path is covered by ICL-2 and its downstream resweep remains open under ICL-3.

## Task 2.3

Classification: verification. Completion level: not runtime-facing. The focused caption, timeline, acoustic, package, and build checks catch regressions in the implemented surfaces. This task changes no runtime behavior or ledger ownership.

- `./node_modules/.bin/vitest run tests/38_recover-caption-sentence-boundaries tests/30_improve-caption-boundary-reconciliation tests/31_reconcile-anchored-caption-spans tests/13_production-narration-timeline/production-speech-timing-service.test.ts tests/13_production-narration-timeline/timeline-coverage-validation.test.ts tests/32_resolve-numeric-acoustic-references/numeric-correspondence.test.ts tests/32_resolve-numeric-acoustic-references/numeric-caption-publication.test.ts tests/35_improve-acoustic-boundary-recovery/reviewed-readiness.test.ts --maxWorkers=2` passed (36 files, 429 tests, one opt-in render file and its two tests skipped).
- `npm run build`, `openspec validate recover-caption-sentence-boundaries --strict`, and `git diff --check` passed.

### Candidate and provenance for Phase 2

- The current raw-alignment matcher reports an optional `CaptionCorrespondenceConflict.sentenceBreakCandidate` only when there is one eligible original measured join. `approvedTokenIndex` is the index of the first token following the proposed break. `approvedCharacterIndex` is the UTF-16 position of sentence punctuation in the approved segment. `before` and `after` identify the original word, phrase, and corresponding end or start time in seconds. `anchors` records approved and observed lexical positions and original word/phrase identities. Matcher-relative eligibility alone does not establish a verified audio excerpt or an approval.
- Generation enables `inferSentenceBreaks`. A successful inferred correction or span records `inferredSentenceBreaks` and the policy `sentenceBreakSupport: "original-measured-context-v1"`. Persisted replay enables the policy only when the marker is present, uses immutable raw measurements, and compares regenerated source-bound proof. Earlier policy reads remain supported. `CaptionReplacementDetail.inferredSentenceBreaks` exposes the recorded evidence on normal warnings. The matcher’s `unverifiedSentenceEnvelope` blocks a fallback using the legacy spelling projection for a current internal break.
- The Phase 2 save and publication seam must validate current script approval, WAV and raw timing, and the same measured candidate. Build the bounded excerpt from the mismatch and original words on both sides. Retain the existing review/recovery routes and the independent acoustic boundary verifier. Read the complete capability specs, decision 3 in the design, and the task 1.3, 2.1 and 2.2 evidence before implementing the review path.

## Phase 1 full-suite verification record

Status: resolved. The operator reported that the requested tests and build passed. See the [phase gate](#phase-gate).

- Change and branch: `recover-caption-sentence-boundaries`. HEAD: `adc060215167f9a1111989a66e82cbec35eaa3ea`.
- Working directory: `/home/miika/GitHub/video_creator`. Test-affecting working-tree fingerprint: `0c0860c73e4c0c5ef5befbc766ad574d21c17cbba82e3aa6a6c4023368395279` from `git ls-files --modified --others --exclude-standard -z -- src tests | sort -z | xargs -0 sha256sum | sha256sum`.
- Required commands: `npm test -- --maxWorkers=2`, then `npm run build` after the suite passes. Use the existing repository runtime environment with loopback access. No new environment setting is required.
- The branch, HEAD, and source/test fingerprint matched when the operator reported the results.

## Phase gate

- Operator-run `npm test -- --maxWorkers=2` and `npm run build` passed. The operator confirmed pass status without full-suite counts. The focused run was agent-run and is recorded under [task 2.3](#task-23).
- The workspace check matched branch `recover-caption-sentence-boundaries`, HEAD `adc060215167f9a1111989a66e82cbec35eaa3ea`, and the recorded source/test fingerprint. OpenSpec reports 6 of 11 tasks complete, all six in sections 1–2. The phase gate changes only evidence and handoff files.
- Project index: 69 Closed, 3 Deferred, 1 Open, 1 In progress, 0 Not applicable. Change ledger: 1 Closed, 1 Open, 1 In progress. Reciprocal ICL/PIL status and placement checks passed. ICL-1/PIL-72 automatic recovery is closed against [task 2.1](#task-21). ICL-2/PIL-73 owns listening review in Phase 2 tasks 3.1–4.1. ICL-3/PIL-74 has automatic downstream proof in [task 2.2](#task-22), with listening-confirmation downstream proof owned by Phase 2 task 4.2. The three project deferrals concern the agent handoff, video intake, and source screenshot upload. None is consumed here.
- Dependency resweep: no declared blocking change. The automatic path reaches the existing startup, persisted data, export, and downstream interfaces. The review and its downstream use remain assigned to ICL-2/ICL-3. No new runtime configuration, model, command, credential, port, or storage service. Existing pinned Python/Whisper and FFmpeg/FFprobe setup and failure guidance remain in the [narration guide](../../../../docs/narration-runtime.md#clean-machine-setup). Existing renderer prerequisites and actionable failures remain in the [render package guide](../../../../docs/render-package.md). Default startup, provider-free cached refresh, invalid source recovery and the package readiness path were exercised in tasks 2.1–2.3.
- Completion-level audit: tasks 1.2 and 1.3 proved the matching and replay boundaries and delegated runtime publication to completed task 2.1. Task 2.2 proved the automatic recovery path through ready successor and independent acoustic rejection. Phase 2 remains responsible for operator listening confirmation.

### Public surface sweep

- The package barrel exports `CaptionSentenceBreak` from [src/index.ts](../../../../src/index.ts#L958). Both `CaptionCorrespondenceConflict.sentenceBreakCandidate` and `CaptionReplacementDetail.inferredSentenceBreaks` refer to that shape in [src/narration/index.ts](../../../../src/narration/index.ts#L212). Candidate offsets are a following-token index and a UTF-16 punctuation index. The endpoint fields `before.endSeconds` and `after.startSeconds` refer to different original words and use the registered source clock. The verified excerpt must cover the mismatch plus original words on both sides.
- The matcher in [src/narration/anchored-caption-correspondence.ts](../../../../src/narration/anchored-caption-correspondence.ts#L28) retains its `matched` and `blocked` result values. The opt-in `inferSentenceBreaks` is a boolean. `unverifiedSentenceEnvelope` is absent or literal `true`; a blocked result may carry one `sentenceBreakCandidate`. A successful replacement group may carry `inferredSentenceBreaks`. Presenting a candidate leaves the blocker intact, and corrected tokens cannot become independent anchors or acoustic evidence.
- [src/narration/script-word-reconciliation.ts](../../../../src/narration/script-word-reconciliation.ts#L33) retains `resolved` and `blocked` for reconcile/read. Persisted v3 (schema 2) and v4 (schema 3) use the optional marker `sentenceBreakSupport` with exactly one supported value, `original-measured-context-v1`. Its absence preserves the earlier dispatch. Persisted proof lives on `SpeechTimingCorrection.inferredSentenceBreaks` or `AnchoredCaptionReplacement.inferredSentenceBreaks`. Source identity comes from the approved text and raw timing hashes, together with the production timing/store's verified audio binding. Replay derives evidence again from raw measurements. Use the existing publication boundary for any successor. Design divergence: none for Phase 1.
- [src/backend/start.ts](../../../../src/backend/start.ts#L418) wires the production timing adapter and store into the existing narration service, timeline, and package preparation graph. [src/backend/server.ts](../../../../src/backend/server.ts#L624) exposes `GET /api/projects/:projectId/narration/preview`, `POST /api/projects/:projectId/narration/timing` (omitted alignment mode or `generate`, and `reuse-current`), and `POST /api/projects/:projectId/narration/export`. The current playback and save extension points are `GET /api/projects/:projectId/narration/caption-warning-audio/:previewId` and `POST /api/projects/:projectId/narration/caption-wording/:previewId/accept`. [The shell client](../../../../src/frontend/api-client.ts#L434) continues to use those routes. The mounted warning in [src/frontend/App.tsx](../../../../src/frontend/App.tsx#L2181) renders inferred provenance inside the existing correction details.
- The next phase must preserve the existing warning/issue distinction, existing wording and numeric review modes, and the independence of acoustic review. A listening confirmation needs its own typed, source-bound decision and existing cached refresh progression. The details of the new decision and verified excerpt remain for the Phase 2 interface checkpoint.

## Superseded handoff — Phase 1

Historical Phase 1 completion and Phase 2 resume instructions.

<!-- HISTORICAL-PHASE-HANDOFF:1 -->
# Phase 1 handoff — Sections 1–2 complete

**Change / schema / branch**\
`recover-caption-sentence-boundaries` / `spec-driven` / `recover-caption-sentence-boundaries`

**Progress**\
6 of 11 tasks complete. All six Phase 1 tasks are complete.

**Gate**\
Operator-reported full-suite and build pass. Agent-run focused suite passed with 429 tests and 2 opt-in render tests skipped. [Exact commands and audit](phase-1.md#phase-gate)

**Build check**\
`npm run build`

**Test directory**\
`tests/38_recover-caption-sentence-boundaries/`

## Decisions carried forward

- `CaptionCorrespondenceConflict.sentenceBreakCandidate` can carry one proposed break from original measured words. The backend must still verify that one registered WAV excerpt covers the mismatch and both sides of the break before exposing the review action.
- Explicit timing generation and cached refresh enable original measured break inference. Persisted replay uses `sentenceBreakSupport: "original-measured-context-v1"` to replay the same rules. Read earlier policies under their saved semantics. Keep the approved script, verified audio binding, raw recognition and original times authoritative.
- Preserve the existing narration preview, scoped audio, and wording-review entry points. Bind confirmation to the candidate, current script approval, segment, WAV and raw timing, then revalidate on save and apply. Explicit cached refresh publishes the decision. Retain independent scene-cut verification.
- Reuse the production caption successor and freshness paths. The automatic path already verifies history preservation and dependent readiness. Phase 2 must repeat that proof for listening confirmation.

## Approved contract and design

The approved Phase 1 contract covers original measured break evidence, versioned proof and replay, and the existing publication path. The Phase 2 typed decision and verified excerpt require the next interface checkpoint. Phase 1 follows design decisions 1, 2 and 4. [Approved interface](phase-1.md#interface-approval) · [Candidate and proof contract](phase-1.md#candidate-and-provenance-for-phase-2) · [Public surface sweep](phase-1.md#public-surface-sweep)

## Next phase

Sections 3–4 cover confirming wording and sentence break, operator guidance, and final verification.

Task 3.1 exposes one eligible proposed break and a verified excerpt spanning the mismatch and break through the existing stage read and scoped audio operations. Exercise unavailable, stale, and ambiguous passages.

Focused checks for Phase 2 context

- `./node_modules/.bin/vitest run tests/38_recover-caption-sentence-boundaries --maxWorkers=2` verifies matching, candidate/proof replay, and automatic publication.
- `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/span-operator.test.tsx --maxWorkers=2` verifies the existing wording and equivalent-number listening flows through the normal shell.

## Required context

- [Tasks](../tasks.md) and [design decisions 1–4](../design.md#decisions) define the remaining scope and the review/publication contracts.
- [Narration/subtitle spec](../specs/narration-subtitle-pipeline/spec.md) and [local shell spec](../specs/local-frontend-backend-shell/spec.md) define complete relevant capabilities and scenarios.
- [Phase 2 candidate and provenance](phase-1.md#candidate-and-provenance-for-phase-2) and [public surface sweep](phase-1.md#public-surface-sweep) define exact fields, status values, route names, and replay constraints.
- [Change ledger](../integration-ledger.md) and [project index](../../../../planning/integration-ledger.md#record-index) identify the remaining runtime owners.

## Supporting evidence

- [Task 1.3](phase-1.md#task-13) verifies source-bound replay and earlier-policy reads.
- [Task 2.1](phase-1.md#task-21) verifies default timing, cached refresh, preview/reload, JSON/SRT/VTT, and immutable original sources.
- [Task 2.2](phase-1.md#task-22) verifies the automatic downstream successor, immutable history, and independent cut rejection. [Task 2.3](phase-1.md#task-23) records the focused suite and build.

## Integration closure

Project index has 69 Closed, 3 Deferred, 1 Open and 1 In progress. The change has 1 Closed, 1 Open and 1 In progress.

- [ICL-1 / PIL-72](../integration-ledger.md#icl-1) is Closed after the automatic generation, refresh and export proof.
- [ICL-2 / PIL-73](../integration-ledger.md#icl-2) is Open. Phase 2 tasks 3.1–4.1 own the listening review path through cached publication and browser verification.
- [ICL-3 / PIL-74](../integration-ledger.md#icl-3) is In progress. Phase 2 task 4.2 owns listening-confirmation freshness, with automatic propagation already verified.

**Resume**\
Clear context and run `/opsx:apply recover-caption-sentence-boundaries`.
<!-- END-HISTORICAL-PHASE-HANDOFF:1 -->
