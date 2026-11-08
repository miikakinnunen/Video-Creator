# Task 3.5 — Bounded difficult-transition feasibility investigation

> Completed investigation; [report](evidence/feasibility-report.md). Its original
> outcome stays inconclusive. The later [approved policy revision](recovery-policy-revision.md)
> records the user’s disposition and governs remaining work; this plan is historical
> investigation authorization, not a pending gate or new safety proof.

## Purpose and authorization

Answer: **Can the current approach establish one safe, recoverable difficult
transition under the evidence and safety requirements this change already chose?**
The user approved inserting this investigation before Section 4. This document
plans the work; no investigation result, source availability or listening approval
is claimed. Tasks 3.1–3.4 remain complete. Existing safety/capability specs and the
empty `contextual-boundary-v1` automatic qualification list remain unchanged.

## Primary sample and scope

- Primary case: the originally reported scene-1 → scene-2 boundary, outgoing
  **“looks.”**, incoming **“Schrödinger”**. Locate and verify the actual source WAV(s),
  raw timing, current reconciliation, approved wording and scene ownership first.
  Read operator inputs only to make a disposable copy; never edit the original
  project, approvals, recordings, timings, exports, decisions or packages.
- Availability and provenance are **unconfirmed**. The existing portable corpus
  lacks an actual accented-name recording. If the original cannot be recovered,
  record the missing inputs and an inconclusive result. Ask for the identified
  input or a decision before substituting another example. An easy synthetic
  positive cannot stand in for this failure.
- Bound this pass to **one primary transition**, the existing **100/180 ms crops**,
  one known-safe control and one unsafe speech-interior control with explicit
  label provenance. Reuse repository-owned control audio where appropriate. Avoid
  open-ended threshold searches, new model/provider comparisons or corpus expansion.
- Use the existing installed pinned model/runtime and native media tooling. No
  implicit downloads, TTS, Whisper/re-alignment, source regeneration, production
  policy changes or review/runtime/UI implementation. Missing setup is a recorded
  prerequisite, not permission to change the environment silently.

## Investigation procedure

1. Freeze source hashes and identities, copy required inputs into a disposable
   directory, and reproduce the current failure through the actual public acoustic
   path. Capture exact affected side/word, each crop's measurements and current
   diagnostic causes; do not assume the historical combined message is current.
2. Inventory the evidence available from the pinned model, including internally
   computed alignment information versus fields actually emitted. Establish whether
   independently timed endpoint/flanking-anchor support can be justified. A word
   mean, first/last score, whole-word support or an endpoint-shaped object is not
   independent safety proof. Document the provenance and limitations of every claim.
3. Inspect the native source interval and establish reference/listening labels with
   explicit provenance. Record what was actually listened to, by whom/how and any
   endpoint uncertainty. Never claim human/operator review without that review;
   unavailable required labels make the conclusion inconclusive.
4. If evidence permits, derive **one candidate** in the disposable probe and check
   all existing guards: complete original ownership and completed-thought order,
   two agreeing crops, independent endpoint/anchor support, all-channel native PCM,
   unique guarded quiet interval, source intersection, bounded endpoint movement,
   adjacent-group order and exact source coverage. Preserve all ten existing limits.
   Controls must retain their expected safe/unsafe outcomes with no false success.
5. Construct a disposable sample-preserving cut/pause demonstration only when its
   prerequisites pass. Compare reconstructed native PCM with original PCM exactly,
   account for added silence separately, and record actual listening/inspection
   findings. No active project/timeline/package publication. Remove disposable
   working copies after freezing sufficient reproducible evidence.
6. Write `evidence/feasibility-report.md`, complete the exploratory task only after
   its findings are durable, and stop for the user's decision before 4.1. If a
   material evidence/acceptance design change is needed during the investigation,
   document the proposed change and pause before implementing it.

## Outcomes and evidence required

| Outcome | Required finding | Consequence |
|---|---|---|
| Demonstrated | The original difficult case is reproduced; one candidate has independently justified required support, passes every existing native guard and labeled controls, preserves source samples exactly, and has documented listening/label provenance. Remaining lexical uncertainty and the intended strict/reviewed/contextual route are identified explicitly. | Present the report for a user decision on proceeding and any necessary artifact updates. A probe success neither changes the production policy nor qualifies an automatic family. |
| Not demonstrated | Available, verified inputs produce a reproducible unmet guard, unsupported endpoint/anchor inference or unsafe result in this bounded pass. | Record measurements, counterexamples and the precise design limitation. Ask whether to revise the approach or narrow the promised recovery before Section 4. Do not claim universal impossibility. |
| Inconclusive | Original audio/bindings, required labels, runtime prerequisites or another necessary input cannot be established. | Identify the exact missing input/evidence and ask whether to obtain it, explicitly change the sample/scope, or narrow the change. Do not count the case as safely recovered or failed feasibility. |

Completing task 3.5 means **the investigation and report are complete**; it does
not mean the recovery capability is delivered. Starting Section 4 requires an
explicit user decision based on the report. Success on one case does not replace
the existing requirement for versioned positive/negative qualification before any
new automatic acceptance family, or later runtime/end-to-end proof.

## Report contents

Record exact input paths/provenance/hashes (without requiring disposable paths to
survive), reproduction commands and outcomes, source ownership, per-side/per-crop
measurements, independently justified versus missing evidence, control labels and
results, candidate/guard outcomes, PCM reconstruction hashes and listening findings
where executed, cleanup, limitations and outcome. Recommend the next decision and
identify any required policy/design/spec/task changes. Record the user's subsequent
disposition separately; absence of a reply never opens the Section 4 gate.

## Ownership

Task 3.5 owns the bounded feasibility report and recommendation under
[ICL-1](integration-ledger.md#icl-1) / PIL-45. [ICL-2](integration-ledger.md#icl-2) /
PIL-46 carries the dependency on a user-disposed result before review runtime.
Setup, broad acceptance and final closure retain their existing 4.1/6.1/6.3/6.4
owners. No new dependency or closure/deferral status is introduced.
