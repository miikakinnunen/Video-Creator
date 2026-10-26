# Planning audits

## Baseline and existing work

Spec index inspected: 14 capability files, 3,133 lines. Targeted full context: narration-subtitle-pipeline and production-timeline; shell narration/action requirements; scene-pacing narration/timeline/shell requirements now synced to canonical specs. Contradiction pass covered editorial approval, manifest, render-package, renderer and quality requirement headings; package identity/immutable-history and existing publication readability contracts constrain successors.

`add-natural-scene-pauses` was synced to canonical specs and archived on 2026-10-25 at `openspec/changes/archive/2026-10-25-add-natural-scene-pauses/` with all 23 tasks complete. The canonical requirements in `openspec/specs/` are the implementation baseline for both independent proposals; the archive preserves tasks, ledgers and execution evidence. The acoustic proposal deliberately modifies the canonical refined-boundary requirement because blanket weak-character rejection is the behavior being changed. Apply must compare each new delta against this synced baseline, retain unaffected requirements/scenarios and preserve the archive without rewriting or reopening its execution history. No further sync or archive of the baseline change is needed.

The two new proposals have recommended implementation order, not formal blocked-by links. Both can consume the current effective-word interface. The second additionally verifies the first's versioned result once available; neither introduces a circular dependency. New work is owned by the named proposal below, with no ownerless planned deferral.

Session changes remain uncommitted partial implementation: caption reconciliation/equivalence/tests; acoustic-reference encoder, contexts/evidence validation, acoustic worker frame intersection/tests. Session tests and the workstation model installation do not close any new obligation. No new implementation was performed during proposal authoring. No new models, credentials or configuration knobs are requested.

## Dependency-surface audit

There are no formal blocked-by changes; the scene-pacing baseline is already synced and archived. Audit the actual consumed upstream interfaces rather than inventing a linear dependency.

| Existing public interface | Current/change consumption and ownership |
|---|---|
| Narration generate and regenerate segment | Existing routes/commands remain available; unchanged source producer, no new control needed. Caption change verifies no accidental inference during cached refresh. |
| Preview, read stage/readiness/render-preflight | Existing shell and consumers remain reachable; caption change preserves warnings/freshness, acoustic change adds typed boundary/review diagnostics. |
| Timing generate and explicit reuse-current | Caption proposal Tasks 3.1–3.3 own service/route/client/command/secondary control closure, PIL-44. Acoustic proposal consumes validated effective words, PIL-43. |
| Subtitle JSON/SRT/VTT export | Caption proposal Tasks 3.2–3.3 preserve one effective word result; acoustic proposal Tasks 4.4/6.2 prove production mapping and readiness, PIL-43/PIL-46. |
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
| Reconciliation algorithm version and hashes | Version-aware legacy/current readers; tampered/stale envelopes request explicit refresh | Caption Tasks 2.4/3.1/4.2, PIL-44; acoustic Tasks 2.1/6.2 consume. |
| NARRATION_PYTHON and runtime/narration/.venv | Validate executable/package/runtime identity and show exact setup guidance before refinement | Existing pinned runtime; acoustic Tasks 3.4/6.1, PIL-47. |
| XDG_CACHE_HOME/default acoustic model directory | Missing/invalid hash produces tool-specific setup, not content mismatch or automatic download | scripts/setup_acoustic_alignment.py, runtime manifest; acoustic Tasks 3.4/6.1, PIL-47. |
| Pinned ONNX model/vocabulary and language support | Encoder and expected-evidence validation share policy; unsupported references retain exact token/segment | Acoustic Tasks 2.1/3.1/3.4/6.1, PIL-45/PIL-47. |
| FFmpeg/FFprobe, WAV/sample format | Tool validation and verified bounded PCM sources; unsupported media/tool yields recovery, no guessed time | Existing setup docs plus acoustic Tasks 3.2/3.4/4.1/6.1, PIL-47. |
| Project review/temporary storage and preview containment | Bound routes, permission/disk/write/concurrency/restart failures actionable; no mixed current state | Acoustic Tasks 4.1–4.4/6.1; PIL-46/PIL-47. |
| Credential/provider/network/port/feature flag | No new credential, paid provider, runtime network call, port or feature flag. Explicit setup download is separate from generation. | Existing HTTP server and local runtime retained; both final audits recheck any implementation dependency addition. |

Every identified prerequisite has a planned validation and discoverable setup/documentation task. All new wiring obligations remain Open; existing setup documentation is not treated as proof that the new recovery path works.

## Ledger reconciliation

The complete project Record Index and active record owners were read. Relevant archived baselines PIL-7/8/9/31/38/39–42 were inspected by ID, not by loading the archive wholesale. Their historical closure is not reused as proof of these extensions. New independently scoped obligations PIL-43–48 are Open; existing PIL-6/36/37 deferrals and archived records remain unchanged. The project archive needs no rewrite or reopening for the planned extensions.

## Change ownership and planned closure

This change owns model-reference compatibility, calibrated contextual boundary verification, typed diagnostics, operator-reviewed decision authority/history, safe preview, runtime/UI reachability and clean-environment setup. PIL-45–48 and local ICL-5/PIL-43 cover the complete interface handoff; local ICL-6 owns the contextual-policy overlap with the synced canonical baseline. Generic sentence-edge substitution and caption algorithm-2 production belong to `improve-caption-boundary-reconciliation`. Review does not bypass unsupported text, model/tool absence, stale media or speech/coverage constraints. No automatic acceptance family may ship without its evaluated criteria and negative tests.

## Caption apply ownership clarification — 2026-10-26

Caption task 4.3 separates PIL-43's current caption/pacing-consumer implementation from this proposal's new acoustic review/package consumption. ICL-5 now links PIL-49 (Open), with unchanged Tasks 2.1, 3.1, 4.4 and 6.2 owning new end-to-end authority. PIL-43 remains the existing upstream caption capability consumed here; its closure cannot establish this proposal's new acceptance. Caption compatibility proof is [caption task 3.4](../archive/2026-10-26-improve-caption-boundary-reconciliation/evidence/phase-1.md#task-34). No sibling implementation task is checked by that proof.
