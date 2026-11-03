# Architecture: Narration Timeline Fix and Loading Performance

## What This Slice Built

Confirmed pronunciations from existing audio now reach timeline generation even when captions correct the recognized wording or playback uses a sample-exact duration. Numeric reads reuse repeated validation work within each operation, and the project browser loads manifest metadata before asking for a project's full workflow state. A later acoustic adjustment also allows a verified quiet interval to begin up to 500 ms after the outgoing model word end, while retaining the one-second scene-pause target.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/timeline/original-speech-evidence.ts` | Defines original measured evidence and checks its correspondence to script, audio and word ownership; adapters own file reads and currentness. |
| `src/timeline/timeline-input-reader.ts` | Carries optional `speechTiming.originalEvidence` alongside effective captions and playback timing; combines domain readers and blockers. |
| `src/narration/numeric-speech-runtime.ts` | Independently reconstructs pronunciation evidence from current approved script, registered audio and raw alignment; avoids calling production readiness. |
| `src/timeline/production-timeline-runtime.ts` | Supplies equivalent original evidence from validated timing readiness, while preserving corrected phrases and sample-clock playback durations. |
| `src/timeline/timeline-acoustic-reference-groups.ts` | Combines original measurements with effective caption ownership for acoustic reference groups; rejects corrected-only evidence that cannot prove the original words. |
| `src/timeline/numeric-acoustic-references.ts` | Prepares canonical binding fields, word indexes and support checks once per operation; still evaluates each selected pronunciation independently. |
| `src/narration/numeric-speech-service.ts` | Shares validated source/history reads between the UI and compact current-authority reader; owns decision persistence and freshness checks. |
| `src/timeline/scene-acoustic-boundaries.ts` | Owns acoustic boundary checks and evidence bindings, including the updated 0.5-second outgoing-tail limit; does not set pause duration. |
| `src/shared/shell-contracts.ts` | Defines pending discovery metadata separately from authoritative project summaries. |
| `src/backend/server.ts` | Adds manifest-only `GET /api/projects/discovery`; existing list and dashboard routes still compute authoritative progress. |
| `src/frontend/api-client.ts` | Exposes typed `discoverProjects()` without changing `listProjects()`. |
| `src/frontend/App.tsx` | Starts with discovery, opens projects through authoritative routes and assigns request IDs to asynchronous actions. |
| `src/frontend/app-state.ts` | Merges metadata and authoritative summaries; prevents older responses from replacing newer navigation, progress or errors. |
| `src/frontend/presentation-components.tsx` | Renders pending cards with Open/retry actions and authoritative cards with progress; does not fetch workflow state. |

Regression fixtures and the repeatable numeric profiling harness live in `tests/33_narration-timeline-fix-and-loading-performance/`. The linked [Phase 1](evidence/phase-1.md), [Phase 2](evidence/phase-2.md) and [500 ms follow-up](evidence/scene-5-investigation/README.md#user-authorized-500ms-change--verified) evidence record measurements and application verification.

## How It Fits Together

The browser calls discovery and renders pending cards from manifests. Opening one project requests its authoritative dashboard and resumes the returned stage. Dashboard and mutation results enrich that card; request IDs prevent late responses from taking over navigation. Discovery triggers no automatic workflow reads for other cards.

For narration, the numeric runtime and production timing adapter independently validate current script, audio and raw alignment. Both supply equivalent original evidence to acoustic reference preparation. Saved pronunciation hashes use original words and exact binding duration; captions keep corrected wording, and media keeps sample-clock duration. The numeric service rereads sources and history, checks narration transaction state, then returns either UI details or compact current choices. Repeated pure preparation is shared only within that operation. Explicit timeline generation consumes those choices and publishes coordinated timeline, media and caption successors after validation.

Missing or inconsistent original evidence returns typed blocked results; acoustic resolution returns issues such as `numeric-choice-stale` or `numeric-pronunciation-required`, with a `NumericAcousticReferenceError` available to throwing consumers. Changed sources, invalid history, missing listening confirmation or concurrent narration changes block authority rather than accepting stale choices. Unsafe cuts preserve prior outputs; stale downstream plans or acoustic evidence require explicit regeneration, while an open failure stays on its project's retryable card.

## Entry Points

- `src/timeline/production-timeline-runtime.ts :: createProductionTimelineRuntimeInputReader` — follow original evidence into the production timeline inputs.
- `src/narration/numeric-speech-service.ts :: createNumericSpeechService` — compare UI reads, compact `readCurrent` and mutation freshness checks.
- `src/frontend/App.tsx :: App` — follow discovery, project opening and request ownership through the client and reducer.

## Key Decisions in Plain Language

- **What:** Keep original evidence, corrected captions and playback timing separate. **Why:** Saved pronunciations need the original measurements, while display and playback need their own representations; the scene duration tolerance remains `1e-7` seconds.
- **What:** Preserve saved decision bytes and binding hashes, but allow downstream plans and acoustic caches to become stale. **Why:** Those downstream hashes conservatively include the complete timing input and must reflect changed evidence or policy.
- **What:** Reuse pure preparation only within an operation and build compact authority directly. **Why:** This removes repeated serialization, indexing and discarded UI work while retaining history checks, actual-content comparisons, source/document rereads and transaction barriers.
- **What:** Use a separate pending discovery contract and request ownership for navigation. **Why:** Cards can appear without full readiness work, and late open/create responses cannot overwrite newer user actions.
- **What:** The later user-approved adjustment raises outgoing-tail distance from 400 to 500 ms. **Why:** The investigated safe interval began 441.5 ms after the model word end; this extends the initial acoustic-policy scope while preserving the one-second pause target and all other checks.

## What This Slice Does NOT Own

- Contextual acoustic cut review remains with `improve-acoustic-boundary-recovery` and PIL-45–49.
- No new pronunciation semantics, persisted hash format, history migration or automatic regeneration on read.
- No cross-request cache, background workflow fan-out, journal compaction or change to sequential startup image recovery. Explicit project opening, hashing and journal scans remain costly; faster discovery does not remove cold-start recovery.
- No new provider, model, credential or runtime configuration. Existing acoustic setup failures still require their existing recovery steps.
- Timeline readiness does not certify rendering, package acceptance or human listening. The later 500 ms verification published a ready 13-scene timeline on a disposable copy and preserved live files; the earlier scene-5 blocker reports describe the previous policy.

## How to Verify

Run the focused integration/browser regressions and acoustic planner regression, then check types:

```bash
npm test -- tests/33_narration-timeline-fix-and-loading-performance tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts --maxWorkers=2
npm run build
```

Socket and child-process integration checks need an environment that permits them. Recorded verification passed 3,014 tests across 416 files, with eight opt-in skips, before the tail-limit adjustment; the later adjustment passed 137 focused tests, the build and the disposable-copy runtime verifier. Those are separate verification runs, not a claim that the full suite was rerun after the adjustment.
