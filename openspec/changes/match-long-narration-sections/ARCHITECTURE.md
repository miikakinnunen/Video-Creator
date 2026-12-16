# Architecture: Match Long Narration Sections

## What This Slice Built

Narration can now produce captions for sections that exceed the size limit of the original matcher. It matches the approved script against measured speech in smaller windows, then puts the results back into the original section with its measured times and saved reviews. This works for fresh timing and for a refresh from existing alignment. When the evidence is insufficient, Narration points to the affected passage.

## Module Map

| File | Responsibility |
|---|---|
| `src/narration/caption-correspondence-windows.ts` | Selects ordered window boundaries from original measured words, enforces grid limits, and records the selected positions and grid sizes. |
| `src/narration/anchored-caption-correspondence.ts` | Chooses whole-section or windowed matching and applies the same matching and review rules using the original section context. |
| `src/narration/script-word-reconciliation-v3.ts` | Reassembles the matches in original segment order, records the window proof and any applied wording review hash, and builds localized failures. |
| `src/narration/script-word-reconciliation-v4.ts` | Uses the same windowed matching with numeric speech choices and passes through partition failures. |
| `src/narration/script-word-reconciliation.ts` | Selects the policy for new timing and replays saved proofs under their recorded rules. |
| `src/narration/index.ts` | Defines the persisted window proof and the Narration issue field for partition failures. |
| `src/narration/production-speech-timing-service.ts` | Enables windowed matching for fresh timing and cached refresh, checks that inputs are current, and persists the resulting timing or failure. |
| `src/narration/numeric-speech-runtime.ts` | Uses windowed matching to find original measured support for numeric previews on long recordings. |
| `src/narration/caption-warning-audio.ts` | Limits listening review previews to eligible conflicts in the current source audio. |
| `src/shared/shell-contracts.ts` | Carries the optional partition failure reason to the frontend. |
| `src/frontend/App.tsx` | Shows the long-section blocker, bounded excerpts, measured interval when available, and recovery guidance in Narration. |
| `docs/narration-runtime.md` | Describes the operator's recovery options for partition failures and wording reviews. |
| `tests/44_match-long-narration-sections/fixtures.ts` | Builds deterministic matcher inputs, including long and repetitive sections. |
| `tests/44_match-long-narration-sections/baseline.test.ts` | Pins the original size guard and representative short-section outcomes. |
| `tests/44_match-long-narration-sections/windowed-matching.test.ts` | Checks boundary selection, full-section context, exact coverage, and work limits. |
| `tests/44_match-long-narration-sections/windowed-replay.test.ts` | Checks proof replay, source bindings, and rejection of altered proof or evidence. |
| `tests/44_match-long-narration-sections/runtime-fixture.ts` | Provides long-section inputs for tests of the production Narration workflow. |
| `tests/44_match-long-narration-sections/timing-runtime.test.ts` | Exercises generation, cached refresh, proof validation, and numeric preview through the timing runtime. |
| `tests/44_match-long-narration-sections/narration-recovery.test.tsx` | Exercises partition recovery and eligible wording review in the mounted Narration panel. |
| `tests/44_match-long-narration-sections/production-workflow.test.tsx` | Exercises mounted generation, refresh, subtitle exports, and production timeline, including restart and stale inputs. |
| `tests/29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.ts` | Supplies the shared production shell test setup with configurable measured sections and scene narration. |

## How It Fits Together

Narration calls `POST /api/projects/:projectId/narration/timing`. Fresh timing runs recognition on current audio. Cached refresh (`alignmentMode: "reuse-current"`) uses verified alignment and saved reviews without running synthesis or recognition. Sections within the grid limit match in one pass. Longer sections use boundaries supported by exact, uniquely placed words in both full sequences. Reconciliation returns one result per original segment, preserving positions, word and phrase IDs, and measured times. The subtitle service activates the complete result with its replayable proof. Exports (JSON, SRT, VTT) and the production timeline require current captions.

Missing or stale alignment blocks cached refresh with a typed issue and timing guidance. A partition failure returns HTTP 409 with a bounded passage and any measured interval, while eligible wording conflicts can enter listening review. Invalid proof or changed sources block current use, and a failed window leaves prior caption files intact.

## Entry Points

- `src/narration/production-speech-timing-service.ts` · `createProductionSpeechTimingService` for fresh timing, cached refresh, and the handoff to caption publication.
- `src/narration/anchored-caption-correspondence.ts` · `matchAnchoredCaptionCorrespondence` for how the matcher chooses windows and checks original evidence.
- `src/narration/script-word-reconciliation.ts` · `resolveReconciledSpeechTiming` for how a stored result earns current use after replay.

## Key Decisions in Plain Language

- Keep the two-million-cell limit for each matching grid and cap total work across the section so long inputs can use bounded amounts of memory and processing.
- Require each window boundary to have exact, ordered measured support and text that occurs once on each side of the comparison across the full section, so repetition inside or outside one window cannot make a boundary look valid.
- Keep original segment coordinates, measured words, and complete reviewed or numeric groups together so a window boundary cannot change what the source evidence supports.
- Store the window boundaries and work counts in a versioned `windowedCorrespondence` proof and recompute it on read so changed source inputs or altered proof cannot pass as current timing. Historical proofs replay under their recorded rules.
- Carry an explicit `partitionFailure` reason through to Narration so an unsupported boundary, conflicting order, or work limit can show recovery guidance while listening confirmation stays tied to eligible wording or sentence-break conflicts.

## What This Slice Does NOT Own

- Script approval, editorial section types, review eligibility, and synthesis or recognition settings belong to the existing script and Narration workflows.
- Caption cue allocation and atomic caption activation belong to the subtitle service in `src/narration/narration-subtitle-service.ts`.
- Production caption freshness, acoustic cut checks, and pacing belong to the production timeline in `src/timeline/production-timeline-runtime.ts`.

## How to Verify

```sh
npm test -- tests/44_match-long-narration-sections --maxWorkers=2
```

The mounted workflow test takes about five minutes and covers publication, exports, timeline consumption, and restart on a deterministic long fixture. The separate Book of Enoch replay advanced past the length guard and reported a measured sentence-edge conflict at 73.04–73.14 seconds. [Workflow verification](evidence/phase-2.md#task-31) · [Book of Enoch replay](evidence/phase-2.md#task-32)
