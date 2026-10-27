# Architecture: Reconcile Anchored Caption Spans

## What This Slice Built

Captions can now use approved script wording when recognition merges, splits or mishears a short passage. For example, recognized “to” can become approved “but a” without shifting later comparisons. Each replacement keeps the original passage's outer timing and recognition evidence. Source exports, paced captions and frozen render inputs carry the same wording and replacement history. Accepted repairs succeed automatically; unresolved passages retain their original location and recovery details across reloads.

## Module Map

Paths are relative to the repository root. The table lists production files introduced or significantly changed, plus the verification tools a reader needs.

| File | Responsibility |
|------|----------------|
| `src/narration/index.ts` | Defines effective units, replacement evidence, versioned policies, conflicts and operator details; does not decide whether a repair is valid. |
| `src/index.ts` | Exports the public narration and pacing contracts. |
| `src/narration/anchored-caption-correspondence.ts` | Matches whole approved sections against original recognition and finds uniquely anchored conflicts; does no storage or caption layout. |
| `src/narration/script-word-reconciliation-v3.ts` | Builds approved text ranges, indivisible replacements, removal records and reproducible proof from correspondence. |
| `src/narration/script-word-reconciliation.ts` | Selects the current producer or historical reader and checks stored decisions against recomputed proof. |
| `src/narration/script-word-reconciliation-v2.ts` | Preserves the previous algorithm's behavior for historical reads; does not adopt v3 span rules. |
| `src/narration/speech-timing.ts` | Validates raw timing and audio bindings and serializes/hashes versioned proof; raw validity alone does not authorize replacements. |
| `src/narration/production-speech-timing-service.ts` | Coordinates fresh alignment or cached refresh, source checks, timing storage and durable conflict results; does not format captions. |
| `src/narration/speech-alignment-adapter.ts` | Validates worker output and retains runtime/model/confidence failures; delegates lexical repair eligibility to reconciliation. |
| `src/narration/caption-formatter.ts` | Allocates captions from measured words or whole effective units using existing readability and timing limits. |
| `src/narration/narration-subtitle-service.ts` | Publishes source JSON/SRT/VTT, correction summaries and caption history using validated effective units. |
| `src/narration/source-caption-publication.ts` | Writes publication members atomically and records pending/failed/complete readiness barriers. |
| `src/narration/narration-state.ts` | Preserves source failure details and validates caption state against current timing and publication evidence. |
| `src/narration/narration-stage.ts` | Projects correction warnings and precise recovery into the existing Narration stage. |
| `src/backend/start.ts` | Constructs shared timing services and implements raw/current/failure/history storage for the default runtime. |
| `src/backend/workflow-projection.ts` | Keeps informational caption repairs out of workflow blockers. |
| `src/shared/shell-contracts.ts` | Carries replacement and conflict details through typed shell responses. |
| `src/frontend/App.tsx` | Displays one inspectable repair summary or original conflict in both Narration views and ignores obsolete mutation responses. |
| `src/timeline/timeline-input-reader.ts` | Defines the separate validated effective-unit input alongside original speech timing. |
| `src/timeline/production-timeline-runtime.ts` | Passes current source readiness and effective units into timeline generation. |
| `src/timeline/effective-caption-support.ts` | Checks that handed-off units agree with recorded source proof; does not establish proof from raw data. |
| `src/timeline/scene-speech-boundaries.ts` | Matches approved scene ranges to original support and rejects boundaries inside indivisible spans. |
| `src/timeline/speech-edge-contexts.ts` | Builds acoustic contexts using whole approved reference groups and original measurement IDs. |
| `src/timeline/scene-acoustic-boundaries.ts` | Validates span-aware references against independent acoustic evidence; does not grant internal span cuts. |
| `src/timeline/scene-pacing-plan.ts` | Defines whole-unit source, derived and production timing alongside existing measured-word timing. |
| `src/timeline/paced-unit-timing.ts` | Maps whole units through the canonical pause map for both publication and validation. |
| `src/timeline/pacing-captions.ts` | Selects effective-unit formatting for v3 while retaining the legacy caption path. |
| `src/timeline/paced-effective-captions.ts` | Formats mapped units within scene and pause boundaries and produces synchronized exports with provenance. |
| `src/timeline/pacing-validation.ts` | Rechecks effective coverage and mapped timing when reading paced outputs. |
| `scripts/verify-anchored-caption-project.ts` | Probes a disposable copy of real project audio through source, pacing and package preparation; does not edit the original project. |
| `docs/narration-runtime.md` | Documents policy bounds, cached refresh, existing runtime setup and distinct recovery actions. |
| `tests/31_reconcile-anchored-caption-spans/` | Contains portable conflict fixtures and source, consumer, operator, package and opt-in render regressions. |

## How It Fits Together

The existing timing route or command calls the shared narration service. Fresh generation runs alignment; `reuse-current` loads source-bound raw alignment without inference. Reconciliation establishes original correspondence, then produces measured-word units and indivisible replacement spans. The shared formatter supplies source JSON/SRT/VTT; publication records current proof and correction details. Timeline readiness passes validated units to semantic and acoustic consumers. Pacing maps whole units around inserted pauses and formats them again. Existing package preparation freezes the current paced captions, which the renderer consumes.

Missing/stale audio or cache, unsupported proof and unresolved correspondence return typed blocked results; readiness can also return stale. Formatting returns failed issues with affected span support, while storage failures leave a blocking publication record across restart. Internal span cuts or failed independent acoustic checks block timeline generation with scene-specific recovery; low-level inconsistent unit handoffs throw and are converted to blocked issues by consumers.

## Entry Points

- `src/narration/production-speech-timing-service.ts :: createProductionSpeechTimingService` — start here for fresh generation, cached refresh, source checks and persistence.
- `src/narration/script-word-reconciliation.ts :: resolveReconciledSpeechTiming` — start here for historical dispatch and validation of stored repair decisions.
- `src/timeline/paced-effective-captions.ts :: formatPacedEffectiveCaptions` — start here for whole-unit mapping, scene constraints and paced exports.

## Key Decisions in Plain Language

- **What:** Establish complete correspondence from original words before applying repairs, with at most four conflict tokens per side and three seconds of support. Require at least four unique contextual anchors within eight neighboring lexical positions per side and bound section work to 2,000,000 grid cells. **Why:** A local recognition error must not shift later comparisons or borrow authority from another correction.
- **What:** Keep replacements indivisible and retain raw text, IDs, confidence and audio unchanged. **Why:** Outer passage timing does not provide independently measured timing for its individual approved words.
- **What:** Write reconciliation schema 2 / algorithm 3, recompute stored proof on read and retain frozen algorithms 1/2. **Why:** New repair rules must not silently reinterpret historical captions. As a documented compatibility choice, the service exposes explicit units as `effectiveCaptionSegments`; its older `effectiveSegments` remains word-shaped, whereas the pure result/envelope uses `effectiveSegments` for explicit units.
- **What:** The approved apply-time extension lets a single missing `a`/`an` with no usable gap share the following exact measured word's whole support, identified by `missingArticleSupport: "following-measured-word-v1"`. **Why:** This narrow accepted exception repairs the real source case without inventing timestamps; absent-marker historical v3 proofs retain strict gap behavior.
- **What:** Share allocation and timing validation across source and paced captions, and retain separate raw-cache, failure and publication records. **Why:** Exports must agree while a failed caption attempt remains recoverable from valid recognition without inference or a false ready state.

## What This Slice Does NOT Own

- Does not change spoken audio, TTS or the alignment engine, provide arbitrary transcript editing, or prove that approved wording was spoken. Accepted corrections include listening guidance without an extra approval gate.
- Does not relax numeric/negation protection, acoustic confidence or PCM cut checks, or create internal word boundaries inside a replacement.
- Does not implement the sibling `improve-acoustic-boundary-recovery` calibration, review operations or new boundary-review UI. The separate numeric-reference rejection of recognized “12” still blocks the real project's pacing/package path; later `resolve-numeric-acoustic-references` work addresses that reference problem.
- Does not introduce routes, credentials, models or package formats, migrate on read, or rewrite approved historical package bytes. Existing timing HTTP/client/command and package lifecycle code carry the new data.

## How to Verify

Run the portable slice suite, including the source → paced → frozen-package path:

```sh
npm test -- tests/31_reconcile-anchored-caption-spans --maxWorkers=2
```

To include actual video rendering, use the existing FFmpeg/FFprobe, HyperFrames and browser setup described in `docs/narration-runtime.md`:

```sh
env VIDEO_CREATOR_CAPTION_RENDER_PROOF=1 ./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/span-render.test.ts --maxWorkers=1
```

The recorded [final gate](evidence/phase-2.md#final-gate) passed 2,027 tests and the TypeScript build; the two opt-in caption renders passed separately. All six real WAVs produced source captions, while their separate numeric acoustic-reference blocker prevented a real-project paced render. Portable ordinary/article render proof and real-media results are retained separately in that evidence.
