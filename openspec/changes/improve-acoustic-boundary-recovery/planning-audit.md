# Planning audits

## Baseline and existing work

The October proposal inventory is historical. The 2026-11-07 refresh rechecked current capability headings, narration/timeline/shell and numeric requirements, current source contracts, both change-local ledgers and the complete project Record Index. Targeted full context: narration-subtitle-pipeline and production-timeline; shell narration/action requirements; scene-pacing narration/timeline/shell requirements now synced to canonical specs. Contradiction pass covered editorial approval, manifest, render-package, renderer and quality requirement headings; package identity/immutable-history and existing publication readability contracts constrain successors.

`add-natural-scene-pauses` was synced to canonical specs and archived on 2026-10-25 at `openspec/changes/archive/2026-10-25-add-natural-scene-pauses/` with all 23 tasks complete. The canonical requirements in `openspec/specs/` are the implementation baseline for both independent proposals; the archive preserves tasks, ledgers and execution evidence. The acoustic proposal deliberately modifies the canonical refined-boundary requirement because blanket weak-character rejection is the behavior being changed. Apply must compare each new delta against this synced baseline, retain unaffected requirements/scenarios and preserve the archive without rewriting or reopening its execution history. No further sync or archive of the baseline change is needed.

The caption reconciliation proposal is now implemented and archived; numeric/reference, anchored-span and loading-performance changes are also completed prerequisites. Consume their current contracts rather than planning their delivery again. `render-readiness-timeout` is implemented but remains active; its source and explicit 60-second follow-up policy supplement the canonical spec baseline. There are no formal blocked-by links or circular implementation dependencies. New work is owned by the named proposal below, with no ownerless planned deferral.

The original acoustic encoder, caption reconciliation and frame-intersection session patches subsequently entered the codebase and are baseline work to verify and retain. Current branch changes additionally fix duplicate Render/Outputs reads, stale-script recovery, numeric timing migration and optional/required pronunciation presentation. This refresh does not commit those branch changes or claim that they implement acoustic review/contextual acceptance. A workstation model installation does not close clean-machine setup obligations. No new implementation was performed during proposal authoring. No new models, credentials or configuration knobs are requested.

## Dependency-surface audit

There are no formal blocked-by changes; the scene-pacing baseline is already synced and archived. Audit the actual consumed upstream interfaces rather than inventing a linear dependency.

| Existing public interface | Current/change consumption and ownership |
|---|---|
| Narration generate and regenerate segment | Existing routes/commands remain available; unchanged source producer, no new control needed. Caption change verifies no accidental inference during cached refresh. |
| Preview, read stage/readiness/render-preflight | Existing shell and consumers remain reachable; caption change preserves warnings/freshness, acoustic change adds typed boundary/review diagnostics. |
| Timing generate and explicit reuse-current | PIL-44 is closed; current service/route/client/command/cached-refresh controls are existing interfaces. Preserve the branch `missing-timing` migration recovery. Acoustic proposal consumes validated effective words, PIL-43. |
| Subtitle JSON/SRT/VTT export | Existing source exports preserve one effective word result; acoustic proposal Tasks 4.4/6.2 prove production mapping and readiness, PIL-43/PIL-46. |
| Timeline generate, read, validate and readiness | Existing normal route/command remain authoritative. Acoustic proposal Tasks 3–6 wire new evidence/review and preserve read-only/history behavior. |
| Pause overrides, independent provider and cached acoustic evidence | Acoustic proposal Tasks 2–4 preserve pause-only reuse, version algorithm/reference/decisions and block stale bindings, PIL-45/PIL-46. |
| PCM inspection and native media coverage | Existing verified reader stays authoritative; acoustic proposal Tasks 3.2–3.4/4.4 evaluate frame intersection and guard all automatic/reviewed candidates. |
| Package preparation/renderer consumers | Existing operations remain exposed; no package schema or authoring UI change. Acoustic Task 6.2 verifies new canonical successor identity is consumed and historical approved packages stay immutable. |
| New boundary read/confirm/revoke/preview | Acoustic proposal Tasks 2.2/4.1–4.4/5.1–5.4 own public exports, default DI, HTTP/client/commands and mounted UI. No capability left service-only, PIL-46/PIL-48. |

All unaffected upstream operations already have an owning existing surface; omission from these changes is not a newly unexposed capability. The source-caption/raw-alignment stage remains distinct from paced production output. Caption proposal does not consume or override acoustic confidence; acoustic proposal does not redefine caption substitution acceptance.

## External dependency and configuration audit

| Dependency/configuration | First-use validation and actionable recovery | Setup/owner |
|---|---|---|
| Existing Kokoro/Whisper source narration/alignment | Verified audio/current alignment required; cached refresh missing/stale state directs normal timing generation, no inference fallback | Existing docs/narration-runtime.md; caption Tasks 3.1/4.2. No new dependency. |
| Reconciliation algorithm version and hashes | Version-aware legacy/current readers; tampered/stale envelopes request explicit refresh | Closed caption/numeric baseline, PIL-44/54/57/60; acoustic Tasks 2.1/6.2 consume current reconciliation schema 3 / algorithm 4. |
| NARRATION_PYTHON and runtime/narration/.venv | Validate executable/package/runtime identity and show exact setup guidance before refinement | Existing pinned runtime; acoustic Tasks 3.4/6.1, PIL-47. |
| XDG_CACHE_HOME/default acoustic model directory | Missing/invalid hash produces tool-specific setup, not content mismatch or automatic download | scripts/setup_acoustic_alignment.py, runtime manifest; acoustic Tasks 3.4/6.1, PIL-47. |
| Pinned ONNX model/vocabulary and language support | Encoder and expected-evidence validation share policy; unsupported references retain exact token/segment | Acoustic Tasks 2.1/3.1/3.4/6.1, PIL-45/PIL-47. |
| FFmpeg/FFprobe, WAV/sample format | Tool validation and verified bounded PCM sources; unsupported media/tool yields recovery, no guessed time | Existing setup docs plus acoustic Tasks 3.2/3.4/4.1/6.1, PIL-47. |
| Project review/temporary storage and preview containment | Bound routes, permission/disk/write/concurrency/restart failures actionable; no mixed current state | Acoustic Tasks 4.1–4.4/6.1; PIL-46/PIL-47. |
| Credential/provider/network/port/feature flag | No new credential, paid provider, runtime network call, port or feature flag. Explicit setup download is separate from generation. | Existing HTTP server and local runtime retained; both final audits recheck any implementation dependency addition. |

Every identified prerequisite has a planned validation and discoverable setup/documentation task. All new wiring obligations remain Open; existing setup documentation is not treated as proof that the new recovery path works.

## Ledger reconciliation

The complete project Record Index and active record owners were read. Relevant archived baselines PIL-7/8/9/31/38/39–42 were inspected by ID, not by loading the archive wholesale. Their historical closure is not reused as proof of these extensions. PIL-43/44/54/55/57/60 and readiness PIL-62/63/64 are closed upstream scopes; local acoustic ICL-1–6 remain Open. Shared PIL-45/48/49 retain their existing In progress status and PIL-46/47 remain Open for acoustic scope; existing PIL-6/36/37 deferrals and archived records remain unchanged. The project archive needs no rewrite or reopening for the planned extensions.

## Change ownership and planned closure

This change owns model-reference compatibility, calibrated contextual boundary verification, typed diagnostics, operator-reviewed decision authority/history, safe preview, runtime/UI reachability and clean-environment setup. PIL-45–49 and local ICL-1–5 cover the complete interface handoff; local ICL-6 owns the contextual-policy overlap with the synced canonical baseline. Generic caption correction, anchored spans and numeric correspondence are delivered upstream; current reconciliation is schema 3 / algorithm 4. Preserve legacy readers and original-support identity instead of targeting caption algorithm 2 as the current producer. Review does not bypass unsupported text, model/tool absence, stale media or speech/coverage constraints. No automatic acceptance family may ship without its evaluated criteria and negative tests.

## Caption apply ownership clarification — 2026-10-26

Caption task 4.3 separates PIL-43's current caption/pacing-consumer implementation from this proposal's new acoustic review/package consumption. ICL-5 now links PIL-49 (Open), with unchanged Tasks 2.1, 3.1, 4.4 and 6.2 owning new end-to-end authority. PIL-43 remains the existing upstream caption capability consumed here; its closure cannot establish this proposal's new acceptance. Caption compatibility proof is [caption task 3.4](../archive/2026-10-26-improve-caption-boundary-reconciliation/evidence/phase-1.md#task-34). No sibling implementation task is checked by that proof.

<a id="refresh-2026-11-07"></a>
## Refresh 2026-11-07 — current dependency and configuration decisions

The [design baseline](design.md#current-implementation-baseline) identifies the
current source/version matrix and branch-local fixes. Historical audit notes and
linked acceptance remain evidence for their exact prior scopes, not pending work
or proof that this acoustic change is implemented.

| Consumed capability | Required acoustic integration / owner |
|---|---|
| Shared numeric source/plans/decisions and original measured support | Use existing parser/reference/authority and current reconciliation groups; do not duplicate pronunciation grammar or require confirmation for already resolved readings. Tasks 2.1/3.1/4.4/6.2; ICL-1/5, PIL-45/49. |
| Read-only inspection worker and bounded workflow resources | Read actual review documents/source bindings via worker-safe adapters. No inference, repair, startup side effects or review writes during readiness. Retain two fresh passes, final barriers, admission/cleanup and independent enqueue/launch validation. Tasks 4.3/4.4/6.2/6.4; ICL-2/5, PIL-46/49. |
| Combined Render/Outputs and narrow post-save package reads | Preserve one inspection per refresh and task recommendation adoption without refetch; distinguish save success from readiness success and guard late project/boundary/revision responses. Tasks 5.3/5.4/6.2; ICL-4, PIL-48. |
| Current Narration next-action and pronunciation controls | Preserve stale script → audio, older numeric-bound timing → timing generation, real numeric blockers → pronunciation review, and optional versus required occurrence labels. Add boundary review without routing unrelated recovery into it. Tasks 5.1/5.2/5.4; ICL-4, PIL-48. |
| Inspection and process policy | Renderer/worker/workflow readiness is now 60,000 ms, discovery at most 5,000 ms and remaining budget. Explicit acoustic generation/preview owns its own cancellation/process limits; do not apply readiness timeout to model execution by accident. Tasks 3.4/4.1/6.1/6.4; ICL-2/3, PIL-46/47. |

All affected public operations remain owned: numeric read/set/revoke/preview and
narration/timing/export/generation are already reachable; acoustic boundary
read/confirm/revoke/audio preview still need this change's public/default wiring.
No newly unexposed dependency capability or ownerless future capability was found.
No new provider, model, credential, environment variable, port or feature flag is
introduced. Existing pinned assets/runtime, containment and writable review storage
still require the planned first-use/permission/cancellation tests. No task is
checked or integration record closed by this planning refresh.

## Apply baseline reconciliation — 2026-11-08

The readiness change is now archived at `../archive/2026-11-07-render-readiness-timeout/`, rather than active as stated in the historical planning refresh. Its current canonical specs and `evidence/policy-60s.md` agree with the 60,000 ms source budget. See [task 1.2 comparison](evidence/baseline-comparison.md); prior execution history is unchanged.


## Approved recovery revision — 2026-11-08

The user selected [the revised recovery sequence](recovery-policy-revision.md)
after task 3.5: automatic first, explicit human listening for eligible uncertain
points, otherwise source-valid unchanged-audio omitted pauses. New pending 4.0
owns contract/version/reader revisions; 4.5 owns omission/visual timing/current
validation. Sections 5–6 explicitly cover optional review and actual mixed-outcome
video production. All eleven completed task texts/check states are preserved.

No new provider/model/credential/env/port dependency or declared blocked-by change.
Model/setup/source/current timing/reference/ownership/order/coverage/storage failures
retain actionable hard blocking behavior; omission is allowlisted for pause-specific
failure only. Existing 60-second read-only/five-second discovery, actual authority
checks and independent launch validation remain. ICL-1/2/4/5 and PIL-45/46/48/49
carry the revised runtime scope without closure; ICL-3/PIL-47 retains setup owners;
ICL-6 owns explicit canonical merge of total-silence, visibility and coverage changes.
Historical Phase 1 policy/contracts/evidence remain unchanged; a new policy identity
and versioned readers precede new writers. Planning approval is not listening,
automatic acceptance or production proof.
