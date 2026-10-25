# Acoustic amendment — review checkpoint

Status: evaluation direction approved on 2026-10-24 with “sure go with that”
after explaining independent speech-edge verification and cached derived timing.
Provider feasibility is complete and the subsequent
[concrete timing contract](acoustic-implementation-contract.md) is approved.
This does not approve unverified movement of word endpoints.
At amendment approval, progress was 16/23, Phase 3 3/10. The completed reconciliation stays
complete. Task 6.1 remains the acceptance owner in the existing change.

## New native-sample findings

Read all 14 semantic boundaries and inspected immutable native signed-16-bit PCM
in windows bounded by the adjacent measured words. First expand 300 ms around
the endpoints; then expand up to 800 ms to resolve truncated diagnostic runs.
These are investigation bounds, not approved displacement limits. Every channel
must be <=0.001 to count as quiet; list only contiguous runs >=40 ms. These
parameters inventory candidates; they do not prove word completion or select a
safe split. Source hashes are checked before/after in both runs.

[300 ms inventory](evidence/double-slit/acoustic-window-review/report.json),
[expanded inventory](evidence/double-slit/acoustic-window-review/expanded-report.json)
and [reproducible diagnostic](evidence/acoustic-window-review.py).

| Boundary | Measured outgoing end / incoming start | Diagnostic quiet run, source seconds | Contract implication |
|---|---|---|---|
| 3→4 | 46.06 / 46.56 | 45.892833–45.952125 and 46.005833–46.510542 | Multiple candidates; neither proximity nor amplitude alone establishes ownership. |
| 6→7 | 29.08 / 29.08 | 29.085667–29.610292 | Quiet ends 530 ms after incoming measured start. |
| 9→10 | 25.94 / 25.94 | 25.952458–26.409792 | Quiet ends 470 ms after incoming measured start. |
| 12→13 | 27.88 / 27.88 | 27.993958–28.057333 | Quiet lies inside incoming measured word range; ownership unresolved. |

All 14 boundaries have at least one diagnostic run in these windows. This does
not establish that all 14 have usable complete-thought silence. The 300 ms
caption display allowance cannot be repurposed as an acoustic endpoint rule;
in particular, the first two touching cases exceed it if the run end were used
as the incoming speech edge. No listening judgement or preview success is claimed.

## Recommended decision

Evaluate an **independent speech-edge verification step** before implementing
automatic refinement. Its job is to corroborate the already matched terminal
and initial words, then let native PCM establish exact quiet bounds. The present
PCM measurements cannot identify which speech owns a candidate. Existing
recognition confidence and punctuation are not independent endpoint evidence.

The user approved this evaluation direction; it is not a ready model/tool
selection. Select and audit any required tool/model, cache/download, setup,
first-use failure, operational cost and timestamp uncertainty before adding a
runtime dependency. No model is invoked and no dependency is installed by this
review. Pause-only regeneration must reuse validated derived evidence.

Alternative: explicitly reviewed, source-bound speech-edge corrections supplied
by an operator. That avoids making an automatic phoneme-ownership claim but
introduces a manual workflow and persistent review authority. It needs an
explicit product decision; do not silently add it as a fallback or project-only
exception. Keeping strict rejection is also valid, but leaves 6.1 blocked.

## Proposed interface boundaries after evidence-provider selection

Keep semantic matching pure and unchanged. Add a cohesive boundary resolver
beside `scene-silence-planner.ts`, conceptually:

```ts
resolveSceneAcousticBoundary({
  semanticBoundary, sourceIdentities, rawWordRanges,
  speechEdgeEvidence, limits, pcmReader
}) // verified | blocked, with scene/segment/word recovery
```

- Inputs bind approved script/storyboard, raw timing and effective reconciliation
  identities, source hashes/formats and the exact outgoing/incoming measured IDs.
  Inject PCM inspection and independently supplied speech-edge evidence. The
  pure resolver owns no files, downloads, models or publication.
- `verified` records original ranges, separately derived speech edges, native
  quiet bounds and insertion frame, detector/guard settings, displacement,
  evidence origin/version/identity and uncertainty. All frame positions retain
  segment IDs and native rates, including cross-file joins.
- `blocked` uses existing `unsafe-scene-boundary`, scene/section/segment context
  and precise ambiguity/missing-evidence/displacement recovery. A bounded window
  ending inside quiet is incomplete evidence; do not treat that edge as onset.
- Candidate selection requires corroborated word/thought ownership, quiet in
  every channel, guards relative to verified speech, order and positive-duration
  adjacent words. Multiple plausible candidates, unsafe/uncertain phonemes,
  out-of-bounds displacement and missing provenance block.
- A separate derived timing view changes only affected boundary endpoints for
  production captions. Raw `SpeechTimingFile.segments`, wording reconciliation,
  source captions and audio remain intact. Every derived endpoint retains its
  original measured identity/range plus evidence reference. Validate caption
  feasibility before any successor activates; no cue may span inserted silence.
  Synchronization against the derived clock and displacement from the raw clock
  are separate checks, both explicitly bounded by the reviewed contract.
- Proposed plan schema 2 / pacing algorithm 2 carry the evidence and derived
  endpoints. Keep schema/algorithm 1 readable as history; version mismatch stales
  current production. Revalidate persisted bindings before consumption. Preserve
  approved package bytes, exact-once native samples, total-silence accounting and
  the 1.0-second default / 0.4-second lead-in.
- Existing runtime factory owns real evidence-provider registration; coordinated
  publication owns staging, upstream rechecks, cleanup, registration and rollback.
  New evidence persistence must participate in that same activation boundary.

At this amendment's initial proposal, the unresolved decisions were evidence provider and availability,
phoneme-protection/uncertainty criterion, numeric search/displacement/guard limits,
exact persisted evidence fields and freshness/revalidation. Do not infer approval
of those choices from approval of the evaluation direction alone. The later
[explicit implementation checkpoint](acoustic-implementation-contract.md) settled
those choices; do not request that same approval again on resume.

## Accepted task amendment and pending runtime contract

Keep Phase 3 and Section 6. Preserve completed task IDs and the original 6.1–6.3
acceptance requirements. The approved direction adds explicit ordered
tasks before 6.1; retain their IDs in evidence rather than hiding implementation
under a verification task:

1. `6.0a` — exploratory-design: evaluate evidence-provider feasibility on all 14
   boundaries, including quiet-phoneme/multiple-candidate controls. Produce a
   selected dependency/configuration audit, limits, contract sketch and scenario
   map; obtain the material interface checkpoint before behavior edits.
2. `6.0b` — behavior, boundary implementation: public RED for native corroborated
   acoustic selection, partial aligned gaps, touching ranges, quiet phonemes,
   ambiguity, uncertain/stale evidence and displacement rejection. Runtime owner:
   6.0d. Establish versioned source/script-bound evidence and derived endpoints.
3. `6.0c` — behavior, boundary implementation: use derived endpoint provenance in
   caption allocation; prove exact word order/IDs, no cue across inserted silence,
   unchanged publication limits, JSON/SRT/VTT equality and impossible allocation
   rejection. Runtime owner: 6.0d.
4. `6.0d` — behavior, runtime capability: wire actual provider/persistence,
   freshness/restart, failures and coordinated successor publication through
   existing startup/route/command. Prove source/history/sample preservation and
   provider-free pause retuning. Carry frozen evidence through package consumers.
5. Retain `6.1` as verification: actual disposable-project 0.9/1.0/1.2 previews,
   boundary table, decoded audio/visual/caption and immutable original proof.
   Retain `6.2` documentation and `6.3` final gate unchanged, extending their audits
   to the selected evidence mechanism.

The plan increases from 19 to 23 tasks, with 16 complete; Phase 3 has
10 tasks, three complete. Task 6.0a is the current exploratory scope; the
concrete material runtime contract was subsequently
[approved](acoustic-implementation-contract.md) before 6.0b.
No bounded multi-task execution batch is proposed.

Corresponding spec/design edits after the decision:

- Design Decisions 2–5: distinguish immutable measured times from independently
  verified derived endpoints, candidate acceptance, caption allocation and
  versioned provenance. Replace the obsolete "no product decision" statement.
- `production-timeline`: add partial-gap/touching-range acceptance only with
  corroboration; reject ambiguous/unsafe evidence; specify version staleness and
  exact source coverage.
- `narration-subtitle-pipeline`: add derived endpoint provenance, separate raw
  displacement checks and production synchronization, caption failure and cached
  evidence reuse without TTS/alignment on pause changes.
- `local-frontend-backend-shell`: existing route/command recovery persists across
  reload, including missing/invalid evidence provider; retain ordinary operations.
- `render-package-lifecycle`: schema-2 authoring snapshots and independent actual
  placement validation freeze the same derived clock; old approved bytes stay
  immutable and prior packages require explicit successor generation.

## Obligation disposition and checks

Consume-and-carry-forward ICL-1/PIL-39 (verified speech edges and tools),
ICL-2/PIL-40 (derived caption/evidence publication), ICL-3/PIL-41 (startup/recovery)
and ICL-4/PIL-42 (package execution and actual previews). All remain In progress;
6.1–6.3 retain acceptance/setup/final closure. The new subtasks become additional
explicit owners only after approval. No unrelated record or deferral changes.

Tests stay in `tests/29_add-natural-scene-pauses/`; build stays `npm run build`.
Behavior begins with public RED–GREEN–REFACTOR. Design/document changes use strict
OpenSpec validation, link review and diff checks. Current focused resume proof is
eight files / 121 passing tests, recorded in Phase 3 evidence; it proves the
existing behavior, not this proposed amendment or final acceptance.
