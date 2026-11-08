# Acoustic recovery baseline inventory

## Scope and authority

Task 1.1, 2026-11-08. This inventory and the portable characterizations describe
the existing implementation. No contextual acceptance or manual cut authority is
implemented or qualified here. Source audio, recognition, captions and existing
publication semantics remain authoritative under their existing contracts.

## Source seams

| Concern | Existing owner and observed contract |
|---|---|
| English encoding | `src/timeline/acoustic-reference.ts`: `english-acoustic-nfkd-v1`, NFKD → remove combining marks → uppercase. Numeric resolution consumes it; unsupported lexical material is not dropped. |
| Numeric/reference authority | `numeric-acoustic-references.ts`, `numeric-reference-authority.ts`, `timeline-acoustic-reference-groups.ts`: validated complete original groups, plans/choices and reference identities. No separate pronunciation grammar is needed. |
| Context construction | `speech-edge-contexts.ts`: two crops, 0.10/0.18 s padding; adjacent whole measured groups, up to three flanking groups each side; native ranges and complete reference authority bind each context hash. |
| Worker/native joins | `scripts/acoustic_boundary_worker.py`: `bound_source_interval` intersects at most 25 ms + 1e-7 s beyond native support; rejects nonfinite/empty/reversed/large intervals. Current output retains adjusted support only; original/adjusted audit fields remain task 3.2. |
| Provider | `scene-speech-edge-provider.ts`: schema 2 / algorithm 3, pinned model/runtime identities, explicit cache and tool errors; no generation-time download. |
| Acoustic validation | `scene-acoustic-boundaries.ts`: immutable source binding and complete-context validation. Current score failure combines character minimum <0.5, mean <0.85 and crop endpoint spread >40 ms into one outgoing-side issue. No contextual or operator-reviewed variant exists. |
| Cut safety | Same module: amplitude ≤0.001, complete quiet run ≥40 ms, displacement ≤750 ms, outgoing tail ≤500 ms, incoming distance ≤100 ms, frame tolerance/ownership guard 25 ms. Unique eligible run and derived word order required. |
| Pacing/publication | `scene-pacing-policy.ts`, `scene-pacing-plan.ts`, `paced-timeline-generation.ts`: pacing schema/algorithm 3; strict gap path precedes refinement. Native source coverage and coordinated publication remain unchanged. |
| Current captions | `src/narration/script-word-reconciliation-v4.ts`, `production-speech-timing-service.ts`: reconciliation schema 3 / algorithm 4; original measured IDs/support and numeric authority survive corrected display words. |
| Timeline service | `production-timeline-service.ts`: generate/read/validate/readiness only. Boundary read/confirm/revoke and review persistence are absent; tasks 2.2 and 4.1–4.4 own them. |
| Read-only readiness | `src/render/production-inspection-readers.ts`, `production-inspection-worker.ts`, `src/diagnostics/read-inspection-operation.ts`: separate reader graph and operation-local preparation; preserve fresh passes, final barriers and independent launch checks. `render-inspection.ts` selects 60,000 ms, `node-tool-discovery.ts` 5,000 ms. |
| Current shell | `src/frontend/App.tsx` and `api-client.ts`: combined `includeRender=true` read; numeric panel labels resolved choices optional. `production-speech-timing-service.ts` reports obsolete numeric-bound timing as missing timing. Preserve these and stale-script → audio recovery. |

All timeline paths above are relative to `src/timeline/` unless qualified.

## Portable regressions and proof limits

`tests/35_improve-acoustic-boundary-recovery/baseline-characterization.test.ts`
uses the existing synthetic PCM fixture, injected independent evidence and real
public context/planner boundaries. It proves:

- Both composed and decomposed Schrödinger references agree across request and
  expected-reference construction without changing display or source identities.
- One low **interior** score blocks both outgoing and incoming words even with
  high first/last scores, word mean above 0.85, agreeing crop endpoints and PCM
  identical to a successful control. This records current rejection, not desired
  future acceptance, and isolates it from crop disagreement.

`test_source_join_baseline.py` generates a disposable 16 kHz PCM WAV and tests
the actual worker's native interval boundary. It recovers an exact 13 ms start
and end overrun, the 25 ms/tolerance boundary and unsafe/nonfinite negatives,
with byte-identical source preservation. Installed Python packages are required;
no model files or inference cache are used. Synthetic markers prove sample-clock
and policy plumbing only; they cannot label actual phonemes or safe speech cuts.

## Durable actual-audio inputs for task 1.3

Repository-owned archived WAVs are available without reading operator projects:

- `openspec/changes/archive/2026-10-25-add-natural-scene-pauses/evidence/double-slit/acoustic-investigation/scene-1-to-scene-2.wav`
  and `scene-3-to-scene-4.wav`; adjacent `report.json` and
  `semantic-boundaries.json` preserve excerpt clocks and measured word ownership.
- The same archive's `lexical-investigation/what-with-context.wav` and
  `regenerated-source-segment/script-competing-interpretations.wav`.
- `openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/task-56-source.wav`
  and listening previews; historical numeric proof cannot qualify this change's
  contextual policy.

These are candidate evaluation inputs, not automatically trusted independent
listening labels. Any later probe must hash and copy them, preserve exact crop
offsets and record limitations. No operator project or workstation cache is a
required fixture; model absence must remain an explicit setup outcome.
