# Architecture: Align Caption Quality Contracts

## What This Slice Built

Production caption generation and publication checks now share the same 20 characters-per-second ceiling. Captions use matching millisecond timestamps in rich JSON, SRT and VTT, and quality assessment reads those global timestamps unchanged. When speech cannot fit the available time, the application records an actionable failure, blocks readiness and preserves previous successful exports instead of advertising invalid captions as ready.

## Module Map

Paths are relative to the repository root.

| File | Responsibility |
|------|----------------|
| `src/shared/caption-readability.ts` | Defines the shared production reading-speed ceiling without depending on narration or quality services. |
| `src/narration/caption-formatter.ts` | Splits segment-local word timing into readable cues and allocates available display time; does not align audio or write artifacts. |
| `src/narration/narration-subtitle-service.ts` | Applies production options, converts cues to the global clock, preserves cross-segment gaps, saves history and failures, and manages active export registration/readiness. |
| `src/narration/subtitle-export-bundle.ts` | Rounds and validates the common cue list before serializing rich JSON, SRT and VTT; does not persist or register files. |
| `src/narration/index.ts` | Defines narration state and issue contracts, including optional durable caption failures and available/required timing evidence. |
| `src/narration/narration-state.ts` | Validates persisted caption failure evidence while accepting older states without the optional field. |
| `src/shared/shell-contracts.ts` | Exposes cue, segment, timing and remediation fields to shell callers. |
| `src/quality/policy.ts` | Uses the shared ceiling in the existing publication policy; other quality thresholds remain unchanged. |
| `src/quality/production-quality-runtime.ts` | Registers the real caption input reader and associates global rich cues with canonical scenes; does not calculate new cue timestamps. |
| `src/quality/index.ts` | Allows quality input issues to carry cue/segment identities and recovery guidance. |
| `tests/26_align-caption-quality-contracts/` | Houses application integration fixtures and regression checks for clocks, allocation, exports, durable failures and recovery. |

Existing startup in `src/backend/start.ts` supplies production timing and timeline services to narration and constructs the production quality runtime. Existing timeline allocation in `src/timeline/timeline-allocation.ts` remains the authority for assigning cues to scenes.

## How It Fits Together

The normal Narration & Subtitles timing operation reads current approved narration and production speech timing. The formatter groups words and allocates segment-local cues. The narration service adds segment offsets once, reserves gaps between segments and validates the final global intervals. The export operation writes and registers rich JSON, SRT and VTT from those cues. Before replacing successful captions, the service snapshots their state and available export files under `artifacts/narration/versions/v<version>/`.

During quality assessment, the registered caption reader loads the current canonical timeline and rich export. It copies cue times unchanged and uses unique timeline cue membership to attach scene identities before passing data to the caption analyzer.

Formatting/export failure returns a typed `blocked` service result with `caption-timing-unsatisfied` evidence, withdraws current cues/export registrations and blocks readiness after restart; successful regeneration clears the failure. History-storage failure blocks replacement with recovery guidance. Missing current evidence or invalid clock/linkage returns typed blocked quality input; clock/linkage failures identify the cue with `inconsistent-evidence` and `regenerate-caption-timeline` recovery rather than inventing an offset or fallback scene.

## Entry Points

- `src/narration/narration-subtitle-service.ts :: createNarrationSubtitleService` — start with `generateSubtitleTiming`, `exportSubtitles` and `readReadiness` to follow generation, persistence and recovery.
- `src/narration/caption-formatter.ts :: formatCaptionCues` — start here for deterministic splitting and display-time allocation.
- `src/quality/production-quality-runtime.ts :: createProductionCaptionQualityInputReader` — start here for registered caption evidence, scene association and global-clock validation.

## Key Decisions in Plain Language

- **One shared speed ceiling:** Narration defaults and quality policy consume the same immutable 20 cps value. Faster custom production options are clamped; stricter options still apply.
- **Check the bytes' timing convention:** Reading speed uses JavaScript `text.length / (endSeconds - startSeconds)` after millisecond rounding and global offset addition, so serialization and floating-point arithmetic cannot hide an over-limit cue.
- **Use available display time without changing speech:** Deterministic word/punctuation splits and available slack preserve text, word timing and audio bounds. The approved segment-boundary clarification permits shorter display intervals than source word spans when readability and duration limits still hold.
- **Make failed attempts durable:** The approved persistence addition stores optional `captionFormattingIssues` in the existing narration schema and retains immutable successful export snapshots. Restarting the service cannot make a failed attempt appear ready.
- **Keep one global caption clock:** Quality reads rich cue times unchanged and associates scenes by canonical cue membership and midpoint tolerance. A valid cue may cross a scene boundary; it need not fit entirely inside that scene.

## What This Slice Does NOT Own

- Speech synthesis, alignment model setup or audio mastering — these remain with the existing narration runtime described in `docs/narration-runtime.md`.
- Canonical timeline generation or package authoring — existing timeline and render-package services own those operations and their freshness rules.
- Caption placement, visual design, replacement renders or changes to publication thresholds.
- Automatic rewriting of historical packages, approvals, reports or exports.
- Recovery of the World of Warcraft test project — the user removed that work from scope on 2026-10-16. No successful live project recovery is claimed.

## How to Verify

Run the focused application integration checks and type check from the repository root:

```bash
npm test -- tests/26_align-caption-quality-contracts/
npm run build
```

The focused suite covers the actual narration service/export/analyzer boundaries and the production-registered quality reader. It does not render a real video or repair a live project.

For the whole application gate, run `npm test` and `npm run build`. Subprocess-bearing suites need the execution environment recorded in `tasks.md`: restricted sandbox runs previously lost child-process output, while the recorded unrestricted Phase 1 gate passed 1,198 tests with four opt-in tests skipped and a clean build. Those are prior verification results, not checks rerun while writing this document. The final whole-change audit and PIL-31/ICL-1 closure remain pending.
