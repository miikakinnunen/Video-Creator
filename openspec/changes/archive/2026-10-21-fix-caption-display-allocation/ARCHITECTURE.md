# Architecture: Fix Caption Display Allocation

## What This Slice Built

Production captions can now use bounded display adjustments to fit readable, separated cues around aligned speech, including across narration segment joins. The allocator keeps a complete feasible schedule instead of choosing a locally attractive interval that blocks later words. Audio, aligned words and publication limits remain unchanged. When allocation cannot succeed, the failure survives reload, blocks downstream readiness and gives the operator specific review guidance with an explicit retry option.

## Module Map

Paths are relative to the repository root. The first group contains changed production and documentation files; the second records verification files. The final group identifies existing connections that this slice uses.

| File | Responsibility |
|------|----------------|
| `src/narration/caption-formatter.ts` | Groups words, lays out lines and allocates synchronized display intervals; does not align audio or persist results. |
| `src/narration/narration-subtitle-service.ts` | Runs timing and formatting, translates local cue times onto the global clock once, persists failures and manages current exports and immutable history. |
| `src/narration/index.ts` | Defines narration state and optional formatting diagnostics; retains narration schema 2 and timing schema 1. |
| `src/narration/narration-stage.ts` | Derives current readiness and the recommended action, including `review-caption-failure`; owns no storage or mutations. |
| `src/shared/shell-contracts.ts` | Defines the typed action and diagnostic shapes shared by backend and frontend. |
| `src/backend/workflow-projection.ts` | Maps caption-failure review into guided workflow navigation. |
| `src/frontend/App.tsx` | Displays constraint evidence, distinguishes earlier audio success from current subtitle failure and enables secondary retry when audio is verified. |
| `docs/narration-runtime.md` | Explains synchronization, recovery and explicit disposable-copy verification with existing runtime prerequisites. |
| `tests/13_production-narration-timeline/narration-stage-contract.test.ts` | Checks the extended stage action contract against existing workflow behavior. |
| `tests/26_align-caption-quality-contracts/caption-display-allocation.test.ts` | Covers bounded edge shifts, silence borrowing, layout and impossible inputs. |
| `tests/26_align-caption-quality-contracts/caption-allocation-oracle.test.ts` | Independently compares tiny allocations with exhaustive feasible schedules and exercises long inputs. |
| `tests/26_align-caption-quality-contracts/caption-segment-joins.test.ts` | Checks shared slack, complete continuations and final millisecond limits across segment boundaries. |
| `tests/26_align-caption-quality-contracts/caption-failure-diagnostics.test.ts` | Checks constrained-candidate explanations and optional duration evidence. |
| `tests/26_align-caption-quality-contracts/caption-failure-recovery.test.ts` | Checks persisted blocking, export history, restart and successful recovery. |
| `tests/26_align-caption-quality-contracts/caption-failure-stage.test.ts` | Checks review priority, audio prerequisites and ordinary missing-alignment guidance. |
| `tests/26_align-caption-quality-contracts/caption-failure-operator.test.tsx` | Checks mounted diagnostic presentation and historical-success labeling. |
| `tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx` | Checks mounted failure, reload, retry and recovery through real typed routes and client calls. |
| `tests/26_align-caption-quality-contracts/fixtures/caption-shell-fixture.ts` | Supplies disposable shell fixtures for failure and recovery checks. |
| `tests/26_align-caption-quality-contracts/caption-media-copy-command.test.ts` | Checks explicit opt-in, source/runtime preflight and unexecuted outcomes. |
| `tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts` | Exercises normal startup, timing, exports, analyzer and timeline with synthetic audio and alignment. |
| `tests/26_align-caption-quality-contracts/verify-caption-media-copy.ts` | Runs explicit real-media acceptance on a temporary copy, checks hashes/history and cleans up; never regenerates WAVs or forces approvals. |
| `src/narration/subtitle-export-bundle.ts` (existing) | Serializes rich JSON, SRT and VTT from one rounded cue list and validates exported intervals. |
| `src/backend/start.ts` (existing) | Wires production timing into narration and the canonical timeline. |
| `src/backend/server.ts` (existing) | Exposes narration timing/export/timeline/readiness routes and maps blocked mutations to HTTP 409. |
| `src/frontend/api-client.ts` (existing) | Preserves typed blocked stage/issue payloads in `ShellApiError`. |
| `src/quality/production-quality-runtime.ts` (existing) | Reads canonical caption links and global timestamps for quality analysis without adding scene offsets. |

## How It Fits Together

The existing timing route calls `generateSubtitleTiming` with current verified audio. Speech timing supplies ordered segments and words to `formatCaptionCues`. The formatter searches contiguous word groups within each phrase on one global integer-millisecond clock, retaining predecessor intervals that form a complete feasible schedule. It returns segment-relative cues; the narration service adds each original segment offset once and validates the global result. Export then writes matching rich JSON, SRT and VTT intervals. Timeline generation associates those cues with scenes by midpoint, and quality analysis reads their global times unchanged. The shell derives guidance from current state throughout.

Missing word timing, oversized words or impossible windows return structured formatter issues; invalid options also return `failed`. The service returns `blocked` with `caption-timing-unsatisfied`, persists the diagnostics and withdraws current captions/exports while preserving WAVs and historical exports; export, timeline and render readiness remain blocked after restart. Route callers receive HTTP 409, and the typed client throws `ShellApiError` carrying the issues and stage; missing or stale alignment without a formatting blocker retains normal timing-generation guidance.

## Entry Points

- `src/narration/caption-formatter.ts :: formatCaptionCues` — start here for allocation options, synchronization windows and the complete schedule.
- `src/narration/narration-subtitle-service.ts :: createNarrationSubtitleService` — follow `generateSubtitleTiming` for persistence, global times, failure and recovery.
- `src/narration/narration-stage.ts :: composeNarrationStage` — start here for readiness and the action presented to the operator.

## Key Decisions in Plain Language

- **What:** Display edges may move up to 300 ms into neighboring speech, with additional actual adjacent silence available. **Why:** Readable cues need some flexibility while still intersecting their own speech and staying inside measured audio; word groups never cross phrases.
- **What:** Keep the earliest reachable completion and its actual predecessor schedule at each word boundary, with preferences constrained by a complete continuation. **Why:** An earlier completion leaves successors room to wait, and a local preference must never discard the only feasible schedule.
- **What:** Allocate segment joins on the same global millisecond clock, then add original offsets exactly once when returning to global times. **Why:** Independent join repairs and early rounding can invalidate an otherwise valid gap or reading speed.
- **What:** Persist failure, preserve history and show duration evidence only when it explains a named constraint. **Why:** Current readiness must remain truthful after reload without inventing a local duration deficit or treating earlier audio success as subtitle success.
- **What:** Make failure review primary and unchanged timing retry secondary; verify real media only on an explicitly requested disposable copy. **Why:** Retry may repeat the constraint, and acceptance must preserve source media and approvals. The final audit records no design divergence.

## What This Slice Does NOT Own

- Does not rewrite narration, alter aligned words or regenerate WAVs to fit captions; editorial and audio-generation workflows retain those responsibilities.
- Does not relax the existing 42-character/two-line layout, 20 characters per second, 0.4–7 second durations or 40 ms gaps.
- Does not add an alignment provider, persisted schema migration, UI synchronization setting or runtime configuration.
- Does not define timeline scene association or quality policy; existing canonical timeline and quality modules own those contracts.
- Does not author render packages, render video or establish publication approval. Numeric synchronization checks do not establish human audiovisual playback quality.
- Does not modify the original double-slit project or assume saved transcript text exactly matches approved narration; the verifier reports differences and uses normal freshness and linkage checks.

## How to Verify

From the repository root, run the disposable synthetic service chain:

```bash
node --import tsx tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts
```

For focused allocation, persistence and mounted operator regressions:

```bash
npm test -- tests/26_align-caption-quality-contracts tests/13_production-narration-timeline/narration-stage-contract.test.ts
```

Real-model acceptance is separate and opt-in. Follow runtime setup in `docs/narration-runtime.md`, then supply an existing source project:

```bash
npm run verify:narration-runtime
node --import tsx tests/26_align-caption-quality-contracts/verify-caption-media-copy.ts --run --source-directory "/path/to/source-project"
```

The media verifier reports `verified` (exit 0), `blocked` (exit 1), or `unavailable`/`skipped` (exit 2). Missing opt-in, source or runtime is unexecuted, not passing. Implementation-time evidence in [the final gate](evidence/phase-2.md#final-gate) records 1,502 passing tests, six existing opt-in skips, build and strict OpenSpec validation; [the separate media report](evidence/caption-media-copy-report.json) records actual-model acceptance. Its analyzer uses synthetic assessment/layout context and does not claim a render or human playback review.
