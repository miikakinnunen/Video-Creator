# Phase 3 evidence

## Task 5.6

2026-10-31 resumed from the incomplete Phase 3 handoff. User approved treating
commit `72c1600` (clean workspace) as the saved baseline with “yea continue”.
The handoff's uncommitted-work statement is historical. Existing interface,
version and one-task-at-a-time approvals remain binding; build is `npm run build`.

Classification: **verification**, completion level **runtime capability**.
This task exercises already implemented public legacy pronunciation recovery.
No synthetic RED is useful for verification of existing behavior. If this
classification is wrong, the real startup/HTTP/client/browser lifecycle,
semantic/race checks and independent package/cut preflights will expose it;
any discovered behavior correction must start with public RED.

Ledger delta: no status transition. Existing ICL-1/2/3/6 and PIL-45/49/48/55
remain In progress pending actual legacy listening/browser/package acceptance.
No dependency introduced; normal pinned runtime, native previews and disposable
storage remain applicable. No declared blocking change.

### Resume and frozen listening fixture

Handoff focused command (six exact files listed in `handoff.md`) first returned
108 passed / one `listen EPERM` before socket bind in the sandbox. Same command
with loopback access: **PASS, six files / 109 tests, exit 0, 19.82 s**.
`python3 openspec/changes/resolve-numeric-acoustic-references/evidence/task-54-audit.py`
also PASSes: 177 links/anchors, 56 unique indexed records; project 2 Open /
4 In progress / 3 Deferred / 47 Closed, local four In progress / three Closed.
Original operator WAV and model/policy hashes match. Old six-WAV temporary cache
is absent; no new cache-reuse or recognition-acquisition claim is made.

`env NODE_ENV=test node --import tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-56-legacy-probe.mts`
with loopback access: **PREPARED_AWAITING_LISTENING**, exit 0. First invocation
stopped on a probe-only approval discriminant assertion (`current`, not `found`)
before recovery/model calls; corrected invocation preserves all actual checks.
[Report](task-56-legacy-result.json), [probe](task-56-legacy-probe.mts).

Fixture limitation: explicitly **controlled legacy-format real-speech replay**,
not six distinct historical recordings or unknown historical TTS provenance.
The task-5.5 captured original WAV/raw phrase is copied into six fixture sections
with IDs/project/script approval rebound only during setup. Schema 2 state has
no speech plan, choices or historical numeric authority. The captured numeric
digit text, confidence and measured support are unchanged. Exact inputs freeze
before any recovery, with hashes in the report. Normal startup/real HTTP/client
read returns 18 occurrences, revision 0, empty history. Three hook previews are
native sample-identical slices of the captured source. **TTS 0 / ASR 0**.

Durable actual application previews: [year](task-56-preview-year.wav),
[twelve](task-56-preview-twelve.wav), [percentage](task-56-preview-percent.wav),
and [full source context](task-56-source.wav). Human listening was requested
before any confirmation/save. Neither model intent nor automated browser
playback constitutes this acceptance. Task remains unchecked pending the result
and the remaining browser/save/reload/revoke/race/cut/package proof.

Owned disposable root is recorded in the report and retained for continuation;
no server/worker is left running. Failed first setup root
`/tmp/caption-mounted-shell-ul2UPB` was removed after confirming it belonged
only to this probe. The frozen listening root remains retained, not running.

### Read-only browser and rejection acceptance

`env NODE_ENV=test node --import tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-56-prereview.mts`
with local socket/Chrome access: **PASS_AWAITING_HUMAN_LISTENING**, exit 0.
[Exact results](task-56-prereview-result.json), [probe](task-56-prereview.mts),
[desktop](task-56-desktop.png), [narrow](task-56-narrow.png).

- Real default startup → HTTP/client and public command read succeed.
- Custom year `nineteen ninety nine` for `1989` returns typed
  `numeric-semantic-conflict`, without a decision write.
- Expected revision 99 returns HTTP 409 / conflict.
- On an isolated complete copy, changing the registered source hash after
  reading the expression makes both old preview and set requests return
  HTTP 409 / conflict. The frozen listening source is not tampered with.
- Mounted 1440×900 and 390×844 UI offers existing-recording mode and native
  browser playback. Confirmation is disabled before playback; Save remains
  disabled without explicit confirmation, including after custom entry.
  Keyboard focus and narrow panel overflow checks pass. No confirmation is
  checked and no successful save is automated before the human result.
- Revision remains zero with empty history; all frozen state/raw/six WAV
  hashes match, browser has no page errors, **TTS 0 / ASR 0**. Isolated race
  copy and browser/Vite/backend processes are cleaned/stopped.

Actual listening remains required. Save/reload/revoke, successful cached
successor and independent unsafe-cut/package acceptance are not yet claimed.
Task 5.6 stays unchecked; no closure status or handoff changes.

### User listening acceptance — task 5.6

The user listened to the exact three linked native application previews and
replied **“all are correct”**. This accepts complete `nineteen eighty nine`,
`twelve` and `twelve point five percent` without clipped speech. Full source
context was also supplied. Acceptance applies to the preview hashes in
`task-56-legacy-result.json`; every cloned fixture section uses identical source
bytes and support. It establishes wording only, not cut safety or general
historical automatic eligibility. The browser recovery probe may now perform
the explicit listening-confirmed saves using this acceptance.

Focused acceptance command:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-choice-persistence.test.ts tests/32_resolve-numeric-acoustic-references/numeric-pronunciation-preview.test.ts tests/32_resolve-numeric-acoustic-references/numeric-controls.test.tsx tests/32_resolve-numeric-acoustic-references/numeric-readiness.test.ts tests/32_resolve-numeric-acoustic-references/numeric-caption-publication.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts --maxWorkers=2`
— **PASS, six files / 121 tests, exit 0, 8.07 s**. Covers simultaneous decisions,
commit-time source races, semantics/support/containment, obsolete UI replies,
current cache/publication and independent acoustic negatives. Supplemental
`/tmp/numeric-56-focused.log`. `npm run build` also PASSes after preparation;
no product source or test assertions have changed in task 5.6.

### Default startup decision identity — public RED and GREEN

The mounted recovery saved 14 occurrences while preserving the frozen inputs.
Its next refresh exceeded the probe's 5-second expectation, with committed
revision 14 retained. On restart, the next save returned **HTTP 503 /
numeric-storage-failed** and preserved revision 14. This second result is a
**product failure**, not timing/infrastructure. [Captured failure](task-56-restart-id-failure.json).
The preceding partial report is [retained](task-56-recovery-partial.json).

Root cause: `createLocalShellServerDependencies` defaulted to an in-memory
`local-shell-${++idCounter}` allocator. Restart reset the counter; the next
decision duplicated a historical ID, which `validDocument` correctly rejected.
Earlier fixture restarts injected their own stable allocator and did not prove
the unmodified default. History/schema validation is correct and stays strict.

This part of task 5.6 is reclassified **behavior**, runtime capability, with
ICL-6/PIL-55 still In progress. Coherent family: default startup saves a second
independent pronunciation after backend restart without reusing a durable ID,
while retaining the first event and invoking no synthesis/recognition.

Public RED:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-operations.test.ts -t 'keeps pronunciation decision identities unique' --maxWorkers=1`
— exit 1, **one failed**, six unrelated cases deselected, 1.53 s. First save
succeeds; second save through a newly constructed default runtime returns
blocked instead of revision 2. Same exact command after correction — **GREEN,
one passed**, six deselected, exit 0, 1.54 s. First historical event remains
deeply equal and the two new IDs are distinct.

Smallest correction: default startup emits `local-shell-${randomUUID()}`;
the explicit `createId` injection remains unchanged. Existing IDs/history are
not migrated, reinterpreted or overwritten. Public IDs remain opaque nonempty
strings with the same prefix; no route, persisted schema, policy, runtime
dependency or hard-to-reverse interface changes. The handoff collision regression
now injects the old restarting counter explicitly, retaining its original
collision/retry/native-byte assertions rather than assuming the default still
collides. Full affected startup/operation and whole-change regression follow.

Two earlier probe-only corrections preceded this diagnosis: compare actual
persisted editorial version metadata after validating the pre-import content;
open the desktop tab before switching to narrow width, where navigation uses
the mobile selector. No recovery decisions were written in those first attempts.
These corrections do not relabel the later actual HTTP 503 product defect.

### Task 5.6 scene consumer gap and interface pause

After 18 actual mounted choices, backend restart and cache-only refresh/export,
normal timeline generation returned `unsafe-scene-boundary` / `Ambiguous or
missing word timing` for the original `%` piece. This is a numeric scene-consumer
integration defect, not independently failed native PCM evidence. Source
caption/narration preflight remained ready; workflow package preparation and
production render preflight were blocked. The initial probe incorrectly
expected source narration preflight itself to be blocked too; the recorded
ready result correctly distinguishes those layers. [Actual report](task-56-scene-blocked-result.json).

The user approved the concrete [scene-piece contract](../task-56-scene-piece-proposal.md)
with **“Approve this approach”** after a required material-interface pause.
Contract is frozen in the inventory/design/current timeline spec before code
edits. Same public matcher signature/results, numeric/legacy versions and
model/PCM/cut policies remain. This task's second coherent behavior family is
original numeric piece validation in semantic scene matching.

Public RED:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-scene-boundaries.test.ts --maxWorkers=1`
initially **two failed / five passed**, then before implementation expanded to
**seven failed / seven passed**. The positive real capture rejects a valid
percentage; the missing-symbol negative incorrectly matches copied effective
claims. Other failures cover split sign/currency/date/repeated pieces. No
product code was weakened to manufacture RED.

Implementation in `scene-speech-boundaries.ts` derives the existing shared
original numeric projection for current schema 3/algorithm 4 only. It verifies
original group membership/order/phrase IDs/outer support and complete phrase
coverage before accepting an otherwise nonlexical numeric piece. One effective
group must own the entire expression; copied group claims or missing original
symbols block. Phrase-to-word comparison uses only proved numeric joins (also
needed for `21` / `st`). Every original provenance/finite positive duration/
ordering check remains unconditional. Legacy behavior is unchanged; effective
groups still flow through the same complete-thought/linkage and acoustic/PCM
planner. No internal measurements or safe-cut confidence are invented.

Same focused command now **PASS, 16/16**, exit 0, 443 ms. Scenarios include all
above families, changed/missing symbols, phrase conflicts, stale group support,
overlap/nonfinite timings, missing proof, nonnumeric symbols, internal bundle
cut rejection and unchanged legacy symbol validation. A new-test union-access
build error was corrected by explicitly narrowing the current proof.

Affected startup/numeric correction selection before this second correction:
28 files / **974 tests PASS**, exit 0, 41.68 s; `/tmp/numeric-56-affected.log`.
After the scene correction:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-scene-boundaries.test.ts tests/32_resolve-numeric-acoustic-references/split-numeric-measurements.test.ts tests/29_add-natural-scene-pauses tests/31_reconcile-anchored-caption-spans --maxWorkers=2`
with normal process access — **46 files passed / one existing opt-in skipped;
470 tests passed / two existing opt-in skipped**, exit 0, 115.09 s.
The sandbox run's producer subprocess empty-output/worker-startup failures did
not reproduce with required process access; no producer/test assertion changed.
`npm run build` PASSes after the test type fix. Full regression remains required.

Unaffected revoke acceptance: [probe](task-56-revoke.mts),
[result](task-56-revoke-result.json), [mounted reload](task-56-revoked-desktop.png).
The browser revoke committed revision 19 but its immediate display expectation
timed out; read-only continuation/reload verifies `revoked` in mounted UI and
public default startup, all first 18 events retained, exact history across
backend restart, package/render blocked, **TTS 0 / ASR 0** and all original
WAV/raw/script content unchanged. The initial probe used a nonexistent client
method before mutation and was corrected to `readNarrationReadiness`.
No second revoke was blindly submitted after its committed response/display
uncertainty. The broader successful pacing/package successor and genuinely
independent no-quiet negative remain in progress, with task 5.6 unchecked.

### Task 5.6 runtime completion and lifecycle closure

The approved scene-consumer correction is implemented and current. Final public
group-support follow-up added a nonfinite effective-group timestamp case:
same `numeric-scene-boundaries.test.ts` command first **one failed / 16 passed**,
then **17/17 PASS**, exit 0, 448 ms, with explicit finite group endpoints before
outer-support comparison. All original timing checks and policy versions remain.
`npm run build` PASS, exit 0 after all task source/test changes.

Acceptance-to-proof map:

- **Listening/select/custom/save/reload:** user's exact native-preview acceptance
  above → mounted custom year/candidate percentage/cardinal selection → 18 exact
  occurrence-bound decisions, preserved through actual default backend restart.
  [Captured initial recovery](task-56-scene-blocked-result.json). Initial TTS/ASR
  provenance is intentionally absent in this legacy-format fixture; recovery
  never adds a fictional plan. Every section reuses the same captured real WAV;
  this is six independently bound fixture sections, not six unique recordings.
- **Semantic and decision/source races:** real HTTP/client semantic conflict,
  obsolete expected revision and isolated changed-source preview/set rejection
  [pass](task-56-prereview-result.json). Current 121-test selection also exercises
  simultaneous mutations, commit-time source races, immutable prior bytes and
  obsolete project/read/action/preview guards. Default restart ID defect has
  public RED→GREEN and the real successor now saves beyond prior counter IDs.
- **Cached captions/display/support:** explicit reuse-current refresh and normal
  exports preserve `In 1989, the rate was 12.5% for 12 people.` with exact original
  raw timing/WAV identities, complete group IDs/support and no speech plans.
  [Frozen raw](task-56-frozen-raw.json), [exact initial schema-2 state](task-56-initial-state.json).
- **Real pacing/package readiness:**
  `env NODE_ENV=test node --import tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-56-recovery.mts --successor`
  establishes the corrected default graph → cached captions/export → native
  pacing → real prepared request/visual producer → finalized/imported/approved
  **structural** package → ready execution input across restart. [Report](task-56-package-result.json),
  [manifest](task-56-package-manifest.json). Package hash
  `sha256:5462fbc1eb2cd664e5e496f83d744b3b9ff705a1fd0d948b1bf09464fc5eccb6`;
  18 protected file entries. This proves production packaging contracts, not a
  creative or final-video render. The shared helper's generic synthetic/silent
  fixture report wording is not evidence that these actual WAVs are silent.
- **No lost/reordered samples:**
  `node --import tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-56-native-proof.mts`
  PASS, exit 0. All **11 actual materialized source ranges / 645,120 native
  frames** reconstruct the six original source WAV sample streams exactly,
  with contiguous ordered half-open frame ownership. [Exact proof](task-56-native-proof.json).
- **Revoke/reload/restart/frozen outputs:**
  `env NODE_ENV=test node --import tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-56-revoke.mts --package`
  PASS on read-only continuation after the mounted revoke committed revision
  **21**. [Report](task-56-package-revoke-result.json), [mounted state](task-56-package-revoked.png).
  Current history retains every prior event; public/mounted reload and default
  restart agree. Previously ready package request/readiness, execution input and
  render preflight become/stay blocked; every frozen member remains byte-identical.
  The immediate browser mutation display expectation timed out, as did the
  five-second initial page read in the package probe. Saved data was retained,
  no uncertain write was repeated, and explicit reload consistently restores
  current revoked state. This limitation is retained, not presented as a clean
  immediate-response timing assertion. [Partial report](task-56-package-revoke-partial.json).
- **Independent unsafe cut through mounted/production paths:**
  `env NODE_ENV=test node --import tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-56-unsafe.mts`
  **PASS**, exit 0. An isolated explicitly constructed negative copy changes only
  the tail after all measured speech to nonquiet PCM before freezing its new
  identities. Every accepted numeric preview hash/sample remains exact. It
  saves 18 compatible source-bound choices and refreshes captions from current
  raw timing. Actual timeline result remains **unsafe-scene-boundary** /
  **No complete native quiet interval satisfies independent ownership, guards
  and displacement**; mounted Narration shows the blocker alongside all saved
  choices, and package/render preflights stay blocked. [Report](task-56-unsafe-result.json),
  [browser](task-56-unsafe-desktop.png). The negative copy is removed; the original
  listening project is unchanged. No model/cut/PCM limit was tuned.
- **Calls/configuration:** every recovery, save/revoke, cache refresh, package
  and negative report has **TTS 0 / ASR 0** (sentinel adapters reject any such
  call). No download or provider switch. Nine actual offline missing/invalid
  first-use probes PASS and pinned installed narration runtime is `usable`:
  [first-use](task-56-runtime-results.json), [installed](task-56-installed-runtime.json).

Task's remaining verification is the prescribed whole-change final gate,
including full regression after both corrections. It is not waived by earlier
5.4/5.5 checks. No further implementation task begins; user task-by-task rule is
preserved. Current handoff remains unchanged until honest final retirement.

ICL-6 / PIL-55 closure checklist:
1. **Implemented:** revisioned semantic read/set/revoke/preview, source/occurrence
   guards, immutable history and safe startup IDs exist; both discovered defects
   have public RED→GREEN.
2. **Reachable:** default startup, service/commands, real HTTP/client and mounted
   desktop/narrow Narration recover actual played/listened source speech.
3. **Verified:** mapped lifecycle/races, restart, cached numeric captions,
   approved package/revoked successor, exact native reconstruction and actual
   no-quiet cut blocking pass. Immediate-display timing limitation stays explicit.
4. **Configuration-safe:** native preview is contained/bounded; actual nine
   first-use failures and usable pinned installed runtime have setup guidance.
5. **Dependency-complete:** every pronunciation operation reaches its intended
   consumer; saved wording never grants a cut. General contextual cut review
   and calibration remain independently sibling-owned, not prerequisite wiring.
6. **Current evidence:** this subject-specific acceptance map and exact reports
   support closure; generic suite success alone is not the basis.

All six pass for the scoped pronunciation lifecycle: **ICL-6 / PIL-55 → Closed**.
Task **5.6 complete**, **31/31 overall / Phase 3 7/7**. ICL-1/2/3 remain In progress
only for final scoped ownership/closure audit, with every numeric runtime path
above verified; ICL-4/5/6/7 are Closed. Project counts after this transition:
**2 Open / 3 In progress / 3 Deferred / 48 Closed**; local **three In progress /
four Closed**. Whole-change final gate starts next; no whole-change completion
or sibling implementation/closure is claimed here.

## Whole-change final gate

All **31/31 tasks** are checked following the task 5.6 acceptance map above.
`npm test -- --maxWorkers=2` with normal loopback/subprocess access — **PASS**,
exit 0, **409 files / 2,977 tests passed**, six existing opt-in files / eight
existing tests skipped, **345.75 s**; supplemental `/tmp/numeric-final-full.log`.
The new 17 scene-piece cases, restart-unique default ID regression and all four
installed-asset transport cases execute. No product/test source changes follow
the final 17-case support GREEN or this full run.
Post-suite exact build `npm run build` — **PASS**, exit 0 (`tsc --noEmit`),
supplemental `/tmp/numeric-final-build.log`.

The [whole-change contract/dependency/ownership sweep](../final-public-contract-audit.md)
records current complete discriminants, continuation contracts, setup and the
scoped split of delivered numeric PIL-57/58/59 from separately owned sibling
PIL-45/49/48. All six project/local cross-links are preserved; scoped records and local
ICL-1/2/3 are now Closed against the final suite/build/audit and closure map below.
Other substantive numeric runtime paths are verified and closed; unrelated
future sibling and Deferred capabilities are not claimed.

Fresh first-use nine-case failure checks PASS; installed pinned narration
runtime is `usable`, no downloads. Strict `openspec validate
resolve-numeric-acoustic-references --strict` and `openspec validate
improve-acoustic-boundary-recovery --strict` both PASS. CLI apply state is
`all_done`, 31 complete / zero remaining. Original source/cut/model/worker and
dependency-manifest checks pass; no threshold, grammar, provider or schema drift.

Final scoped closure checklist (ICL-1/2/3 → PIL-57/58/59):

| Check | ICL-1 / PIL-57 references/current authority | ICL-2 / PIL-58 captions/pacing/package | ICL-3 / PIL-59 reachable numeric recovery |
| --- | --- | --- | --- |
| Implemented | Shared semantic parser, bounded reading/choice authority, one request/expected resolver and current readiness bindings; source-proved scene-piece consumer now complete | Current/legacy complete support, cached exports, native pacing and immutable package successors consume exact numeric authority | Actual-expression diagnostics, real bounded preview, semantic choices, history and correct synthesis-versus-cache recovery mounted |
| Reachable | Normal startup, producer/timing/timeline/acoustic provider and standalone producer paths traced | Actual default HTTP/client legacy cache refresh → pacing → prepared/finalized/imported/approved structural package → restart/revoke | Real commands/HTTP/client/mounted desktop/narrow UI, listened original speech, select/custom/save/reload/revoke/restart |
| Verified | Phase 1/2 authority matrices, 5.3 real families/unsafe negatives, 5.5 real synthesis and 5.6 public RED→GREEN/current package/negative proof; full 2,977-test regression | Source/legacy matrices, 5.1 frozen-package flow, actual 5.6 645,120-frame reconstruction, current package readiness and byte-identical stale package after revoke | Phase 2 operation/race tests and task 5.6 actual human acceptance, 18 saved occurrences, semantic/source/revision negatives, immutable revoke/reload/restart and precise no-quiet browser/package block |
| Configuration-safe | No new model/provider/grammar; current nine missing/invalid first-use probes and usable pinned setup | Native media/FFprobe/FFmpeg and contained storage have current setup/failure/permission/recovery proof | Contained bounded PCM previews and revision/journal storage have cancellation/path/race/failure proof; no implicit model calls |
| Dependency-complete | All numeric consumed/exported operations wired; future contextual confidence stays explicitly PIL-45/sibling | All existing current numeric consumers wired; future contextual cut consumers stay PIL-49/sibling | All numeric controls wired; general candidate/cut-review presentation stays PIL-48/sibling |
| Current evidence | This map, inspected 5.3/5.5/5.7 proofs and mapped task 5.6 reports | Actual current reports/manifest/native reconstruction and complete regression/build | Actual current preview/user/browser/history/revocation/unsafe reports and full regression; immediate browser display-wait limitation retained |

All six checks pass for each scoped numeric record. **ICL-1/2/3 and
PIL-57/58/59 → Closed**, archived/indexed with exact reciprocal links. The shared
PIL-45/48/49 stay In progress under their existing sibling owner; this does not
claim its implementation. No required runtime path of this numeric change is
left Open/In progress or deferred to sibling cut review.

Existing scoped closures rechecked: ICL-4 setup/extension has current nine
failure/usable-runtime and one-authority/policy audits; ICL-5/PIL-54 real exact
synthesis/provenance/explicit-regeneration proof is inspected and protected by
current producer/full regression; ICL-6/PIL-55 actual legacy lifecycle/package/
unsafe acceptance is mapped above; ICL-7/PIL-56 bounded full-authority transport
proof and real-worker/cache report are inspected and current four installed-
asset regressions execute. No generic suite pass substitutes for these concrete
closure claims. All **seven local records Closed**.

Project final scope: **59 indexed IDs; 51 Closed / 3 In progress / 2 Open /
3 Deferred**. Remaining active Open/In progress records belong solely to
`improve-acoustic-boundary-recovery`: contextual calibration, general boundary
review/runtime/presentation and future cut consumers. They are unadvertised
future work, not dependencies needed to use the delivered numeric workflow.
Unrelated Deferred PIL-6/36/37 remain unconsumed, with their named manual-handoff,
video-intake and actual-screenshot-intake triggers and recorded graceful
manual/image-only/metadata-only behavior. No new deferral or ownerless path.

The original operator project/WAVs and all model/cut/runtime policy hashes remain
unchanged. The unavailable earlier six-WAV `/tmp` cache is honestly reported as
historical evidence only. Successful task 5.6 listening/project and negative
fixture roots are removed, all owned backend/Vite/Chrome/worker processes stop;
exact source/raw/initial state, captions, native range proof, package manifest,
paced timeline and lifecycle/negative reports are retained in this change.
[Cleanup](task-56-cleanup.json). No new phase handoff is created. The obsolete
task-5.6 resume instructions are preserved historically before being replaced by
the required final **Implementation verified** notice.

Final read-only indexed state/source/link proof is [final-state-audit.json](final-state-audit.json),
generated by `python3 openspec/changes/resolve-numeric-acoustic-references/evidence/final-state-audit.py --allow-handoff-update`.
It checks every index/record/status/location/local project mapping and current
evidence anchors, canonical scenario preservation, original operator WAVs,
unchanged policy/runtime files and dependency declarations. No completion
notice substitutes for a future `all_done` audit.

Final retirement/state audit **PASS**: 59 unique indexed records with exact
status/title/location and local links; **150 current file/anchor references**,
seven local Closed, project 51 Closed / 3 In progress / 2 Open / 3 Deferred.
Separate relocated/current-evidence link audit **PASS, 82 references**:
[final-relocated-links.json](final-relocated-links.json). Complete prior handoff
content and rebased links round-trip to its original hash before replacement:
[retirement manifest](final-retirement.json). One compact Implementation verified
notice remains; no active phase-resume marker, temporary handoff or owned runtime
process remains. Final strict numeric/sibling validation and `git diff --check`
PASS. CLI is `all_done`, 31/31; all final gates for this scoped numeric change
are verified. No product or test edits followed the passing full suite/build.

## Task 5.3

2026-10-30. Resumed the requested incomplete Phase 3 handoff on its matching
branch, with 27/31 tasks checked. Retained copies `sb3saW` and `Mk97JY` exist.
The workspace was clean at entry (the handoff's uncommitted-work description is
historical); the recorded contracts/code/proofs and ledger counts still match.
Reused Phase 3 interface approval and the user's one-task/ask-between-tasks rule.
No handoff replacement, next-task work or whole-change completion is authorized
by this task. Build check remains `npm run build`.

Initial classification: **verification**, runtime capability target. New tests
would be low-signal for unchanged behavior; real provider/planner results and
PCM equality assertions protect that classification. Existing ICL-1/2/4 and
PIL-45/49 are consumed; no new external dependency or cut policy is introduced.

### Resume proof

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-worker-transport.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts --maxWorkers=2`
— PASS, exit 0, **5 files / 52 tests**, 29.20 s; all four installed-model
transport cases execute. ICL-7/PIL-56 remains Closed. Shared ledger schema:
`/home/miika/project-skills/.claude/shared/ledger-schema.md`. Project active/index
`planning/integration-ledger.md`, archive `planning/integration-ledger-closed.md`:
**2 Open / 5 In progress / 3 Deferred / 46 Closed**. Local ledger:
**six In progress / one Closed**. No formal blocked-by change. Existing numeric
and sibling ownership remains unchanged; unrelated deferrals are not consumed.

### Real fixtures and worker acceptance

Explicit offline controlled synthesis used the installed hash-verified Kokoro
model/voices, `af_heart`, en-US, speed 1. **12 synthesis calls**: ten initial
utterances (nine numeric families/examples plus shared continuation), then two
for a corrected money fixture/continuation. **Zero recognition calls**. These
are disposable controlled whole utterances concatenated with a known native
gap, not historical ASR measurements, saved user choices, or task 5.5's
application-level provider/provenance acceptance. No internal word timing is
invented. Complete utterances remain indivisible support. Touching annotations
include half the known inserted gap to require independent refinement.

Reproducible helpers:

```sh
runtime/narration/.venv/bin/python openspec/changes/resolve-numeric-acoustic-references/evidence/task-53-recordings.py --output-directory /tmp/numeric-53-recordings
runtime/narration/.venv/bin/python openspec/changes/resolve-numeric-acoustic-references/evidence/task-53-recordings.py --output-directory /tmp/numeric-53-money --families money
node --import tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-53-worker-probe.mts /tmp/numeric-53-recordings /tmp/numeric-53-worker-result.json
```

The recording helper refuses an existing output directory; choose a new owned
root on reproduction. The final helper includes corrected money wording and
ordinal-based no-quiet fixture. The actual investigation used an initial fixture
without current reconciliation, then corrected the harness to consume public
algorithm-4 reconciliation/effective support, including its required original
`audioArtifactRef`. These invocation/data errors establish no product acceptance.
Initial money wording omitted required “and”; it was excluded and explicitly
resynthesized with supported wording, never relabelled as different audio.
An attempted system-Python fixture edit lacked soundfile; rerunning with the
documented pinned Python succeeded. No package installation/download occurred.

Actual final provider/planner outcomes, with exact inputs, context/wire references,
model/runtime identity, probabilities, source hashes and materialized plans:

| Family/example | Result | Proof |
| --- | --- | --- |
| `12` / twelve | Reference/provider verified; cut blocked by weak incoming CONTINUE character support (0.332/0.384) | [main](task-53-main-result.json) |
| `1250000` / one million two hundred fifty thousand | Real CTC-refined cut; native chunks materialized and source reconstructed exactly | [main](task-53-main-result.json) |
| `21st` / twenty first | Real CTC-refined cut; exact source reconstruction | [main](task-53-main-result.json) |
| `1989` / nineteen eighty nine | Real CTC-refined cut; exact source reconstruction | [main](task-53-main-result.json) |
| `-12.50` / minus twelve point five zero | Reference/provider verified; cut blocked by weak characters/crop evidence | [main](task-53-main-result.json) |
| `12.5%` / twelve point five percent | Initial semantic completion bug; fixed below, then real CTC-refined cut and exact source reconstruction | [percentage rerun](task-53-percentage-result.json) |
| `USD 12.50` / twelve dollars and fifty cents | Real CTC-refined cut; exact source reconstruction | [money](task-53-money-result.json) |
| `1989-06-04` / June fourth nineteen eighty nine | Real CTC-refined cut; exact source reconstruction | [main](task-53-main-result.json) |
| `007` / zero zero seven | Real CTC-refined cut; exact source reconstruction | [main](task-53-main-result.json) |
| Silent numeric audio with TWELVE reference | Cut blocked; outgoing character support is zero | [main](task-53-main-result.json) |
| No quiet interval in otherwise accepted ordinal audio | Both crops pass unchanged character/mean limits; actual native-PCM/ownership check blocks | [PCM negative](task-53-pcm-negative-result.json) |

**Seven accepted cuts / 515,868 original frames** reconstructed byte-for-byte
from actual independently FFprobed materialized source chunks. Complete contiguous
native coverage begins at frame 0 and ends at each original frame count. Hashes
of restored PCM equal the original decoded PCM; source WAVs and all input
support/display/IDs remain unchanged. The inspection emits playable paced WAVs
by placing planned zero frames between those native chunks. No lost/reordered
source samples, trimming, resampling, or model-authored cut permission is used.

No-quiet negative uses gap amplitude **66/32768**, above unchanged `.001` PCM
limit. Its outgoing crop minima are 0.907/0.922 and means 0.975/0.974; incoming
minima 0.923/0.933 and means 0.987/0.990. It therefore reaches and fails the actual
native quiet-interval guard independently of reference/character success.
Initial no-quiet cardinal audio also blocked, but weak characters made that
insufficient to isolate PCM safety; the ordinal successor supplies that proof.

Across investigation runs there were **18 public-provider worker executions**
(5 initial + 9 corrected main + 1 money + 2 percentage/old negative + 1 final
PCM negative). All use the real unchanged pinned worker; none injects model
scores. [Compact final map](task-53-summary.json) selects successor proof instead
of treating the main report's pre-fix percentage rejection as current behavior.

### Historical lexical probe and source preservation

`runtime/narration/.venv/bin/python tests/32_resolve-numeric-acoustic-references/evaluate-pinned-candidates.py --audio /tmp/numeric-52-project-sb3saW/story-of-jesus/artifacts/narration/audio/script-timeline.wav --model-directory /home/miika/.cache/video-creator/narration/acoustic-edges/wav2vec2-large-xlsr-53-english-1069a135 --output /tmp/numeric-53-historical-candidates.json`
— PASS, exit 0, **12 paired-crop lexical cases**, one separately counted worker
probe process. [Result](task-53-historical-candidates.json) includes true TWELVE,
competing ONE TWO/THIRTEEN/TWENTY, nonnumeric child and silence. It reproduces
the conservative empirical limits: **no automatic historical family qualifies**.
This is standalone lexical evidence, not safe-cut or listening acceptance.

[Source audit](task-53-source-audit.json): all six operator-project WAV hashes and
all six retained-copy WAV hashes match the original capture. Retained raw hash
remains `794abd777e3231483d3c53ffbc24b06494f1f7959e44affbba70e635c059bb55`.
No operator project, retained raw alignment, editorial/approval or frozen package
was mutated. The established real-project scene-5 native quiet-interval blocker
remains independent; no six-WAV paced/package/render success is claimed.

### Percentage sentence completion — public RED and GREEN

The real percentage fixture exposed an observable defect: reference resolution
correctly emits TWELVE POINT FIVE PERCENT but `matchSceneSpeechBoundaries` rejects
`12.5%. Continue.` as lacking a complete thought. Reclassified this discovered
behavior family to **behavior**, preserving the existing interface/versions.
GIVEN a complete percentage at sentence end, WHEN scene boundaries are matched,
THEN terminal punctuation is recognized after `%`, while original complete-group
IDs/support remain indivisible and a bare percentage/comma remains nonterminal.
This implements an existing supported-expression contract; no new seam, cut
policy or major unresolved design decision is introduced.

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-boundaries.test.ts --maxWorkers=1`
— meaningful **RED**, exit 1: **four terminal cases failed / two negatives passed**.
All failures are the actual public unsafe-boundary rejection, not fixture setup.
Minimal fix in `src/timeline/scene-speech-boundaries.ts`: skip a `%` suffix after
a numeric token when checking the following sentence punctuation. Still require
terminal punctuation, preserve abbreviation/decimal protections and complete
measured-group ownership; no numeric parser/reading grammar or policy change.

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-boundaries.test.ts tests/29_add-natural-scene-pauses/pacing-boundaries.test.ts tests/29_add-natural-scene-pauses/pacing-plan.test.ts tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts --maxWorkers=2`
— **GREEN**, exit 0, **4 files / 47 tests**. Maps `.`, `!`, `?`, quoted period,
bare-percent/comma negatives, unchanged original IDs/support and existing semantic
boundary/planner/span protection. Real percentage rerun then passes independent
worker → planner → materialized PCM reconstruction. No thresholds changed.

`npm run build` — PASS, exit 0, `tsc --noEmit`, after changing the regression
fixture to compose immutable inputs; the initial fixture mutated readonly
properties and was correctly rejected by the compiler. No product type issue.

### Listening and remaining completion state

Focused verification:

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/29_add-natural-scene-pauses/pacing-boundaries.test.ts tests/29_add-natural-scene-pauses/pacing-plan.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts --maxWorkers=2`
— **1,002 passed / one infrastructure failure**, 28 files, 49.63 s. The existing
real-loopback operation failed `listen EPERM: operation not permitted 127.0.0.1`;
application assertions otherwise pass. Corrected invocation with socket access:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-operations.test.ts --maxWorkers=1`
— **PASS**, exit 0, **1 file / all 6 tests**, 30.67 s, including actual loopback
HTTP/preview metadata. The combined selection therefore proves **1,003 distinct
passing tests**; it is not represented as a single clean 1,003-test invocation.
Supplemental logs `/tmp/numeric-53-focused.log`, `/tmp/numeric-53-loopback.log`.
No automatic approval rejection occurred.

`openspec validate resolve-numeric-acoustic-references --strict` and
`git diff --check` — PASS. Source/index audit confirms 27 checked / four pending,
six local In progress / one Closed, matching project counts and unchanged
`handoff.md`. Worker/model/runtime/candidate policy, provider and acoustic limit
files are byte-identical to HEAD; only percentage semantic completion changes
product behavior. No public export, schema/version, runtime setup or cut
threshold changed. Full suite/build/browser/final ownership sweep remains 5.4
and the prescribed final gate; no whole-change verification claim is made.

At the initial verification boundary, task 5.3 remained unchecked pending actual
listening acceptance. This historical pending state is resolved below. The tools
here can inspect PCM/model evidence and prepare playback but cannot establish
that a human heard correct pronunciation/unclipped cuts. An asynchronous user
question requests this missing evidence; no listening confirmation is invented.

[61.55-second listening review](task-53-listening-review.wav) contains seventeen
tracks: numeric originals, source/paced pairs for the seven accepted cuts, and
an unchanged historical 27.8–29.0 s TWELVE excerpt. The
[track manifest](task-53-listening-review.json) records exact offsets/wording and
SHA-256 `9ff31c2d4d027fe54cbfbafc2d839331cc47c568a80de89258f954aeb9d20fc2`.
Cardinal/decimal recordings have no falsely accepted paced counterpart.

No ledger status transition: ICL-1/2/4 and PIL-45/49 retain this listening proof
and remaining final ownership checks; ICL-5/6 / PIL-54/55 retain 5.5/5.6 real
application-provider/legacy/browser acceptance. Seven controlled accepted cuts
do not qualify historical automation, cure the independent scene-5 blocker,
close sibling cut calibration, or waive 5.4/final gates. `handoff.md` stays
unchanged per the user's instruction. No next task began while this was pending.

### User listening acceptance and historical excerpt crop

The user reviewed the montage and reported: “from what i hear everything sounds
fine”, flagging only the historical excerpt near 60 seconds as sounding like
“emet twelve years old”. This accepts the seven source/paced comparisons; it
does not claim that a newly supplied contextual excerpt was independently heard.

The review montage's last track is an exact native-PCM copy of original source
**27.80–29.00 s**. Verified against the actual retained source bytes, it starts
inside original measured **him (27.70–27.94 s)** and ends inside **old
(28.56–29.04 s)**. Thus the reported clipping is caused by my review assembly's
arbitrary excerpt edges, not a pacing insertion, a changed pronunciation or
lost samples in any accepted cut. The historical snippet has no paced version
and was never safe-cut evidence. Its clipping was not a requested listening test.

Preserved the reviewed montage unchanged and supplied a separate
[fuller historical context](task-53-historical-context.wav), source
**26.94–32.64 s**, covering “Luke describes him at twelve years old, listening
and asking questions among the teachers in the temple.” Native PCM equality
and unchanged source SHA-256 are verified. The
[listening manifest](task-53-listening-review.json) records the user's exact
feedback, identified crop edges, replacement range/hash and precise acceptance
scope. No source audio, raw timing, synthesis or product code changed in this
follow-up, so no further behavior test run is necessary.

**Task 5.3 verified and complete — 28/31 overall; Phase 3 4/7.** Seven actual
refined cuts have both byte-level preservation proof and user listening
acceptance. Cardinal/decimal weak-evidence cases, silence and native-PCM
negatives remain correctly blocked; historical automation remains disabled.
The real-project scene-5 blocker and remaining final/provider/legacy/browser
owners remain explicit. No integration record transitions to Closed/Deferred:
local six In progress / one Closed, project 2 Open / 5 In progress / 3 Deferred /
46 Closed. Maintain `handoff.md` unchanged and ask before starting task 5.4,
as the user explicitly instructed.

## Interface approval and scope

2026-10-30. Completed Phase 2 resume; branch
`resolve-numeric-acoustic-references`, schema `spec-driven`, 24/30 tasks complete.
The user approved the Phase 3 interface checkpoint with “it does”. Scope is
Section 5, one task at a time starting 5.1; ask and wait between tasks. Preserve
the current handoff unless explicitly asked to stop/write one.

Approved approach: reuse existing service/command/default-startup/HTTP/client,
caption, pacing, package and render-preflight contracts and current versions;
exercise them in disposable `/tmp` workspaces. External provider/alignment
boundaries may be injected for fixture acceptance, with independent real-worker,
real-provider and actual-audio/listening proof remaining in 5.2/5.3/5.5/5.6.
Preserve source/editorial/WAV/raw timing and historical package bytes. No numeric
choice grants cut authority; automatic historical candidate eligibility remains
empty. Any discovered behavior defect requires public RED before changes.

Build check: `npm run build`. Test directory:
`tests/32_resolve-numeric-acoustic-references/`.

Project index `planning/integration-ledger.md`: 2 Open / 5 In progress /
3 Deferred / 45 Closed; archive `planning/integration-ledger-closed.md`.
Change-local `integration-ledger.md`: six In progress. Shared schema:
`/home/miika/project-skills/.claude/shared/ledger-schema.md`. No declared
blocked-by change. Existing numeric PIL-45/48/49/54/55 obligations are consumed
and carried to their exact Section 5 acceptance owners; sibling general cut
review/calibration remains separately owned. No status transition at approval.

## Task 5.1

Classification: verification — exercise already implemented public operations;
completion target: runtime capability. No new behavior test/RED is appropriate
for an acceptance probe. If classification is wrong, the public runtime probe
and existing numeric operation/readiness tests expose stale-authority,
publication or readiness failures; reclassify before any product fix.

Acceptance: normal startup/commands/HTTP/client, source cache refresh/export,
pacing/restart, package preparation and render preflight; unsupported/stale
decisions must block and preserved outputs must not become falsely current.
ICL-1/2/3 are consumed; their full closure and ICL-4/5/6 remain owned by later
Section 5 tasks. Execution results follow below.

### Executed checks and probe corrections

- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-operations.test.ts tests/32_resolve-numeric-acoustic-references/numeric-issue-recovery.test.ts tests/32_resolve-numeric-acoustic-references/numeric-caption-publication.test.ts tests/32_resolve-numeric-acoustic-references/numeric-readiness.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/23_repair-render-package-input-preparation/default-request-runtime.test.ts --maxWorkers=2`
  — PASS, exit 0, **6 files / 31 tests**, 29.77 s. Initial sandbox run passed
  30 tests but could not bind its loopback socket (`listen EPERM`); rerun with
  socket permission passed. Supplemental `/tmp/numeric-51-focused.log`.
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references --maxWorkers=2`
  — PASS, exit 0, **21 files / 910 tests**, 42.95 s. Includes overlapping checks
  from the focused selection; these are not 941 unique tests. Supplemental
  `/tmp/numeric-51-numeric.log`.
- `npm run build` — PASS, exit 0, `tsc --noEmit`.
  Supplemental `/tmp/numeric-51-build.log`.

Runtime command:
`env NODE_ENV=test ./node_modules/.bin/tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-51-runtime-probe.mts`.
Uses ephemeral loopback HTTP, real typed client/default graph, public numeric
commands, real package visual command/finalizer subprocesses, FFprobe/FFmpeg,
synthetic PCM and injected search/provider/alignment. `tsx` initially required
socket escalation for its IPC pipe; subsequent execution uses that permission.

Two probe findings were diagnosed before accepting results:

1. The existing pacing fixture defaults to `source-capture` visual requirements.
   Package preparation correctly returned `unsupported-visual-authoring` for all
   twelve scenes. The probe now imports/approves `generated-graphic` requirements
   through the public application before generating narration; no source fixture
   or product behavior was changed.
2. The first package was prepared, frozen, imported, approved and resolved ready,
   but a probe assertion incorrectly searched the entire rich-caption JSON for
   `twelve`. That JSON intentionally includes spoken-reference provenance.
   Corrected the assertion to inspect `cues[].text` for preserved numeric display;
   this agrees with the existing passing numeric-caption-publication check.

Both disposable projects were cleaned after failures. These were probe/fixture
acceptance corrections, not evidence of passing the unexecuted remaining steps.
No product source, cut threshold, policy, schema or runtime dependency changed.

The next run passed package restart/currentness, retrospective invalidation,
render blocking and zero-model cached successor preparation. Its later stale
request assertion exposed a probe transport error: spreading a command input
also sent `projectId` in the HTTP body. The route correctly returned HTTP 400 /
`invalid-request` (“project ownership comes from the route”), before the intended
revision conflict. The corrected probe separates command ownership from the HTTP
body. This is an acceptance-harness request correction against the already fixed
transport contract, not a changed application contract or a relaxed assertion.
The project was cleaned; no incomplete run is counted as final acceptance.

### Final runtime acceptance

The exact runtime command above — **PASS, exit 0**, seven recorded acceptance
checks, **41 live HTTP responses: 40 HTTP 200 and one expected HTTP 409**.
Durable [result](task-51-runtime-result.json) and runnable
[probe](task-51-runtime-probe.mts); supplemental `/tmp/numeric-51-runtime.log`.

Acceptance-to-proof map:

- **Default startup/commands/HTTP/client:** `pacingShellFixture` creates the real
  default service graph under `/tmp`; an additional owned Fastify server listens
  on an ephemeral loopback port. The real typed client uses network fetch;
  public `runNumericSpeechCommand` saves initial new-synthesis intent and reads
  it after restart. Source import/approval, narration/timing/export/timeline,
  numeric read/preview/set, workflow/package request/import/approval and both
  narration/renderer preflight routes execute through this graph. Existing
  `numeric-operations.test.ts` supplies read/set/revoke/preview and transport
  success/failure/restart coverage beyond this probe's selected command path.
- **Display/source exports/pacing:** digit-written `12` across six segments
  produces current numeric captions and schema/algorithm-3 pacing. Displayed
  paced cue text retains `12`; spoken-reference metadata legitimately retains
  `twelve`. Existing `numeric-caption-publication.test.ts` independently verifies
  source JSON/SRT/VTT, paced captions and reusable cache refresh. The final result
  records the exact numeric authority hash and unchanged pause/lead-in policy.
- **Package preparation and preserved output:** normal visual authoring CLI and
  finalizer produce a structural synthetic package, followed by normal HTTP
  import/approval. Real `resolveExecutionInput` is ready before and after restart;
  workflow package readiness is available. Snapshot checks retain every frozen
  manifest member, manifest bytes and original handoff request through all later
  operations. This is structural/package authority proof, not a creative render.
- **Changed authority cannot reuse ready outputs:** save a current retrospective
  reading with the original-support preview binding. Before refresh, workflow
  package request/readiness, explicit request creation, frozen execution and
  narration/renderer preflight all block. Cached timing refresh, source export,
  timeline generation and restart permit a distinct successor authoring request;
  the previous package still cannot execute as current. Original editorial set,
  six registered WAV files and raw alignment bytes remain identical. Provider/
  alignment counters remain **6/6** after initial fixture generation throughout
  save, refresh, restart and all rejection probes.
- **Unsupported/stale/tampered decisions:** obsolete mutation revision returns
  typed HTTP 409. Unknown document schema 999 and tampered immutable history each
  block all six production checks above after restart. Restoring the exact valid
  decision document restores successor request availability without reviving the
  old package or invoking models. Existing `numeric-choice-persistence.test.ts`,
  `numeric-issue-recovery.test.ts`, `numeric-readiness.test.ts` and
  `numeric-cache.test.ts` also pass actual source/choice staleness, semantic and
  unsupported-expression diagnostics, revoke/restart, ready-shortcut rejection,
  and compatible pause/cache reuse with changed-revision rejection. Thus a
  tampered-history case is not mislabeled as a genuine source-stale choice.
- **Cut protection:** existing passing numeric readiness/reference/policy and
  issue-recovery checks retain independent unsafe-cut rejection and no automatic
  historical family. The live probe uses ordinary quiet-gap pacing; it does not
  establish real CTC/crop/cut acceptance owned by 5.3.
- **Lifecycle/configuration:** both owned servers are closed and disposable
  workspace deletion is verified (`cleaned: true`). No repository operator
  project was used. Existing installed Node/tsx, loopback capability, FFprobe/
  FFmpeg and writable temporary storage were exercised. No new configuration,
  tool, provider, model, credential or download; documented first-use failures
  remain Phase 2 proof, with final complete resweep owned by 5.4.

### Completion and integration delta

**Task 5.1 verified — runtime capability**, 25/30 overall, Phase 3 1/6. This
task adds an inspectable runtime acceptance probe and evidence only; production
code and test suites remain unchanged. No full-change gate is claimed. The
focused/numeric suites and build above are the selected task checks; full suite,
browser and final ownership/delta audits remain 5.4.

ICL-1/PIL-45 progresses fixture reference/readiness/cache acceptance; independent
real-worker/cut proof remains 5.2–5.4 and sibling contextual calibration stays
separate. ICL-2/PIL-49 progresses source→paced export→frozen-package/restart and
invalid-authority blocking; actual-source/provider/legacy acceptance remains
5.2–5.6. ICL-3/PIL-48 progresses typed recovery through package/render preflight;
independent actual-audio/browser/listening proof remains 5.4–5.6. ICL-4/5/6 retain
their real-worker/final-audit/provider/listening owners without a closure claim.
All six local records remain In progress; project counts unchanged at 2 Open /
5 In progress / 3 Deferred / 45 Closed. No new or ownerless integration obligation,
no Closed/Deferred transition and no newly unexposed dependency operation.

Next task 5.2 requires user continuation confirmation under the recorded
task-by-task preference. The current completed-Phase-2 handoff is unchanged by
that preference; this task proof and task checkboxes are the current progress.

### Final task-state verification

- `openspec validate resolve-numeric-acoustic-references --strict` — PASS.
- `openspec instructions apply --change resolve-numeric-acoustic-references --json`
  — ready, **25 complete / 5 remaining**, 5.1 checked and 5.2–5.6 pending.
- `git diff --check` — PASS.
- Python 3 file/heading/index audit — PASS: **146 links/anchors**, 55 unique
  project rows with unchanged counts, six In progress local records and matching
  numeric project statuses, 25/30 task boxes, valid PASS JSON with seven checks /
  41 requests, deleted runtime root, no trailing whitespace, and `handoff.md`
  byte-identical to `git show HEAD:<path>`.

Only task/ledger Markdown, this phase evidence, the runtime probe and its JSON
result changed. No product/test source change followed the selected checks.

## Task 5.2

2026-10-30. User approved continuation after 5.1 with “continue”.
Classification: verification — real-project copy-only acceptance inventory;
completion target: runtime capability. No behavior change or new behavior test
is planned. If the classification is wrong, actual service results or protected
input hash assertions fail; diagnose before any product edit. ICL-1/2 are
consumed; independent cut/listening/provider and final-audit proof retains its
named later owners. No ledger status transition at task start.

### Source and raw-cache availability

Original source: `/mnt/e/Video_Projects/story-of-jesus`. All six WAV SHA-256
identities match the archived real-source capture in
`../../archive/2026-10-27-reconcile-anchored-caption-spans/evidence/phase-2-article-six-wav.json`.
The original has no `speech-alignment-raw.json`; the earlier
`/tmp/anchored-real-project-*` diagnostic roots are absent. Portable fixtures
cover only selected sections and cannot substitute for a six-section cache.

The probe therefore explicitly reacquires the missing raw alignment on a full
disposable project copy using the already installed pinned faster-whisper
adapter, then restarts with recognition forbidden and exercises `reuse-current`.
Acquisition calls are reported separately from cached acceptance; no zero-ASR
claim is made for the entire acquisition+probe run. This was announced before
execution. There is no implicit recognition fallback and TTS is forbidden for
both passes. Original source/editorial/WAV/approval inputs remain protected;
only copied diagnostic successors may change. The copy is retained for the
next real-worker investigation rather than treating `/tmp` as durable proof.

`runtime/narration/.venv/bin/python scripts/verify_narration_runtime.py --json`
— PASS, exit 0, usable/offline: CPython 3.12.13, faster-whisper 1.2.1 and pinned
tiny.en revision `0d3d19a32d3338f10357c0889762bd8d64bbdeba`, NumPy 2.2.6,
ONNX Runtime 1.27.0, existing Kokoro assets/voice and FFprobe. No package sync,
model download or new dependency/configuration.

### Runtime probe

`env NODE_ENV=test node --import tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-52-project-probe.mts /mnt/e/Video_Projects/story-of-jesus /tmp/numeric-52-project-result.json`

Uses the real default service graph, normal command-backed HTTP routes and typed
client, real pinned recognition during explicit acquisition, real acoustic worker
when requested, current caption/pacing/package/preflight operations and restart.
TTS always throws/counts if requested; cached recognition throws/counts. Acoustic
inference is independently counted and records actual request contexts; it is
not recognition or automatic lexical candidate selection.

### Executed result and acceptance map

The exact runtime command above — **exit 0, PROBE_COMPLETE**. This means the
requested inventory completed, **not** that pacing/package/render succeeded.
Durable [project report](task-52-project-result.json),
[offline runtime verification](task-52-runtime-setup.json) and
[runnable probe](task-52-project-probe.mts). Supplemental log:
`/tmp/numeric-52-project.log`.

- **Source/caption acceptance:** six original registered WAVs, total measured
  311.978668 s, match all six captured hashes. Explicit missing-cache acquisition
  succeeded with **six recognition calls / zero TTS**. After restart, explicit
  `reuse-current` timing and source JSON/SRT/VTT export succeeded with **zero
  recognition / zero TTS**. Raw alignment SHA-256
  `794abd777e3231483d3c53ffbc24b06494f1f7959e44affbba70e635c059bb55`
  remains byte-identical throughout the cached pass.
- **Six-section coverage:** current captions contain **99 cues**: hook 5,
  context 9, timeline 62, why-it-matters 8, competing-interpretations 8,
  grounded-conclusion 7. Reconciliation schema 3 / algorithm 4. The earlier
  98-cue report used a now-absent recognition capture; this is a new real
  recognition capture, not a reconstructed or byte-equivalent old cache.
- **Reference:** **907 groups resolve**, including measured `12` → model
  `TWELVE` from the approved `twelve` counterpart. Group
  `unit-script-timeline-85`, approved range 497–503, original word
  `word-script-timeline-13-4`, phrase `phrase-script-timeline-13`, measured
  28.10–28.36 s, confidence 0.9051521420478821. Captions retain the approved
  “Luke describes him at twelve years old,” wording. No digit stripping,
  original ID/timestamp/confidence rewrite, invented internal timing or
  fictional speech plan. Portable approved-word/recognized-digit behavior is
  separately protected by the existing regression selection below.
- **Candidate/review:** no automatic candidate selection, pronunciation save
  or listening confirmation was required to resolve this established counterpart.
  Numeric read reports ready. Automatic eligible families remain empty; this
  outcome does not qualify any historical candidate family.
- **Model/PCM:** **zero independent acoustic worker invocations**. The installed
  model files/source WAV identities passed the provider's pre-invocation checks,
  but its request-size guard rejected the complete context payload. Acoustic
  character confidence, crop agreement, refined native quiet cuts and listening
  remain **unassessed** in this run. This is a transport-size blocker, not an
  empirical unsafe-cut result or a missing-model diagnosis.
- **Pacing/package/render:** pacing and package request preparation return
  `unsafe-scene-boundary`: “Acoustic alignment contexts exceed the bounded worker
  request. Review scene/word grouping before regeneration.” Renderer preflight
  remains blocked by that upstream timeline failure plus absent package/approval.
  Restart preserves the same blocker and `review-pacing-failure` guidance;
  restarted workflow does not advertise package readiness. Reported scene-1 /
  script-hook attribution comes from the generic blocker projection and is not
  evidence that a measured cut there was evaluated unsafe.
- **Preservation/lifecycle:** complete original-project hashes before/after
  match; copied WAVs, source captures, editorial artifacts, approvals and any
  original frozen members are unchanged. Only listed copied narration diagnostic
  successors/registrations and the pacing blocker change. Original raw data did
  not exist; newly acquired raw data is unchanged in the cached pass. Owned
  servers closed. Diagnostic copy retained deliberately at
  `/tmp/numeric-52-project-Mk97JY/story-of-jesus` for the follow-up, with all six
  source-bound raw segments; the durable report remains authoritative if `/tmp`
  disappears. No original project input was changed and no package/render was
  falsely declared current.

`./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/portable-regression.test.ts --maxWorkers=1`
— PASS, exit 0, **1 file / 3 tests**. No product or test code changed; the task's
real runtime probe is its primary acceptance proof, not a repeated full gate.

### Request-size diagnosis and proposed correction

Read-only diagnosis command:
`env NODE_ENV=test node --import tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-52-context-size.mts /tmp/numeric-52-project-Mk97JY/story-of-jesus`
— PASS, exit 0. Uses actual persisted timing validated through public validators/
reconciliation and the runtime source reader, then the public boundary/context
builders. Its timing-reader boundary supplies that validated snapshot; it is a
size diagnosis, not another normal-startup acceptance or worker invocation.
[Exact result](task-52-context-size.json), [diagnostic](task-52-context-size.mts).

**Confirmed new numeric transport regression:** twelve contexts repeat the same
full 907-group authority, **384,044 bytes per context**, producing **4,638,420
context bytes** before the source envelope, above the unchanged **4,194,304-byte**
guard in `src/timeline/scene-speech-edge-provider.ts`. `createSpeechEdgeContexts`
in `src/timeline/speech-edge-contexts.ts` embeds the full authority on each
context. The worker does not consume `referenceAuthority`; full authority is
required by the TypeScript context/evidence validators and must remain there.
Counterfactual serialization without repeated authority is only **29,628 bytes**;
this was measured, not sent to the worker or accepted as cut proof.

This is owned by **this numeric change**, not silently assigned to sibling
contextual cut calibration. New **ICL-7 / PIL-56 Open** blocks full runtime closure.
Its corrective behavior follow-up is proposed **before 5.3**, with final proof
required at 5.4. Existing 5.2 is a verification inventory and does not authorize
silently changing the cross-language transport.

**Proposed artifact/interface amendment — pending user approval:** separate the
bounded worker request projection from the complete durable context authority.
Keep full current policy/choice/group ownership validation and context/evidence
hash binding; omit redundant full authority snapshots from the wire projection
(or carry a single shared authority/hash if worker validation needs it). Preserve
every original crop range, group reference/ID, source identity, request bound,
model/candidate/cut/PCM threshold and persisted reader compatibility. Begin the
correction with public provider RED that exposes this request-size regression,
then prove bounded request, shared request/expected references and stale-authority
rejection before rerunning the retained-copy probe without TTS/recognition.
No transport implementation, artifact contract or task-plan amendment was made
without that decision. This is not approval to raise the limit or truncate data.

### Completion and integration delta

**Task 5.2 verification inventory complete: 26/30 overall, Phase 3 2/6.**
The requested real-source/source-cache/reference/caption/pacing/package outcomes
and preservation proof are all captured; actual acoustic inference and production
success remain blocked. No new-cut or complete-production capability is claimed.
ICL-1/2 and PIL-45/49 progress real-source counterpart and cache/export acceptance;
ICL-4 records usable offline prerequisites, without claiming real cut evidence.
New ICL-7/PIL-56 is Open for the confirmed numeric request-size regression and
proposed corrective follow-up before 5.3/final 5.4 closure. No existing record is
Closed/Deferred. Counts: project **3 Open / 5 In progress / 3 Deferred / 45 Closed**;
local **1 Open / 6 In progress**. No new external dependency, configuration or
ownerless consumed surface. Original history and current handoff remain intact.

Pause before the material corrective decision/next task under the skill and the
recorded one-task-at-a-time preference. Task 5.3 has not begun.

### Final task-state verification

- `openspec validate resolve-numeric-acoustic-references --strict` — PASS.
- `openspec instructions apply --change resolve-numeric-acoustic-references --json`
  — ready, **26 complete / 4 remaining**, 5.2 checked and 5.3–5.6 pending.
- `git diff --check` — PASS.
- Python 3 link/index/source audit — PASS: **163 links/anchors**, 56 unique
  project rows with current 3 Open / 5 In progress / 3 Deferred / 45 Closed,
  seven local records (1 Open / 6 In progress), numeric project IDs resolve,
  26/30 task boxes, valid runtime/size reports with exact counters/counts,
  all original file hashes and retained raw cache hash rechecked unchanged,
  no trailing whitespace, `handoff.md` byte-identical to HEAD.

Task 5.1 changes remain preserved. This task adds verification scripts/results,
evidence, ICL-7/PIL-56 and task state only; no product/test source or installed
runtime/model/policy/threshold was changed. No whole-change build/full gate is
claimed; 5.4 still owns the final suite/build/browser/configuration/ownership gate.

## Task 5.7

2026-10-30. User approved the proposed focused transport correction with “sure”.
Added this corrective task without changing existing IDs or phase boundaries;
execution order is **5.7 before 5.3**, one task at a time. Overall plan is now
31 tasks; Phase 3 contains seven, with 26/31 complete on entry. The historical
5.2 count/report and unmodified handoff retain their recorded boundary meaning.

Classification: **behavior**, runtime capability target. GIVEN full source-bound
numeric authority repeated across enough contexts to exceed 4 MiB, WHEN normal
provider verification makes a cold worker request, THEN complete crops/group
references/source ranges reach the worker within the existing bound, while
complete durable authority/context/evidence hashes remain validated. Changed
references/source authority must still block. No new model or cut authority.
ICL-7/PIL-56 → In progress; other obligations retain exact existing owners.

Approved contract: keep `SpeechEdgeContext.referenceAuthority` and all current
context/evidence identity computation/readers unchanged. Project contexts into
the worker payload without the duplicate `referenceAuthority` field; preserve
all remaining context/crop fields. The Python worker already consumes those
crop/group/range fields and does not read `referenceAuthority`. No exported API,
worker schema, persisted format, policy, request/output bound or cut threshold
changes. Default startup/route graph remains the caller. Verification uses
existing executor injection and owned disposable files; no new dependency seam.

### Public RED and focused correction

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-worker-transport.test.ts --maxWorkers=1`
— RED, exit 1, three failures / zero skipped in this installed-model run.
The primary case has 1,040 original groups and twelve contexts with full context
serialization above 4 MiB. The actual public provider returns
`unsafe-scene-boundary` / “Acoustic alignment contexts exceed the bounded worker
request” instead of executing the fake worker and returning bound evidence.
Small negative cases also fail their wire-projection assertion before their
intended downstream reference/source drift validation. Supplemental original
`/tmp/numeric-57-red.log`; no correct product code was removed to manufacture RED.

An initial fixture lacked sentence punctuation, so it could not establish an
ordered complete-thought boundary; that prerequisite failure was corrected
before accepting the meaningful RED above. After the minimal provider projection,
the repetitive synthetic source made successful full evidence validation
pathologically slow through repeated whole-source reference lookup. That run
was interrupted (exit 130), its owned root removed, and the fixture switched to
distinct synthetic letter tokens, retaining 1,040 groups/twelve contexts and
every assertion. No timeout, product matching algorithm or safety limit changed.
An attempted exact-process stop found no matching process; session Ctrl-C stopped
only the owned test. No unrelated process was stopped.

Build initially caught missing union narrowing in new test assertions (legacy
evidence lacks `referenceAuthority`). Added an explicit schema-2 assertion/guard;
`npm run build` then passed. Product change remains only the worker-context
projection and its ownership comment. Passing tests/runtime results follow.

Distinct tokens alone did not make complete validation of the large synthetic
source a bounded regression check: `validateSceneSpeechEdgeEvidence` resolves
whole-source references again for each endpoint. A second long run was
interrupted (exit 130) and its owned root removed. The final public test separates
the two proof obligations: large-source transport verifies worker delivery of all
unchanged crops/hashes and rejection of deliberately incomplete worker output;
a small complete source verifies full schema-2 authority in accepted evidence.
Separate small cases reject changed reference wording and changed raw confidence/
source authority after execution. Production evidence validation is unchanged.
No interrupted test is counted as passing and no assertion was dropped from the
combined contract proof. Original large-source public RED remains the concrete
4 MiB guard rejection; final large-source acceptance expects the distinct
post-execution incomplete-evidence blocker and exactly one worker call.

### Focused GREEN and build

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-worker-transport.test.ts --maxWorkers=1`
— PASS, exit 0, **1 file / 4 tests / zero skipped**, 27.23 s; large-source case
25.736 s, other cases 0.32–0.383 s. Supplemental `/tmp/numeric-57-green.log`.
Tests require already installed pinned model assets for actual provider identity
checks, use synthetic PCM and an injected process executor, and perform no model
inference/download. On a machine without those assets this integration file is
explicitly skipped; no skipped case establishes acceptance here. Existing tests
cover absent/altered model failures. No new application flag or configuration.

`npm run build` — PASS, exit 0, `tsc --noEmit` after all final test changes.
Supplemental `/tmp/numeric-57-build.log`.

### Affected regression and green refactor

Before the validator refactor:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts --maxWorkers=2`
— PASS, exit 0, **27 files / 973 tests**, 60.75 s; loopback-capable execution,
supplemental `/tmp/numeric-57-focused.log`.

The first retained-copy rerun passed cached source timing/export and reached the
actual pinned worker after wire projection. It then spent minutes in repeated
whole-source reference resolution on the newly reachable evidence-validation
path. The run was interrupted (exit 130) rather than counted as complete;
its owned `/tmp/numeric-52-project-01EuBA` copy was removed. Original operator
project and the retained 5.2 source copy were untouched. No worker or server is
retained by that interrupted process.

While the focused suite was green, refactored only expected-reference lookup
inside `validateSceneSpeechEdgeEvidence`: it already recomputes and validates
the complete current `NumericReferenceAuthority` before checking endpoints, so
each endpoint now finds its reference in those same validated groups. Previously
each endpoint called `sceneSpeechEdgeReference`, resolving/hashing the entire
source again for each crop/side. No await occurs between the recomputation and
lookups. All validation conditions, fresh source/authority binding, full snapshot
equality, original IDs/ranges/reference comparisons, context hashes and safety
thresholds stay the same. The exported standalone reference resolver stays
unchanged. This is a green internal refactor, not a new protocol or safety policy;
it keeps runtime verification of the approved correction practical.

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-worker-transport.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts --maxWorkers=2`
— PASS after refactor, exit 0, **5 files / 52 tests**, 28.98 s; supplemental
`/tmp/numeric-57-refactor.log`. The shared-validator refactor also triggers a
fresh complete suite/build, with exact results recorded below when complete.

The negative reference case was strengthened to return a shape-valid `THIRTEEN`
with eight high-support character probabilities, so rejection must protect
expected source wording rather than merely a probability-array length mismatch.
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-worker-transport.test.ts --testNamePattern='rejects changed' --maxWorkers=1`
— PASS, exit 0, **two selected cases**; two other cases filtered by the selector,
not acceptance evidence from skips. Supplemental `/tmp/numeric-57-negative.log`.
The complete final suite also covers all four transport cases.

### Real default-runtime cache rerun

`env NODE_ENV=test node --import tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-52-project-probe.mts /tmp/numeric-52-project-Mk97JY/story-of-jesus /tmp/numeric-57-project-result.json`
— **exit 0 / PROBE_COMPLETE**, with the final validator refactor in place.
[Durable report](task-57-project-result.json); supplemental
`/tmp/numeric-57-project.log`. Copies the retained 5.2 diagnostic source into a
new isolated root; the original operator project and old diagnostic copy are
untouched. TTS/recognition are forbidden for this entire rerun: counters are
**TTS 0 / acquisition recognition 0 / cached recognition 0 / acoustic worker 1**.

- Source-cache refresh/export succeeds for all six unchanged source WAVs,
  preserving the exact 5.2 raw hash
  `794abd777e3231483d3c53ffbc24b06494f1f7959e44affbba70e635c059bb55`,
  all original measurements, source/editorial/approval bytes and existing copied
  narration version history. Current captions remain **99 cues** and shared
  complete references resolve **907 groups**, including `12` → `TWELVE`.
- Normal default startup → existing timeline HTTP/client → actual pinned worker
  sends **31,865 complete request bytes** with twelve contexts, below the
  unchanged **4,194,304-byte** limit. No context repeats `referenceAuthority`.
  Exact payload byte count/hash and native group references are in the report.
  The worker exits 0, response `completed`, data `verified`, **12 boundaries**;
  the provider proceeds beyond the former size rejection and validates current
  evidence instead of dropping ownership or accepting an unbound result.
  This source's `TWELVE` group is outside those cropped boundary neighborhoods
  (`numericReferences: []` in the actual request); the run does not claim acoustic
  verification of that word. The public fake-worker case protects its reference
  transport, and independent real numeric-family speech proof remains task 5.3.
- Actual production safety still blocks **scene-5 / script-timeline**:
  “No complete native quiet interval satisfies independent ownership, guards and
  displacement. Review source speech/scene alignment and regenerate verified
  acoustic evidence.” This is an independent native-PCM/cut result after model
  execution, not the former reference/request-size error. Cut thresholds are
  unchanged and no unsafe insertion was accepted.
- Package preparation, render preflight and restarted stage/workflow retain
  this actual cut blocker; old packages/exports do not become falsely current.
  No complete pacing/package/render success, human listening acceptance or
  all-family acoustic qualification is claimed by this transport task. Task 5.3
  and existing ICL-1/2/4 / PIL-45/49 retain those obligations.
- Original/copy protected-input and raw hashes pass. Owned servers/processes
  close. New diagnostic copy deliberately retained at
  `/tmp/numeric-52-project-sb3saW/story-of-jesus` for 5.3; no stale test root or
  interrupted runtime copy remains. Reports, not transient roots, are durable.

### Dependency and policy audit

[Policy audit](task-57-policy-audit.json) confirms eight context/reference/
candidate/pacing-policy/worker/runtime manifest/lock files unchanged from HEAD.
The evidence-validator file changes only expected-reference reuse; exports,
schema/model/runtime declarations and all cut/order/PCM checks outside that
function remain byte-identical. Provider request/output bounds stay 4 MiB.
No startup/route/command/UI registration, credential, environment variable,
provider/model selection, port, tool or download was introduced. Existing pinned
model identity, native audio and worker/runtime were exercised through normal
startup; selected tests retain missing/corrupt-model, cancellation, tampered
evidence, stale-choice and cache/restart failure recovery. Setup remains
`docs/narration-runtime.md`; 5.2's usable/offline setup check remains applicable.

The dependency surface remains complete: worker projection includes every
existing crop, range, group reference/ID and context hash; complete current
authority is retained in TypeScript context construction and durable evidence.
No new operation is unexposed, no deferral is introduced, and sibling cut policy
ownership is unchanged. Final whole-change dependency/overlap audit remains 5.4.

### Full regression and closure checklist

`npm test -- --maxWorkers=2` — **PASS**, exit 0, **406 files passed / six existing
opt-in files skipped; 2,941 tests passed / eight existing opt-in tests skipped**,
560.06 s. Supplemental `/tmp/numeric-57-full.log`. All four new installed-model
transport cases execute; no new eligibility skip is used for this result. The
shape-valid changed-reference negative is additionally verified by its explicit
selected run above. No product code changed after this full run started.
The whole-change final gate remains task 5.4 after the remaining acceptance work.

ICL-7/PIL-56 transport-specific closure checklist:

1. **Implemented:** provider serializes complete existing worker contexts with
   redundant authority omitted. Full authority/context/evidence validation stays
   local and durable; validator reuses its freshly validated groups for endpoint
   reference lookup with identical predicates and no asynchronous gap.
2. **Reachable:** normal default-startup timeline HTTP/client operation on the
   six-WAV copy invokes the actual pinned worker with twelve contexts / 31,865
   request bytes and receives completed/verified twelve-boundary data. No
   alternate service, protocol, model or ready shortcut was introduced.
3. **Verified:** public provider RED, four final transport/reference/source-drift
   tests, after-refactor focused 52 checks, complete 2,941-test suite/build and
   actual cache-only rerun. All six original source identities/measurements,
   history and zero TTS/recognition counters are verified. Actual cut failure
   remains blocked through package/render/restart rather than bypassed.
4. **Configuration-safe:** no new dependency/configuration; existing pinned
   model/Python/ONNX/FFmpeg/storage reachability verified and unchanged missing/
   invalid setup/cancellation/cache cases pass. Existing setup documentation and
   usable offline verification remain applicable.
5. **Dependency-complete:** every original crop/range/group/reference/hash is
   retained on wire; complete authority remains validated for evidence/readiness.
   No consumed operation is hidden or deferred. Independent scene-5 native quiet
   interval and broader family/listening/package proof remain with existing
   ICL-1/2/4 and tasks 5.3–5.6 / sibling calibration, outside this transport record.
6. **Current proof:** verification summaries link this task and the actual
   [runtime report](task-57-project-result.json), not merely historical suite
   evidence or a counterfactual size estimate.

All six items pass for this record: **ICL-7/PIL-56 → Closed**. Project index and
full record agree on archived status/location; no other record closes.
Project counts **2 Open / 5 In progress / 3 Deferred /
46 Closed**; local **six In progress / one Closed**.

**Task 5.7 complete — 27/31 overall, Phase 3 3/7.** Remaining tasks 5.3–5.6
are unchanged and pending. One focused corrective task was added under the
user's approval; no multi-task batch or task 5.3 work is claimed. Current handoff
is retained unchanged per user preference. Pause for continuation confirmation.

### Final task-state verification

- Final `npm run build` — PASS, exit 0, `tsc --noEmit`, after the strengthened
  shape-valid negative test. No product/test source changes followed.
- `openspec validate resolve-numeric-acoustic-references --strict` — PASS.
- `openspec instructions apply --change resolve-numeric-acoustic-references --json`
  — ready, **31 total / 27 complete / 4 remaining**, corrective 5.7 checked and
  unchanged 5.3–5.6 pending.
- `git diff --check` — PASS.
- Python 3 file/index/source audit — PASS: **170 links/anchors**, 56 unique index
  rows, PIL-56 Closed/archive and matching current ICL-7, project counts 2 Open /
  5 In progress / 3 Deferred / 46 Closed, local six In progress / one Closed,
  every preexisting project archive byte preserved, 27/31 boxes, valid real
  request/result/counter/independent-cut data, original operator/retained-source
  and raw hashes rechecked, interrupted roots removed, no synthetic test roots,
  no trailing whitespace and `handoff.md` unchanged from HEAD.

Final product change is confined to worker serialization and reuse of already
validated expected references. Design/task/ledger/evidence and one integration
test record those contracts. No operator input or historical package was changed.

## Requested task-boundary handoff

2026-10-30. After task 5.7 was fully verified, the user explicitly requested
“create the handoff notes”. This authorizes replacing the old completed-Phase-2
resume point with an **incomplete Phase 3 task-boundary handoff** within Section
5. No section/phase completion, task 5.3 start or multi-task continuation is
claimed. Progress is 27/31 overall, 3/7 in Phase 3; remaining 5.3–5.6 are pending.

Boundary assessment: the session includes completed fixture/full-runtime loops,
actual raw reacquisition, diagnosis, public RED/GREEN, an internal green refactor,
full suite/build and a verified transport closure. No platform context percentage
is assumed. Next task 5.3 is substantial independent real-worker/family/listening/
native-sample acceptance, with a real scene-5 cut blocker to retain honestly.
Decisions/code, exact passing commands, durable results, temporary-copy identities,
closed versus unresolved records and next task are recoverable from the linked
artifacts; a fresh session reduces context load without losing proof. The user
selected handoff, so stop here rather than start that work.

Mechanical documentation task, not runtime-facing: public RED is low-signal for
notes. Wrong resume state would fail task/marker/count/link/ledger/code cross-checks.
No product/test source changed after the completed task's passing full suite/build;
only handoff/history/evidence/task-note Markdown changes, so required focused
verification is strict OpenSpec, file/anchor/state consistency and whitespace.
No redundant full or runtime rerun is needed for these documentation edits.

The complete previous handoff is preserved in Phase 2 evidence under
[Superseded completed Phase 2 handoff before task 5.3](phase-2.md#superseded-completed-phase-2-handoff-before-task-53),
with original SHA-256, historical markers and rebased relative links. The new
single active handoff is written to a temporary sibling, checked against current
tasks/contracts/ledgers/evidence, then replaces `handoff.md`. Build command remains
`npm run build`; Phase 3 interface approval and task-by-task preference carry
forward. New handoff records the verified full suite/build as existing proof and
requires the normal focused check on incomplete-phase resume before edits.

Handoff verification complete:

- Draft/history audit — PASS: complete predecessor preservation against the
  original text/hash with rebased links, **168 file/anchor references** across
  selected current/history notes, correct branch/31-task plan/ledger counts,
  valid durable result JSON, and both retained copies' exact raw cache hash.
- Published handoff audit — PASS: exactly one active `MID-PHASE-HANDOFF:3` block,
  no temporary sibling, all current handoff/task/evidence links resolve, and
  next task 5.3 remains pending. Original task IDs and every checkbox unchanged.
- `openspec validate resolve-numeric-acoustic-references --strict` — PASS.
- `openspec instructions apply --change resolve-numeric-acoustic-references --json`
  — ready, **31 total / 27 complete / 4 remaining**, 5.3–5.6 pending.
- `git diff --check` — PASS. Product/test files unchanged during this requested
  documentation operation; latest full 2,941-test/build proof remains applicable.

Current [handoff](../handoff.md) is authoritative for resume. Stop before task
5.3; clear context and invoke the same apply skill in a fresh session.


## Handoff after task 5.3

2026-10-30. The user reported 363K context used, asked whether to hand off, then
explicitly instructed “ok create the handoff”. Task 5.3 is complete including
user listening acceptance and diagnosis of the historical review-excerpt crop.
This authorizes a task-boundary incomplete Phase 3 handoff and stop, not task
5.4 execution or a section/phase/final gate. Current progress is 28/31 overall,
4/7 in Phase 3. Pending tasks are exactly 5.4–5.6; next task is 5.4.

Boundary assessment: accumulated context covers completed worker experiments,
public RED–GREEN, model/PCM negatives, native materialization/sample preservation
and user listening. No live implementation/test/process remains. Remaining audits
and provider/legacy/browser tasks are broad; verified artifacts and precise
carried decisions make resumption recoverable. The user chose a fresh session.

Mechanical documentation work, not runtime-facing. RED would test note layout;
wrong progress/ownership/links are protected by CLI/task/index/file/anchor/code
cross-checks. Product/test code is unchanged since the completed task's focused
checks/build. Smallest handoff check:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-boundaries.test.ts --maxWorkers=1`
— PASS, exit 0, **1 file / 6 tests**, 646 ms.
`openspec validate resolve-numeric-acoustic-references --strict` — PASS.
`openspec instructions apply --change resolve-numeric-acoustic-references --json`
— ready, **31 total / 28 complete / 3 remaining**.
Build command remains `npm run build`, with task 5.3's passing evidence carried.
No redundant full-suite/browser/runtime check is required for these notes.

Project index remains 2 Open / 5 In progress / 3 Deferred / 46 Closed; local six
In progress / one Closed. No status/ownership transition. Relevant numeric
PIL-45/48/49/54/55 remain assigned to exact 5.4–5.6 proof and sibling owners;
ICL-7/PIL-56 remains Closed. Original/retained inputs and historical packages
stay intact. The current handoff records the old full suite as predating the
percentage fix; it cannot substitute for the fresh 5.4 or later final gate.

The predecessor is preserved completely below, with historical markers and
rebased Markdown links (original relative base: change root). Original SHA-256:
`23a93e78e71184af9d1303f90d94d073b945fe459bf2119b0c6d5c0495a3ef0d`. A temporary sibling is checked before replacing `handoff.md`.

## Superseded handoff after task 5.7

Historical incomplete Phase 3 task-boundary handoff, original next task 5.3.
Superseded only after verified 5.3 and explicit user handoff request. Its old
progress and uncommitted-work descriptions retain their historical meaning.

<!-- HISTORICAL-MID-PHASE-HANDOFF:3 -->
# Phase 3 Task Handoff — INCOMPLETE

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Trigger:** User explicitly requested “create the handoff notes” after task 5.7.
This is a task-boundary handoff within Section 5; no section or phase completion
is claimed. [Request/boundary evidence](phase-3.md#requested-task-boundary-handoff).
**Progress:** **27/31 overall** · Phase 3 **3/7 complete**.
**Current scope:** Phase 3 — Real-runtime acceptance and closure, Section 5.
Completed here: **5.1, 5.2 and approved corrective 5.7**. Pending: **5.3–5.6**.
**Last completed task:** **5.7 — bounded worker transport and authority validation**.
**Next task:** **5.3 — real pinned-worker numeric/reference/cut positives and
negatives across supported families; inspect/listen to evidence and prove no
lost/reordered source samples; record independent blockers without threshold tuning**.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Build check:** `npm run build` (`tsc --noEmit`) — PASS; unchanged phase/final
command. [Latest checks](phase-3.md#full-regression-and-closure-checklist).
**Verification:** latest full suite PASS, **406 files / 2,941 tests**, six existing
opt-in files / eight tests skipped; build and strict OpenSpec PASS. This verifies
the completed correction, not Phase 3 or whole-change completion.
**Workspace:** implementation, integration test, design/task/ledger/evidence and
this handoff are uncommitted. Preserve all current changes. No pending RED,
partial task 5.3 implementation or owned running probe/server remains.

## Resume procedure and approvals

1. Resume **incomplete Phase 3 / Section 5 / task 5.3**, not fresh Phase 3 or the
   superseded Phase 2 → 5.1 checkpoint. Cross-check task boxes, ledger status,
   linked proof, changed code and actual retained-copy availability first.
2. Phase 3 interface approach was approved with “it does”; the scoped corrective
   transport change was approved with “sure”. Reuse these approvals for unchanged
   contracts. Added **5.7 before 5.3** increased the plan from 30 to 31 tasks;
   original task IDs and phase boundaries are retained. [Approval/scope](phase-3.md#interface-approval-and-scope),
   [corrective approval](phase-3.md#task-57).
3. Rerun the focused resume selection below before task edits. Classify 5.3
   normally; any discovered behavior fix needs meaningful public RED first.
   A material new contract decision requires its own checkpoint.
4. **One task at a time. Ask after each completed task and wait.** Write/replace
   handoffs only when the user explicitly asks to stop/create one. The current
   request authorizes this handoff, not starting 5.3 in this session.
5. Task 5.4 remains the listed final audit task; 5.5 real-provider and 5.6 legacy/
   listening/browser acceptance remain unexecuted. A passing 5.7 full suite does
   not waive 5.4 or the skill's final gate after every task is checked.

## Current real-project outcome and exact limits

- Original `/mnt/e/Video_Projects/story-of-jesus` is unchanged. All six WAV hashes
  still match the archived capture. The original has no full raw alignment cache;
  the old pre-session `/tmp/anchored-real-project-*` copies were absent.
- Task 5.2 explicitly reacquired raw alignment on a copy: **six ASR / zero TTS**.
  Its subsequent cached pass made **zero ASR/TTS** and produced **99 cues** across
  all six sections. The historical 98-cue report used a different, lost capture;
  do not pretend this is that old raw data. Source display/editorial is preserved.
- Current shared references resolve **907 groups**, including original measured
  `12` → `TWELVE` by approved spoken counterpart. Exact original word/support:
  `word-script-timeline-13-4`, `phrase-script-timeline-13`, **28.10–28.36 s**.
  Complete original IDs/timing/confidence and all raw bytes remain unchanged.
- Task 5.7's actual cache-only rerun made **TTS 0 / ASR 0 / acoustic worker 1**.
  Twelve complete contexts now reach the pinned worker in **31,865 request
  bytes** (payload 31,683), below the unchanged **4,194,304-byte** bound. The worker
  exits 0 with completed/verified data for **12 boundaries**. ICL-7/PIL-56 is Closed.
- Actual pacing then rejects **scene-5 / script-timeline**: “No complete native
  quiet interval satisfies independent ownership, guards and displacement.”
  Package preparation/render preflight/restart preserve that real cut blocker.
  No pacing/package/render success or safe insertion is claimed.
- **The TWELVE group is outside those twelve cropped boundary neighborhoods**
  (`numericReferences: []` in the actual request). This proves shared reference
  resolution and real worker reachability, not acoustic verification of TWELVE
  or all numeric families. Task 5.3 still needs independent positives/negatives,
  listening and source-sample preservation evidence.
- **No automatic historical family is eligible.** New-synthesis defaults, top
  candidate scores, saved speech intent and listening choices cannot waive
  independent crop/confidence/PCM/cut rules. No thresholds or model pins changed.

## Retained disposable data and reproduction

Freshest retained copy:
`/tmp/numeric-52-project-sb3saW/story-of-jesus`.
Earlier acquired-raw source copy:
`/tmp/numeric-52-project-Mk97JY/story-of-jesus`.
Both were deliberately retained; verify availability and hashes before use.
Raw alignment SHA-256:
`794abd777e3231483d3c53ffbc24b06494f1f7959e44affbba70e635c059bb55`.
The durable [latest report](task-57-project-result.json) contains source
hashes, raw segment identities, actual worker request/outcome, all operation
results, preservation checks and changed-copy file inventory.

To reproduce the cache inventory, **copy again** through the existing probe:

```sh
env NODE_ENV=test node --import tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-52-project-probe.mts /tmp/numeric-52-project-sb3saW/story-of-jesus /tmp/numeric-next-project-result.json
```

The probe copies its source and counts/forbids TTS and cached recognition. It
explicitly acquires missing raw data if none is present; inspect before invoking
to preserve a zero-ASR claim. If both copies vanished, reacquisition must be an
explicit, separately counted copy-only operation; portable fixtures cannot
fabricate a six-section cache. Never run mutations against the operator project.
Interrupted copies `01EuBA` and synthetic transport-test roots were removed.
Runtime harness imports require **NODE_ENV=test before `src/backend/start.ts`**.
Local sockets/tsx/Chrome may require escalation; `node --import tsx` avoids the
tsx CLI's IPC listener where useful. Own and close all processes/files.

## Changed code and still-binding contracts

- `src/timeline/scene-speech-edge-provider.ts:createSceneSpeechEdgeProvider`
  projects contexts onto worker-consumed boundary/crop fields, omitting only the
  duplicate full `referenceAuthority`. Keep the complete local contexts for hash
  computation and evidence; every crop/range/group/reference/ID/hash stays on wire.
- `src/timeline/scene-acoustic-boundaries.ts:validateSceneSpeechEdgeEvidence`
  reuses its freshly resolved full authority for endpoint reference lookup.
  Whole-source re-resolution per side/crop was pathologically slow. All binding,
  full snapshot equality, context/reference/order/native-support predicates stay
  the same; there is no await between recomputation and lookup. The public
  `sceneSpeechEdgeReference` resolver is unchanged.
- New `numeric-worker-transport.test.ts` uses actual installed model hashes,
  synthetic PCM and a fake process executor. Large-case transport checks all
  complete crops and rejects incomplete output; small cases accept full schema-2
  authority and reject a shape-valid THIRTEEN and source drift. It skips if pinned
  model assets are absent; **skips do not establish runtime acceptance**. All four
  cases ran in the recorded full suite. No production flag/download was added.
- Keep the complete [Phase 2 contract audit](../phase-2-public-contract-audit.md):
  exact unions, policy/algorithm/schema versions, registration IDs, public routes,
  source-reader non-recursion, activation/source-recheck/history rules and stale
  UI guards. This handoff does not replace those detailed required contracts.
- Retain policy `english-numeric-speech-v1`, occurrence IDs
  `numeric-expression-v1:<64 lowercase SHA-256 hex>`, choice/plan schema 1,
  narration schema 3, reconciliation schema 3/algorithm 4, acoustic schema 2/
  algorithm 3 and pacing schema/algorithm 3. Legacy readers/history stay intact.
- Default startup injects one numeric runtime into narration/timing/timeline;
  package/render and standalone visual commands consume it. Source reads use
  committed approval/registered original WAV/raw support without choice-dependent
  readiness recursion. Registration hashes decoded UTF-8; WAV identity hashes bytes.
- Set/revoke/preview/read retain exact revision/occurrence/source guards;
  existing-audio saves require available current preview/listening confirmation;
  revocation uses fresh **decision revokeBinding**. Save/revoke invoke no models
  or downstream generation and authorize no cut. New intent needs explicit audio
  generation; retrospective choices permit explicit reusable-cache refresh.
- Browser keeps approved display and server-produced options/IDs, discards stale
  project/read/mutation/playback responses, reloads uncertain cancelled writes,
  and disables writes through accepted workflow refresh. Preview bounds remain
  PCM16 mono/stereo 8–96 kHz, 30 s / 4 MiB response, 256 MiB source / 4096 chunks.
- Keep original script/editorial/WAV/raw IDs/support and frozen packages unchanged.
  No invented intra-group cut/timestamps. Existing Vitest default remains 30 s;
  explicit budgets and opt-in policies remain. No implicit model/network fallback.

## Required context

- Complete [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md), and all
  four complete capability specs: [numeric](../specs/numeric-speech-normalization/spec.md),
  [narration](../specs/narration-subtitle-pipeline/spec.md),
  [timeline](../specs/production-timeline/spec.md), [shell](../specs/local-frontend-backend-shell/spec.md).
- Complete [Phase 2 public-contract audit](../phase-2-public-contract-audit.md) and
  [transport contract](../contract-inventory.md#phase-2-transport-and-side-effect-contract).
- [Phase 3 approval](phase-3.md#interface-approval-and-scope),
  [5.2 source/recognition/proof limits](phase-3.md#task-52),
  complete [5.7 correction/proof/closure](phase-3.md#task-57),
  [task/handoff preference](phase-2.md#continuation-and-handoff-clarification).
- [Local ledger](../integration-ledger.md), [planning dependency audit](../planning-audit.md),
  [project index](../../../../planning/integration-ledger.md), relevant full active
  PIL-45/48/49/54/55; archived [PIL-56](../../../../planning/integration-ledger-closed.md#pil-56)
  for the relied-on transport closure. Shared schema:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
- Consumed code: shared numeric/parser/lexical authority; numeric speech service/
  runtime/current/plan/preview; original-support/reference authority and
  `speech-edge-contexts.ts`, `scene-speech-edge-provider.ts`,
  `scene-acoustic-boundaries.ts`, `scene-pacing-planner.ts`; normal source/timing/
  timeline/package readers and startup. Reuse public fixtures and existing tests.
- [Numeric guide](../../../../docs/numeric-speech.md),
  [runtime setup](../../../../docs/narration-runtime.md),
  [candidate evaluation](numeric-candidate-evaluation.json) and
  `tests/32_resolve-numeric-acoustic-references/evaluate-pinned-candidates.py`.
  That evaluation qualified no automatic historical family.

## Supporting evidence and focused resume checks

- [5.1 fixture loop](phase-3.md#task-51) and
  [result](task-51-runtime-result.json): actual HTTP/package/freshness
  loop with injected speech/alignment; not real provider/listening proof.
- [5.2 inventory](task-52-project-result.json) and
  [original request-size diagnosis](task-52-context-size.json): earlier
  context-size rejection is historical and fixed, not the current cut blocker.
- [5.7 latest result](task-57-project-result.json),
  [policy audit](task-57-policy-audit.json),
  [full regression/closure](phase-3.md#full-regression-and-closure-checklist).
  Full suite/build are current; no pending failure/RED or unverified transport fix.

Rerun on resume before edits (the post-refactor selection passed **5 files / 52
tests**; model-dependent four transport cases must execute for that proof):

```sh
./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-worker-transport.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts --maxWorkers=2
```

Do not rerun the nine-minute full suite merely to orient if code is unchanged;
the skill's focused resume checks and later phase/final gates still apply. Build
command remains `npm run build`. Browser evidence from Phase 2 used synthetic PCM;
real provider/listening/browser acceptance remains 5.5/5.6.

## Integration closure state and exact remaining owners

Project **2 Open / 5 In progress / 3 Deferred / 46 Closed**; local **six In progress /
one Closed**. No formal blocked-by change or new external dependency. Unrelated
PIL-6/36/37 deferrals are not consumed.

- **ICL-7/PIL-56 Closed:** transport-specific public RED/GREEN, full suite/build,
  default actual worker/cache and source-preservation proof complete. Keep it
  closed unless fresh evidence contradicts that specific claim.
- **ICL-1/PIL-45 In progress:** independent numeric-family/reference/cut proof 5.3
  and final audit 5.4; sibling contextual calibration remains separately owned.
- **ICL-2/PIL-49 In progress:** actual current/legacy source→pacing→package and
  preserved-sample/freshness proof in remaining 5.3–5.6; sibling cut consumers
  remain separate. The real scene-5 guard failure is not a numeric wording cure.
- **ICL-3/PIL-48 In progress:** actual audio/browser/package recovery 5.4–5.6;
  sibling general boundary-review presentation remains separate.
- **ICL-4 In progress:** 5.3 real worker/listening/cut proof, 5.4 dependency/config/
  overlapping-delta/ownership audit. No model/cut threshold tuning is approved.
- **ICL-5/PIL-54 In progress:** real-provider request/audio/provenance acceptance
  5.5; previous injected-provider results do not close it.
- **ICL-6/PIL-55 In progress:** independent existing-audio listening/legacy/browser/
  package acceptance 5.6; synthetic browser playback does not close it.

Full-change completion/verify/archive is premature. Resume one task at a time.

**Resume:** Clear context, then run:
`$openspec-apply-change resolve-numeric-acoustic-references`

The skill should select this **incomplete Phase 3** handoff, cross-check it,
rerun the focused selection and continue from **task 5.3** with unchanged approved
interfaces. Do not start 5.1/5.2/5.7 again from historical handoffs.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:3 -->


### Handoff after 5.3 verification

Draft/history/link/state audit — PASS: 160 file/anchor links; all 56 project index IDs/statuses/locations and local reciprocal statuses; exact 28/31 tasks (5.4–5.6 pending); matching branch; durable JSON and both listening WAV hashes; both retained six-WAV raw hashes. Complete predecessor preserved with rebased links and original hash. Published exactly one incomplete Phase 3 handoff, with no temporary sibling. Six focused boundary tests and strict OpenSpec pass; no implementation or next task started.

## Task 5.4

2026-10-31. Fresh apply invocation resumed incomplete Phase 3 / Section 5 at
28/31 overall, 4/7 in phase. Matching branch; startup working tree clean because
prior work is committed at `8035020`. Reused the recorded interface approval,
`npm run build` decision and one-task/ask-between-tasks preference. Loaded the
complete proposal/design/tasks/four capability specs, current handoff, Phase 2
contract inventory, transport contract, setup/numeric guides, relevant Phase 3
proof and project/local ledger records. No handoff replacement or next-task work.

Classification: **verification**, runtime capability audit. Existing public
checks/browser/strict schema/build and source/ledger/link audits observe the
contract; a new failing test would not add signal for unchanged behavior. If
this classification is wrong, these public runtime checks fail and any behavior
fix must start a separate public RED within this task. Consumes existing
ICL-1–7/PIL-45/48/49/54/55/56; no new external requirement or deferral.

### Resume and selected verification

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-boundaries.test.ts tests/32_resolve-numeric-acoustic-references/numeric-worker-transport.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts --maxWorkers=2`
— PASS, exit 0, **6 files / 58 tests**, 19.23 s; all four installed-model transport
cases execute. Current source matches the handoff's code/contract/approval claims.

`npm run build` — PASS, exit 0, `tsc --noEmit`.

The initial sandboxed `npm test -- --maxWorkers=2` was interrupted (exit 130)
after multiple package-subprocess JSON failures and confirmed loopback
`listen EPERM 127.0.0.1` failures. It establishes no full-suite gate.
A read-only disposable direct producer inspection returned valid complete JSON;
that diagnostic was interrupted after returning output because it did not exit;
it had imported startup without NODE_ENV=test. No product change or weakened
assertion followed. The required socket-enabled full rerun is recorded below
once complete. An isolated package selection was interrupted with the original
run rather than adding contention to the required clean run. Supplemental failed
log: `/tmp/numeric-54-full.log`.

### Browser, setup and artifacts

`env NODE_ENV=test node --import tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-43-browser-smoke.mts`
— PASS, exit 0, with socket/browser access after one initial sandbox listener
EPERM. Disposable default-startup fixture → Fastify HTTP → typed client → mounted
Chrome/Vite UI covers new intent custom save, revoke/history, PCM WAV preview
playback to completion, explicit existing-audio confirmation/save and correct
regeneration-versus-cached-refresh guidance. All **nine numeric HTTP responses
are 200**, no browser page errors, 1440px desktop / 390px narrow, no panel overflow
and keyboard-focusable reading select. Save/revoke/preview do not change injected
TTS/alignment counters. Synthetic audio/injected generation are UI regression
proof, not 5.5/5.6 real provider/historical listening acceptance.
[Report](task-54-browser-result.json), visually inspected
[desktop](task-54-desktop.png) / [narrow](task-54-narrow.png). Owned servers,
browser and fixture close/clean in finally; generated screenshots/logs under
/tmp are supplemental copies, not active runtime state.

`node --import tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-44-runtime-probe.mts`
— PASS, exit 0, **nine direct offline first-use cases**: absent/invalid model,
missing Python, controlled missing ONNX, FFmpeg, source verifier Python,
empty-cache/missing FFprobe, unusable FFprobe and missing pinned packages. Typed
blocked/remediation/setup-document contracts pass, source PCM unchanged, empty
cache remains empty, owned temporary root removed. [Results](task-54-runtime-results.json).

`runtime/narration/.venv/bin/python -B scripts/verify_narration_runtime.py --json`
— PASS, exit 0, **usable/offline** installed baseline; no sync/download.
[Result](task-54-installed-runtime.json).

### Contract, canonical and ownership resweep

[Complete audit](../task-54-public-contract-audit.md) traces exports, default and
standalone startup, public service/command/HTTP/client/mounted UI, producer and
activation, raw/caption readers, shared original groups/context/evidence,
ready-plan freshness, pacing/publication and package/render consumers. It
retains complete Phase 2 discriminants/versions and 5.7 transport safety.
No hidden dependency/configuration or intentionally unexposed consumed operation.
No formal blocked-by change; unrelated deferrals remain unconsumed.

Mechanical artifact correction restores two canonical caption scenarios verbatim
(raw retention after unresolved correspondence; frozen legacy correction semantics).
Rebased only the sibling's two overlapping complete timeline/shell requirements
to retain shared numeric references, exact frame bounds and typed actual-source
recovery without overwriting its contextual/review scenarios or task state.
This is preservation of already approved contracts, not a runtime behavior/design
change. An audit-script paragraph-selection assertion caught an invocation error
before sibling writes; the corrected selection and both strict validators pass.
No canonical specs or archived caption history changed.

Fresh source audit rechecks all six original operator WAVs against captured
hashes. The retained `/tmp/numeric-52-project-sb3saW` copy is absent; its WAV/raw
hashes cannot be rechecked now and no such claim is made. Historical durable
5.2/5.7/5.3 reports remain proof of their exact recorded runs. No recognition
reacquisition, TTS, project mutation or six-WAV production success is claimed.
The independent scene-5 native quiet-interval blocker remains separate. Audit
helper first exposed the absent temporary copy; it now explicitly reports that
limitation instead of asserting its continued availability.

### Full regression

`npm test -- --maxWorkers=2` with socket access — **PASS**, exit 0,
**407 files passed / six existing opt-in files skipped; 2,947 tests passed /
eight existing opt-in tests skipped**, 380.02 s. All numeric installed-model
transport cases and the formerly failing package/loopback cases execute and pass.
No product/test code changed. Supplemental `/tmp/numeric-54-full-unrestricted.log`.
The initial sandbox errors are not counted as a passing run or hidden by this
result. Existing opt-ins cover actual render/creative/sample checks, not new
numeric omissions. Independent tasks 5.5/5.6 and the later final gate remain.

### Focused gate and closure checklist

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts tests/29_add-natural-scene-pauses/pacing-publication.test.ts tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/31_reconcile-anchored-caption-spans/publication-barrier.test.ts --maxWorkers=2`
with socket access — **PASS**, exit 0, **30 files / 990 tests / zero skipped**,
38.39 s. Covers numeric parser/readings/semantic negatives, plans/choices and
preflight/atomic production, current/legacy correspondence, request/expected
reference authority, candidate rejection, cache/readiness/restart, revisioned
storage/contained preview, typed operations/mounted race guards, worker transport,
PCM/model cut rejection and coordinated publication. All four installed-asset
transport cases execute. Supplemental `/tmp/numeric-54-focused.log`.

Post-suite `npm run build` — PASS, exit 0, `tsc --noEmit`.
Both `openspec validate resolve-numeric-acoustic-references --strict` and
`openspec validate improve-acoustic-boundary-recovery --strict` — PASS.
`git diff --check` — PASS. No product/test source, cut thresholds, runtime/model
pins, package/uv manifests or dependency locks changed in task 5.4.

ICL-4 six-point closure assessment:

1. **Implemented:** the complete numeric/setup guides and shared extension
   policy describe all delivered families/limits/defaults, explicit interpretation,
   new/existing authority, custom validation, review/revoke and policy migration.
2. **Reachable:** default service/command/HTTP/client/mounted browser paths are
   live in fresh checks, including PCM playback, save/revoke and actual next steps.
   Real worker/cut listening proof remains the verified durable 5.3 evidence;
   this audit introduces no hidden dependency on sibling cut-review controls.
3. **Verified:** 990 focused and 2,947 full tests, build, fresh browser, nine
   offline first-use probes and usable installed runtime all pass. Family/real
   cut/listening proof is explicitly mapped in 5.3, not inferred from unit tests.
4. **Configuration-safe:** actionable absent/invalid model/Python/ONNX/packages/
   FFmpeg/FFprobe and storage tests plus discoverable setup; no new environment,
   credential, model/provider, port, library or implicit download.
5. **Dependency-complete:** no formal blocking change or consumed operation left
   unexposed. Sibling overlap rebased; numeric versus contextual cut-review
   ownership remains explicit. Remaining independent acceptance has exact owners
   5.5/5.6, unrelated to this setup/extension obligation.
6. **Current evidence:** this task and the complete public-contract/dependency/
   overlap audit, retained current browser/setup reports and inspected 5.3
   family/cut/listening evidence support the scoped closure. Absent temporary
   raw-cache data is honestly unavailable for a new hash check; durable reports
   retain the recorded proof. No unexecuted real-provider/legacy acceptance or
   six-WAV package/render success is asserted.

**ICL-4 → Closed** (local-only record). ICL-7/PIL-56 remains Closed after current
transport/stale-authority cases and inspected real default-startup transport
report. ICL-1/2/3/5/6 remain In progress with exact remaining acceptance/sibling
owners; project PIL-45/48/49/54/55 remain In progress. No Deferred transition.
Project counts unchanged: **2 Open / 5 In progress / 3 Deferred / 46 Closed**.
Local: **five In progress / two Closed**. Whole-change final resweep remains
mandatory after 5.5/5.6; no whole-change completion or archive readiness.

**Task 5.4 verified — 29/31 overall, Phase 3 5/7.** Next task 5.5, real application
provider request/plan/audio provenance acceptance. Task 5.6 legacy digit-only
listening/browser/package acceptance remains pending. Leave handoff unchanged
and ask/wait before starting 5.5 under the user's explicit continuation rule.

### Final task-state audit

`python3 openspec/changes/resolve-numeric-acoustic-references/evidence/task-54-audit.py`
— PASS, exit 0: **151 literal links/anchors**, 56 unique index rows with matching
status/title/location, all six local PIL links/statuses resolved, all modified
requirements preserve canonical scenarios, six original WAVs and five policy/
worker/runtime hashes unchanged, dependency manifests/locks unchanged and
handoff byte-identical to HEAD. [Durable report](task-54-audit.json); unavailable
temporary copies/raw recheck are explicit fields, not passing hash assertions.

Current project counts **2 Open / 5 In progress / 3 Deferred / 46 Closed**;
local **five In progress / two Closed**. ICL-4 closes only its scoped setup/
extension obligation. No cross-change project record newly closes. Task 5.4
checkbox and current task summary reflect **29 complete / two remaining**;
5.5/5.6 are still pending. No new handoff, next-task work or completion notice.

## Task 5.5

2026-10-31. User said “continue” after verified 5.4. Same Phase 3 interfaces and
one-task/ask-between-tasks/handoff preferences remain. On entry: **29/31 overall,
5/7 in Phase 3**; ICL-4/7 Closed, five local In progress. Task 5.4's uncommitted
artifacts are preserved. Only task 5.5 is in scope; task 5.6 has not started.

Initial classification: **verification**, runtime capability target. Actual
provider requests, verified media/provenance, caption display, ambiguous-choice
preflight and explicit regeneration are the required proof. Existing public
checks and real-process assertions protect this classification; no new test was
needed until the actual mapping defect below. Consumes ICL-1/2/5 and PIL-45/49/54.
No new external dependency/configuration/deferral. Real local model execution is
explicitly authorized by this task; no provider/model/configuration switch.

### Actual provider probe and partial acceptance

`env NODE_ENV=test node --import tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-55-provider-probe.mts /tmp/numeric-55-result.json /tmp/numeric-55`
with loopback/process access — **FAIL**, exit 1 at actual caption reconciliation.
This is not a completed task or passing acceptance run. [Durable report](task-55-blocked-result.json),
[exact current raw timing](task-55-raw.json), [current state](task-55-state.json),
[generated hook audio](task-55-initial.wav). Supplemental `/tmp/numeric-55-provider.log`.

Uses normal default service/storage/startup/HTTP/client with official production
Kokoro/verifier/alignment/media constructors and unchanged pinned options. An
executor observation wrapper records exact real stdin text/hash and forwards all
processes to the real executor; no fake synthesis/recognition/probability/media
inspection. Only discovery and editorial content are synthetic. Runtime temps
are under an owned /tmp root; no operator project, package or raw source changed.

Verified before the genuine failure:

- A separate project batch has an earlier valid `12`, then `$12.50` and
  `03/04/1989`. Normal HTTP returns **409** with both typed actual-expression
  pronunciation-required issues and zero provider/verifier/TTS/recognition calls.
- Three source-bound new-synthesis choices were explicitly selected/saved through
  real numeric HTTP/client operations for the main project, without model calls.
  This is scripted acceptance selection, not a fabricated human listening review.
- Reviewed intent display `In 1989, the rate was 12.5% for 12 people.` produces exact
  request `In nineteen eighty nine, the rate was twelve point five percent for
  twelve people.` with three original source ranges and choice revisions.
- **Six real Kokoro calls**, all exit 0/completed with real kokoro-local provider
  metadata. Every worker receives the exact composed text for its segment; the
  other five nonnumeric segments remain unchanged. Existing pinned voice
  af_heart/en-US/speed 1 and model identity are retained.
- All six actual WAVs pass independently repeated FFprobe and
  validateNumericAudioSpeechPlan checks: schema-3 state, exact request/plan,
  approved display/script binding, audio bytes/hash and provider identities.
  The generated hook is 4.48 s, SHA-256
  `0b6b95f513f14386c43858a483fa7f65c6998fad05ef17d6b586ff848f83a834`.
- **Six real tiny.en recognition calls**, all exit 0. Raw data is persisted
  separately before the actual correspondence failure; no implicit reacquisition
  or source/audio rewrite. No acoustic cut or package/render acceptance is claimed.

Initial harness setup attempts were distinct from the real run: imported fixture
source IDs were placeholders rather than actual generated source IDs; diagnostic
output and binding those references corrected that invalid fixture. Next, expected
ambiguous-generation HTTP 409 was incorrectly awaited as a success response;
the harness now asserts the actual typed rejection. All those attempts made
**zero TTS / zero recognition** calls. Their three owned fixture roots were
removed after servers exited. Neither expected failure weakened an application
assertion or justified a product change.

### Genuine measured-piece correspondence blocker

The raw recognized phrase text is exactly the approved display sentence, but
its original word objects split the percentage into **`12` (2.10–2.44), `.5`
(2.44–3.14), `%` (3.14–3.58)**. Current matching joins those strings as `12 .5 %`;
the strict complete-expression parser does not accept that text. The service
returns **numeric-semantic-conflict**, HTTP 409, script-hook, original range
22–27 and exact source IDs. The UI stage retains **review-numeric-speech** and
blocked caption readiness; no false caption/export success is recorded.

This is a product integration gap in representing original measured numeric
pieces, not an invalid number, bad TTS request or missing model. Reclassified
this discovered family to **behavior**, runtime capability target. GIVEN the
intact original numeric phrase and its split measured pieces, WHEN current
caption/reference authority resolves them, THEN it must preserve the complete
original expression/IDs/outer support and numeric display. Changed fraction or
missing percent must still block despite saved synthesis intent.

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/split-numeric-measurements.test.ts --maxWorkers=1`
— meaningful public **RED**, exit 1: **one positive failed / two semantic negatives
passed**, 351 ms. Uses a portable captured raw/plan fixture with exact original
IDs/timing/confidence. The positive actually receives the same public blocked
correspondence; no product code was removed or mocked to create failure.
The intended positive also asserts the percent symbol's ID and full 2.10–3.58 s
support so deleting punctuation or omitting source ownership cannot satisfy it.

Independent existing producer checks:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/narration-preflight.test.ts tests/32_resolve-numeric-acoustic-references/narration-activation.test.ts tests/32_resolve-numeric-acoustic-references/narration-authority-readiness.test.ts tests/32_resolve-numeric-acoustic-references/numeric-caption-publication.test.ts --maxWorkers=2`
— PASS, exit 0, **4 files / 46 tests**, 12.07 s. These checks do not cover the
new real measured-piece defect; their pass is not task 5.5 completion.
`npm run build` — PASS, exit 0, including the new public RED regression's types.

### Material interface decision and exact pause state

[Concrete contract proposal](../task-55-measured-piece-proposal.md) identifies the
caption/acoustic source mapping seams. Proposed fix uses validated original
recognition phrase-to-piece correspondence rather than relaxing numeric grammar
or guessing from approved text/plan; includes standalone symbols in one complete
indivisible source group and binds/replays the same proof through acoustic
reference inputs/hashes. Exact new source-projection/type/hash/version choices
must be frozen before production edits. No product implementation is made.

The skill explicitly requires proposing artifact updates and pausing before a
material design decision. Approval is needed for this shared source-mapping
approach; no other task or silent cut-threshold/semantic relaxation begins.
Pending runtime acceptance after approval: mapping RED→GREEN, real cached
caption refresh/display without additional recognition, then changed-plan
restart/explicit single-segment regeneration and history preservation.

**Task 5.5 remains unchecked; 29/31 overall, Phase 3 5/7.** Current workspace has
one intentional public RED. Task 5.4's earlier gate remains historical proof,
not a claim this new regression passes. ICL-1/2/5 and PIL-45/49/54 remain
In progress with the exact blocker/proposal and task 5.5 ownership; ICL-4/7
closures and unrelated/sibling ownership are unchanged. No new ledger ID,
Closed/Deferred transition or handoff replacement.

Owned real copy deliberately retained for cache-only follow-up:
`/tmp/numeric-55-project-SSwmc0/fresh-numeric-real-narration`. All server/worker
processes from the probe have exited. Durable WAV/raw/state/report and test
capture survive loss of /tmp. No further synthesis has run: **TTS 6 / ASR 6**.
No changed-plan regeneration, caption/export success or full task acceptance is
claimed. User instruction forbids replacing handoff without an explicit request;
this is an issue pause recorded in task evidence, not a new handoff.

Pause-state checks: strict OpenSpec validation and `git diff --check` PASS.
The read-only ledger/source/link audit passes **159 links/anchors**, unchanged
project/local counts and original operator WAV/policy hashes. Captured raw/state
bytes match the retained real project; captured WAV matches its independently
recorded hash. Raw SHA-256 is
`595c55f7d35922efeec317825b826b2b99810da136b62674f151e0b3ce64fcd2`.
The application probe and the one positive regression remain failed; these
state checks do not turn either into acceptance.

### Approved measured-piece implementation

2026-10-31. After the concrete proposal and brief explanation, the user said
**“ok do that”**. This approves the shared original phrase-to-piece mapping.
Task 5.5 resumes in the same phase; no other task begins. The former issue pause
and failing probe remain historical evidence, not current completion state.
The exact additive contract was frozen in
[contract inventory](../contract-inventory.md#approved-measured-piece-contract--task-55)
before product edits, and design/spec/operator documentation now reflects it.

Coherent behavior cycle: complete numeric expressions across original measured
pieces, including symbols. Expanded public RED before implementation:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/split-numeric-measurements.test.ts --maxWorkers=1`
— exit 1, **seven positive/authority cases failed, five negatives passed**,
410 ms. Same command after implementation — **GREEN**, exit 0, **12/12**, 411 ms.
The original captured positive/semantic negatives remain included. New cases cover
split sign/currency/date/ordinal, repeated percentages, disagreeing phrase text,
unsupported original spaced notation, missing symbols and tampered/missing
acoustic source proof. All go through public reconciliation/reference boundaries.

Implementation:

- `src/shared/measured-numeric-text.ts` validates complete ordered original
  phrase/piece character coverage and derives joins only inside expressions
  accepted by the unchanged numeric parser. Other words retain their separators.
  Parser expression token ranges map back to original measured lexical pieces.
- Current anchored correspondence uses this projection instead of inserting
  spaces inside proved numeric expressions. The support engine includes
  nonlexical numeric pieces in the same complete source group. Captured percent
  retains **all three original IDs, 2.10–3.58 s**; no timestamps/confidence/raw
  objects change. Legacy replay without numericPolicy retains its behavior.
- `prepareTimelineAcousticReferenceInputs` emits optional `measuredPhrases` proof
  only for joined phrases. Resolver validates exact original ordered IDs and
  full phrase coverage, reprojects original source text and uses that same
  complete observed expression. Group/source bindings include the proof when
  present. Existing nonsplit bindings and persisted formats remain unchanged;
  these split inputs previously had no valid current authority to reuse.
- Full current source/authority replay and context hash validation still apply.
  No provider request, worker transport, numeric grammar/reading policy,
  model/confidence/PCM/cut threshold or package history format changes.

An initial build caught optional `timing.phrases` access in the new adapter;
using its explicit empty-array fallback fixed the type error. `npm run build`
then passes. This was not a product semantic failure. After GREEN, avoided
repeated whole-section scans by indexing original word ownership once and
parsing phrase expressions only when measured pieces are adjacent; same behavior.

After implementation:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans tests/30_improve-caption-boundary-reconciliation tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/pacing-lexical-equivalence.test.ts --maxWorkers=2`
with loopback access — PASS, exit 0, **54 files passed / one existing opt-in file
skipped; 1,237 tests passed / two existing opt-in tests skipped**, 89.33 s.
Supplemental `/tmp/numeric-55-mapping-focused.log`.

After the green efficiency refactor:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/split-numeric-measurements.test.ts tests/32_resolve-numeric-acoustic-references/numeric-correspondence.test.ts tests/32_resolve-numeric-acoustic-references/reference-groups.test.ts --maxWorkers=2`
— PASS, exit 0, **3 files / 249 tests**, 645 ms. Supplemental
`/tmp/numeric-55-refactor.log`. A fresh full suite/build covers the shared-module
change after all final source/test edits; results follow when complete.

### Real cache recovery and explicit regeneration acceptance

`env NODE_ENV=test node --import tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-55-provider-probe.mts /tmp/numeric-55-successor.json /tmp/numeric-55-successor openspec/changes/resolve-numeric-acoustic-references/evidence/task-55-blocked-result.json`
with loopback/process access — **PASS**, exit 0. [Current report](task-55-successor-result.json).
Supplemental `/tmp/numeric-55-successor.log`. The script can also start a fresh
fixture without the last argument; this successor explicitly resumes the retained
initial real project and verifies every original WAV/hash/plan and the exact
raw cache before touching diagnostic successors. Process observation wraps only
the real executor; the official production constructors/options are retained.

Acceptance map:

- **Exact real provider request/plan/audio:** initial six Kokoro requests and
  independent FFprobe/audio-bound plan validation are preserved in the original
  and successor reports. All original source maps, display/script binding,
  policy and provider identities match. Saved intent describes future requests,
  not a fictional listening confirmation or cut permission.
- **Caption/display success:** explicit `reuse-current` refresh and normal
  JSON/SRT/VTT export now succeed. Visible hook text is exactly
  **`In 1989, the rate was 12.5% for 12 people.`** Numeric display is not expanded
  into speech words. The six-WAV/raw recovery makes **zero new TTS / zero new
  recognition** calls. Raw SHA-256 remains
  `595c55f7d35922efeec317825b826b2b99810da136b62674f151e0b3ce64fcd2`.
- **Restart/current authority:** source plan/audio/history survives restart;
  narration readiness is **warning with zero blocking issues**, because a
  separately recognized lowercase `the` receives the existing case-only `The`
  correction warning. Its unperformed listening review is not invented here.
  An initial harness assertion incorrectly required literal ready; the corrected
  check accepts documented ready/warning only with **empty issues**, records the
  actual warning and retains all audio/caption acceptance assertions. That first
  recovery attempt made no additional model calls.
- **Choice changes require explicit regeneration:** save a source-bound year
  alternative `one thousand nine hundred eighty nine`. Response requests
  **regenerate-audio**; active audio/state/raw remain byte-identical and no worker
  runs. Numeric-choice-stale identifies script-hook and survives restart.
  Only explicit HTTP segment regeneration invokes Kokoro again, with exact new
  speech text. Other five segments remain deeply equal; old hook WAV and old
  speech plan remain in immutable history. No implicit recognition occurs.
- **Independently inspected successor:** generated hook audio hash changes from
  `0b6b95f513f14386c43858a483fa7f65c6998fad05ef17d6b586ff848f83a834`
  to `7db5e2d1565e7f8ce604fbf9184498ee1a3b1b7df60d415e0b09bde95ade3b41`.
  Old plan hash `2ac0458686de21ef9ed57a61d07e10d5e7b318b159f40b6856e1d9a6b50230d2`
  and new plan hash `3814b35fec86004972f216d6607c109cba760d057defbddf73cc499a0815ae0c`
  differ and each verifies against actual audio/provider/request/script binding.
- **Ambiguous batch:** initial separate currency/date batch already returned
  typed actual-expression HTTP 409 before even provider verification, zero TTS /
  recognition. The successor retains that exact observed proof, not a rerun or a
  claim that unresolved choices were synthesized.
- **Counts/lifecycle:** total investigation **seven real TTS / six real ASR**;
  approved follow-up adds **one TTS / zero ASR**. All servers/workers close and
  the disposable root is removed on success. No operator project, original
  editorial input, raw timing, model asset or frozen package was changed. No
  timeline cut/package/render success is claimed by this synthesis task.

Durable audio: [initial hook](task-55-initial.wav),
[byte-identical recovered initial hook](task-55-successor-initial.wav),
[explicit regenerated hook](task-55-regenerated.wav).
Independent report audit confirms recovered initialAudio equals all six captured
records, initial hook WAV copies are identical, raw hash equals the original
capture and regenerated WAV bytes match their independently inspected hash.
The old retained `/tmp/numeric-55-project-SSwmc0` copy is now cleaned; current
proof survives in these reports/capture/media rather than requiring /tmp.

### Task 5.5 full regression and scoped closure

`npm test -- --maxWorkers=2` with loopback access — **PASS**, exit 0,
**408 files passed / six existing opt-in files skipped; 2,959 tests passed /
eight existing opt-in tests skipped**, 386.42 s. Supplemental
`/tmp/numeric-55-full.log`. All twelve measured-piece cases and four
installed-asset transport cases execute. No product/test edits follow this run.
`npm run build` — PASS, exit 0, `tsc --noEmit`; supplemental
`/tmp/numeric-55-build.log`.

Strict OpenSpec validation and `git diff --check` pass. The
[policy/dependency audit](task-55-policy-audit.json) verifies unchanged numeric
grammar/lexical authority, acoustic/candidate/pacing policies, actual worker,
runtime manifest/uv files and package manifests/locks against HEAD. No new
environment setting, service, tool, model/provider, port or download path.
Existing setup/first-use proof from 5.4 remains applicable; real official
provider/verifier/recognition/media constructors ran successfully here.

ICL-5 / PIL-54 closure checklist:

1. **Implemented:** requested-batch numeric preflight, source-mapped exact
   speech request, independently verified atomic audio/plan/provider binding,
   current caption correspondence/display and plan-change invalidation exist.
   The approved measured-piece behavior completes the real percentage path
   while retaining every original symbol/ID/support and strict numeric meaning.
2. **Reachable:** real default service graph → normal HTTP/client → official
   Kokoro and Whisper process adapters → independent FFprobe → persisted plan/
   audio → cached source captions/exports → restart and explicit segment
   regeneration. Observation is only at the real process boundary; source
   discovery/editorial content is an explicitly synthetic acceptance fixture.
3. **Verified:** actual seven TTS/six recognition report, exact six initial
   provider requests/provenance, zero-call ambiguous preflight and saves, public
   RED→GREEN, 1,237 affected tests, 249 after-refactor checks, 2,959 full tests,
   build and strict validation. New request changes only after explicit
   regeneration; old audio/plan/raw and the other five segments are preserved.
4. **Configuration-safe:** no external requirement introduced; existing pinned
   model/Python/provider/FFprobe/FFmpeg/storage setup and first-use failures are
   documented and verified. Real runtime verification succeeds without downloads.
5. **Dependency-complete:** the new derived phrase proof is supplied and validated
   across current caption/source/reference/hash consumers, not an unbound
   helper-only fix. Existing nonsplit bindings and legacy history/replay remain.
   Independent legacy existing-audio/listening/package work remains task 5.6 and
   sibling cut calibration/review retains its named owner; neither is claimed
   by this producer-specific record or required to silently authorize synthesis.
6. **Current evidence:** this section and the actual successor report/audio,
   source/grammar/policy audit and mapped public/runtime checks are the closure
   proof. Prior failed probe/RED and the former proposal/pause remain historical;
   generic suite success alone is not the basis of closure.

All six pass for this scoped producer obligation: **ICL-5 / PIL-54 → Closed**.
Other local ICL-1/2/3/6 remain In progress for exact remaining legacy/sibling
owners. ICL-4/7 remain Closed. Project counts **2 Open / 4 In progress /
3 Deferred / 47 Closed**; local **four In progress / three Closed**.
No Deferred transition or whole-change completion is claimed.

**Task 5.5 complete — 30/31 overall, Phase 3 6/7.** Next: task 5.6's actual legacy
digit-only audio/listening/browser/package lifecycle acceptance, then the
prescribed whole-change final gate. No task 5.6 work has started. Preserve the
current handoff as instructed; ask/wait before continuing to the next task.

Final task-state audit: CLI reports **30 complete / one remaining (5.6)**,
state ready. Strict validation and diff check PASS. The read-only
[ledger/source/link audit](task-55-state-audit.json) passes **162 links/anchors**,
56 unique index IDs with matching status/title/location, all local project
links/statuses and canonical scenario preservation. Original operator WAVs,
cut/model/runtime hashes and dependency manifests remain unchanged. PIL-54 is
Closed/archive and reciprocal ICL-5 Closed; every remaining record retains its
named owner. `handoff.md` remains byte-identical to HEAD. No task 5.6 work or
new phase handoff was started. Whole-change final gate is still mandatory.

## Superseded handoff after task 5.3

Historical incomplete Phase 3 task-boundary handoff, originally after task 5.3
(28/31, next 5.4). Superseded by the user-requested handoff after task 5.5;
not a resume point. Complete content retained below; relative links are rebased
from the change root to this evidence directory. Original handoff SHA-256:
`33f0e160b6156b6acc34cf8486f8797530facf4c1e2da1cc3f81fa181e3afebf`. Markers are explicitly historical.

<!-- HISTORICAL-MID-PHASE-HANDOFF:3 -->
# Phase 3 Task Handoff — INCOMPLETE

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Trigger:** User explicitly requested “ok create the handoff” after task 5.3
and its listening review. This is a task boundary within Section 5, not section,
phase or whole-change completion.
**Progress:** **28/31 overall; Phase 3 4/7 complete**.
**Scope:** Phase 3 — Real-runtime acceptance and closure, Section 5.
Complete: **5.1, 5.2, 5.3 and corrective 5.7**. Pending: **5.4, 5.5, 5.6**.
**Last completed task:** **5.3 — real numeric worker/reference/cut verification,
sample preservation, percentage boundary fix and user listening acceptance**.
**Next task:** **5.4 — focused/full tests, build, browser, strict OpenSpec and
dependency/configuration/link/ownership audits, including sibling overlap**.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Build check:** `npm run build` (`tsc --noEmit`), unchanged; PASS after task 5.3's
final source/test changes. [Proof](phase-3.md#percentage-sentence-completion--public-red-and-green).
**Workspace:** task 5.3's product change, regression test, reports, audio and
task/ledger/evidence/handoff updates are uncommitted. Preserve them all. No
pending RED, partial next task or owned running probe/server remains.

## Resume procedure and approvals

1. Select **incomplete Phase 3 / Section 5 / task 5.4**. Cross-check task boxes,
   evidence, code, ledger counts and retained assets; do not restart completed
   tasks from historical handoffs.
2. Phase 3 interface approval was “it does”; corrective 5.7 was approved with
   “sure”. Reuse those approvals for unchanged contracts. The 31-task plan and
   original IDs/phase boundaries are unchanged.
3. **One task at a time; ask and wait between tasks.** The user explicitly
   forbids writing/replacing handoffs unless asked to stop/create one. This
   request authorizes this handoff and stop, not task 5.4 in this session.
   A fresh apply invocation resumes 5.4 after the normal cross-checks.
4. Rerun the focused resume selection below before edits. New behavior defects
   require public RED before fixes; materially new contracts require a checkpoint.
5. Task 5.4 remains the next listed audit task, but **5.5 and 5.6 are still
   unexecuted**. A passing 5.4 suite cannot establish their real provider/legacy/
   browser acceptance or close their records. The skill's final gate still runs
   after every task is checked. Do not silently reorder IDs or waive remaining
   work to call 5.4 “final”.

Boundary assessment: the user reported **363K context used** and selected a
fresh-session handoff. The next audits span full tests, browser, configuration,
ownership and sibling deltas, followed by two substantial real-runtime tasks.
There is no incomplete implementation cycle; decisions and exact proof are
durable. Reorientation has lower risk than carrying the accumulated context.

## Task 5.3 outcome and product change

- Real installed, hash-verified Kokoro/CTC/FFprobe checks cover all eight numeric
  families plus a large-cardinal example. Controlled fixture generation made
  **12 explicit TTS / zero recognition** calls; real provider investigation made
  **18 worker executions**, plus one historical lexical probe process. These
  fixtures do not satisfy 5.5's application-level synthesis/provenance acceptance.
- **Seven actual CTC-refined cuts** (large cardinal, ordinal, year, percentage,
  money, date, digits) materialized into independently probed native chunks.
  Reconstruction preserves **515,868 original frames byte-for-byte**, in order.
  Inputs, original group IDs/support/display and source WAVs remain unchanged.
- Cardinal and signed-decimal references resolve, but those controlled cuts
  remain blocked by weak edge characters. Silence is rejected. A separate
  ordinal negative passes both model crops' confidence limits but fails native
  quiet-interval ownership with gap amplitude 66/32768 above the unchanged .001
  PCM limit. No thresholds/model pins or automatic family eligibility changed.
- Real percentage input exposed a semantic completion bug: `12.5%. Continue.`
  resolved the reference but did not find a complete sentence boundary.
  `src/timeline/scene-speech-boundaries.ts:thoughtEnds` now skips a `%` suffix
  after a numeric token when inspecting following terminal punctuation. Actual
  punctuation is still required; abbreviation/decimal/group protections remain.
  Public matcher RED had four failures/two passing negatives; all six now pass.
  The real percentage rerun then passes worker → planner → native materializer.
  No export/interface/schema/policy version changed. Regression:
  `tests/32_resolve-numeric-acoustic-references/numeric-boundaries.test.ts`.
- **User listening acceptance is complete.** User reported the comparisons sound
  fine, flagging only the final historical excerpt at ~60 s. That excerpt is
  original source **27.8–29.0 s**, beginning inside “him” (27.70–27.94) and ending
  inside “old” (28.56–29.04). Byte comparison proves review-assembly cropping,
  not a paced cut or source rewrite. Preserve the reviewed montage unchanged.
  A separate **26.94–32.64 s** contextual excerpt is supplied. Do not request
  another acceptance of the already accepted paced pairs or call the snippet
  a production cut defect. [Exact acceptance and crop proof](phase-3.md#user-listening-acceptance-and-historical-excerpt-crop).
- Durable [summary](task-53-summary.json) chooses successor reports.
  The main report retains its historical pre-fix percentage boundary rejection;
  current percentage proof is in `task-53-percentage-result.json`.

## Real-project outcome retained from 5.2 and 5.7

Original `/mnt/e/Video_Projects/story-of-jesus` is unchanged. All six original and
retained-copy WAV hashes match capture. Original project has no complete raw
cache; old pre-session copies were absent. Task 5.2 explicitly acquired six ASR /
zero TTS on a copy, then reused the raw cache with zero ASR/TTS. It produced
**99 cues**, not the lost older capture's 98. Current shared authority resolves
**907 groups**, including measured `12` → `TWELVE` by approved counterpart,
original word `word-script-timeline-13-4`, support **28.10–28.36 s**.

Task 5.7's cache-only default-startup HTTP/client run made **TTS 0 / ASR 0 /
worker 1**. Twelve contexts fit **31,865 request bytes** under the unchanged
4 MiB bound. The real worker returns completed/verified twelve-boundary data.
**TWELVE is outside those crops**; that run proves reachability/transport,
not acoustic verification of the numeric group. ICL-7/PIL-56 remains Closed.

The actual project still blocks **scene-5 / script-timeline**: “No complete
native quiet interval satisfies independent ownership, guards and displacement.”
Package preparation, render preflight and restart retain that blocker. No
six-WAV pacing/package/render success is claimed. Pronunciation cannot cure an
independent unsafe cut; sibling contextual calibration remains separately owned.

Retained disposable roots (verify availability/hashes before use):

- `/tmp/numeric-52-project-sb3saW/story-of-jesus` — latest six-WAV cache copy.
- `/tmp/numeric-52-project-Mk97JY/story-of-jesus` — initial acquired-raw copy.
- Raw SHA-256: `794abd777e3231483d3c53ffbc24b06494f1f7959e44affbba70e635c059bb55`.
- `/tmp/numeric-53-recordings` and `/tmp/numeric-53-money` — generated calibration
  sources/chunks. Durable results/audio are in change-local `evidence/task-53-*`.

The existing `evidence/task-52-project-probe.mts` **copies its source** and forbids
TTS/cached recognition, but explicitly acquires raw data when absent. Inspect
cache availability before a zero-ASR run; never mutate the operator project.
Use `NODE_ENV=test` before importing `src/backend/start.ts`; use `node --import
tsx` to avoid the tsx CLI IPC socket. Loopback HTTP tests require socket access;
the sandbox produced `listen EPERM 127.0.0.1`, resolved by the permitted escalation.
No implicit download/provider/recognition fallback or broad process termination.

## Still-binding contracts

- Read the complete [Phase 2 public-contract audit](../phase-2-public-contract-audit.md)
  for exact unions, registration/routes, versions, source-reader non-recursion,
  atomic publication/recovery and stale UI guards; this summary does not replace it.
- Policy `english-numeric-speech-v1`; occurrence ID
  `numeric-expression-v1:<64 lowercase SHA-256 hex>`; plan/choice schema 1;
  narration schema 3; reconciliation schema 3/algorithm 4; acoustic schema 2/
  algorithm 3; pacing schema/algorithm 3. Legacy readers/history stay intact.
- Keep full numeric reference authority in local contexts, hashes and durable
  evidence. Worker transport omits only its repeated full `referenceAuthority`;
  preserve every crop/range/group/reference/ID/context hash. Validator reuses its
  freshly recomputed authority synchronously for endpoint lookups. Full source,
  reference, evidence and context predicates remain mandatory.
- Default startup injects one numeric runtime into narration/timing/timeline;
  package/render and standalone visual commands consume it. Read original
  approval/registered WAV/raw support without choice-dependent readiness recursion.
  Registration hashes decoded UTF-8; original WAV identity hashes bytes.
- Save/revoke/preview/read require exact occurrence/source/revision guards.
  Existing-audio confirmation needs current playable preview/listening. Revoke
  uses fresh decision-specific **revokeBinding**, not set/preview binding.
  Operations invoke no TTS/ASR and authorize no cuts. New intent needs explicit
  audio generation; retrospective choices allow explicit reusable-cache refresh.
- UI keeps approved display/server options, rejects obsolete responses, reloads
  uncertain writes and guards workflow refresh. Preview remains PCM16 mono/stereo
  8–96 kHz, 30 s / 4 MiB response, 256 MiB source / 4096 RIFF chunks.
- Preserve original script/editorial/WAV/raw IDs/support and frozen packages.
  No internal group timestamps/cuts or fictional legacy speech plans. Historical
  automatic eligibility is empty. Vitest default stays 30 s; explicit budgets
  and opt-in policies remain. No model/cut threshold tuning is approved.

## Verification and focused resume

Current task 5.3 proof: **1,003 distinct focused tests pass** across an initial
28-file run (1,002 pass / one socket denial) and a socket-enabled rerun of all
six numeric-operation tests. Build and strict OpenSpec pass. This is not a claim
of one clean 1,003-test invocation or a full-suite gate after the percentage fix.
Historical 5.7 full suite: 406 files / 2,941 tests passed, six existing opt-in
files / eight tests skipped. **It predates the percentage fix**. Task 5.4 must
run a fresh full suite/build/browser/audits; whole-change final gate remains later.

At this handoff, the six percentage boundary tests passed again; only notes,
listening acceptance metadata and the contextual excerpt changed after task
verification. No redundant full/runtime test was needed for these handoff edits.

Rerun on resume before edits (**six files / 58 tests** expected, with all four
installed-model transport cases executing):

```sh
./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-boundaries.test.ts tests/32_resolve-numeric-acoustic-references/numeric-worker-transport.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts --maxWorkers=2
```

## Required context

- Complete [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md) and all
  four complete capability specs: [numeric](../specs/numeric-speech-normalization/spec.md),
  [narration](../specs/narration-subtitle-pipeline/spec.md),
  [timeline](../specs/production-timeline/spec.md), [shell](../specs/local-frontend-backend-shell/spec.md).
- Complete [public-contract audit](../phase-2-public-contract-audit.md),
  [transport/side-effect contract](../contract-inventory.md#phase-2-transport-and-side-effect-contract),
  [planning audit](../planning-audit.md), [numeric guide](../../../../docs/numeric-speech.md)
  and [runtime setup](../../../../docs/narration-runtime.md): final whole-change sweep.
- [Phase 3 approval](phase-3.md#interface-approval-and-scope), complete
  [5.3 proof](phase-3.md#task-53), complete
  [5.7 correction/closure](phase-3.md#task-57),
  [5.2 source/reacquisition limits](phase-3.md#task-52),
  [continuation/handoff preference](phase-2.md#continuation-and-handoff-clarification).
- [Change ledger](../integration-ledger.md), [project index/active records](../../../../planning/integration-ledger.md),
  relevant full PIL-45/48/49/54/55 and archived [PIL-56](../../../../planning/integration-ledger-closed.md#pil-56).
  Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
- Source surfaces: numeric parser/lexical/service/runtime/current/plan/preview,
  reconciliation/support/reference authority, speech-edge contexts/provider/
  validation, scene speech matching/planner/materializer, normal timing/timeline/
  package/readiness/startup and mounted UI. Sweep their exports and consumers
  against task 5.4 rather than treating passing unit tests as runtime closure.

## Supporting evidence

- [Latest task map](task-53-summary.json),
  [source/policy audit](task-53-source-audit.json),
  [user feedback/crop manifest](task-53-listening-review.json),
  [reviewed audio](task-53-listening-review.wav),
  [fuller original context](task-53-historical-context.wav).
- [5.1 runtime fixture](task-51-runtime-result.json),
  [5.7 real-project result](task-57-project-result.json),
  [5.7 policy audit](task-57-policy-audit.json),
  [historical candidate probe](task-53-historical-candidates.json).
- [This handoff request/checks](phase-3.md#handoff-after-task-53).
  The predecessor is preserved as historical evidence, not another resume point.

## Integration state and remaining owners

Project **2 Open / 5 In progress / 3 Deferred / 46 Closed**; change **six In
progress / one Closed**. No formal blocked-by change or new external dependency.
Unrelated PIL-6/36/37 deferrals are not consumed. No task 5.3 record closes merely
because its focused/runtime/listening proof passes.

- **ICL-7/PIL-56 Closed:** bounded worker transport proof remains verified.
- **ICL-1/PIL-45 In progress:** numeric real-family/cut/listening proof now done;
  final numeric audit 5.4 and sibling contextual calibration remain separate.
- **ICL-2/PIL-49 In progress:** native sample preservation done; final/current/
  legacy/application/package acceptance remains 5.4–5.6; sibling consumers separate.
- **ICL-3/PIL-48 In progress:** actual audio/browser/package recovery 5.4–5.6;
  sibling general boundary-review presentation separately owned.
- **ICL-4 In progress:** real worker/setup/cut/listening proof done; dependency,
  configuration, overlapping deltas and ownership audit remains 5.4.
- **ICL-5/PIL-54 In progress:** real application provider request/audio/provenance
  acceptance 5.5. Direct fixture synthesis does not close it.
- **ICL-6/PIL-55 In progress:** source-bound existing-audio legacy listening/
  browser/save/reload/revoke/package acceptance 5.6. Calibration listening does
  not close that application workflow.

**Resume:** Clear context, then run:
`$openspec-apply-change resolve-numeric-acoustic-references`

Resume **task 5.4**, one task at a time. Do not suggest verify/archive or claim
full completion until 5.4–5.6 and the prescribed final gate actually pass.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:3 -->

## Handoff after task 5.5

2026-10-31. User reported **391K context used**, asked whether this was a good
handoff point, then explicitly instructed **“do the handoffs”**. Task 5.5 is
verified; no pending RED, partial next-task work or owned runtime process remains.
The next task 5.6 spans legacy digit-only source preservation, actual listening/
browser interaction, revision/source races, independent unsafe-cut rejection and
production package/readiness, followed by the mandatory whole-change final gate.
The current context already carries detailed source/provenance/contract reasoning.
A fresh session reduces context load; durable fixtures, exact public contracts,
commands/reports and ledger ownership make recovery straightforward.

This authorizes replacing the current handoff and stopping at this task boundary.
It does not declare Section 5/Phase 3 complete or start task 5.6. The prior complete
handoff is preserved above, with all links rebased and markers made historical.
Build check remains `npm run build`; effective decision and current PASS proof
remain in task 5.5's full regression/closure section. No app behavior changed
while preparing this handoff, so no redundant full-suite/build rerun is required.

Handoff verification:

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/split-numeric-measurements.test.ts tests/32_resolve-numeric-acoustic-references/numeric-choice-persistence.test.ts tests/32_resolve-numeric-acoustic-references/numeric-pronunciation-preview.test.ts tests/32_resolve-numeric-acoustic-references/numeric-operations.test.ts tests/32_resolve-numeric-acoustic-references/numeric-controls.test.tsx tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts --maxWorkers=2`
with loopback access — **PASS**, exit 0, **6 files / 109 tests**, 22.27 s.
Supplemental `/tmp/numeric-55-handoff-focus.log`. This is focused handoff proof,
not another whole-change final gate or task 5.6 execution.

Pre-replacement ledger/source/link audit passed. Draft plus archived predecessor
verification resolved **82 Markdown file/anchor references**. The complete old
handoff was preserved before atomic replacement. One current MID-PHASE marker
remains, with 30/31 tasks, build continuity and exact next task 5.6. Tasks now
link the current resume point; no checkbox or ledger status changed in this turn.

The audit helper's historical handoff-equals-HEAD assertion now has explicit
`--allow-handoff-update` for this user-authorized uncommitted replacement. It
retains every ledger/link/source check; authorization and archive/hash verification
are recorded here rather than pretending the new handoff equals HEAD. This is a
mechanical audit utility update, with no application behavior change.
Current handoff SHA-256: `fccc4aebadc330a48970258057b50206d04bf3582bc9e18b06a873a3d5360d05`.

Final replacement audit PASS: **177 current Markdown links/anchors**, project
2 Open / 4 In progress / 3 Deferred / 47 Closed, local four In progress / three
Closed; all original operator WAV/policy hashes unchanged. Strict OpenSpec and
diff validation pass. New handoff hash matches its
[check manifest](handoff-after-task-55-checks.json); temporary sibling is removed.
Exactly one active handoff remains. Stop for context clear; task 5.6 is unstarted.


## Superseded handoff after task 5.5 final retirement

Historical only; all task-5.6 resume instructions are superseded by the verified
final gate. Original SHA-256 `fccc4aebadc330a48970258057b50206d04bf3582bc9e18b06a873a3d5360d05`. Link rebasing and historical-marker
conversion were round-trip verified against the complete original before replacement.

<!-- HISTORICAL-MID-PHASE-HANDOFF:3 -->
# Phase 3 Task Handoff — INCOMPLETE

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Trigger:** User reported **391K context used**, accepted the recommendation
to hand off at a verified task boundary and instructed **“do the handoffs”**.
This is within Section 5; Section 5, Phase 3 and the whole change remain incomplete.
**Progress:** **30/31 overall; Phase 3 6/7**. Complete: 5.1–5.5 and corrective 5.7.
**Last completed task:** **5.5 — real synthesis request/plan/audio/caption proof,
approved measured-piece fix and explicit regeneration acceptance**.
**Next task:** **5.6 — actual legacy digit-only 1989/12 listening/choice recovery,
save/reload/revoke, semantic/source races and independent cut/package readiness**.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Build check:** `npm run build` (`tsc --noEmit`), unchanged and PASS after all
final task 5.5 source/test changes. [Current gate proof](../evidence/phase-3.md#task-55-full-regression-and-scoped-closure).
**Workspace:** task 5.4/5.5 changes, captured fixtures/reports/audio, source,
tests and this handoff are **uncommitted**. Preserve tracked and untracked files.
No pending RED, partial task 5.6 or owned running server/worker remains.

## Resume procedure and approvals

1. Resume **incomplete Phase 3 / Section 5 / task 5.6**. Cross-check task boxes,
   current source, evidence, links and ledgers before edits. Read Required context
   and the supporting claims below; historical handoffs never select the task.
2. Reuse Phase 3 approval **“it does”**, transport correction **“sure”**, and
   measured-piece approach approval **“ok do that”**. Exact new derived input/hash
   decisions are in the contract inventory. No further interface approval is
   needed for unchanged contracts; newly discovered material seams require one.
3. **One task at a time; ask and wait between tasks.** Do not replace handoffs
   unless explicitly asked. A fresh apply invocation authorizes resuming 5.6
   after the normal cross-checks; this handoff-writing turn starts no 5.6 work.
4. Rerun the focused selection below before edits. Behavior defects need public
   RED; existing verification tasks use actual runtime proof without synthetic
   success claims. Legacy listening acceptance must be established, not inferred
   from scripted clicks or the earlier unrelated cut-listening review.
5. After 5.6, execute the skill's **whole-change final gate**: full suite/build,
   public-surface sweep, configuration/dependency/ownership and ledger closure.
   A checked 5.4 does not waive this later gate. No verify/archive recommendation
   until every applicable remaining obligation is closed or validly Deferred.

Boundary assessment: task 5.5 is fully verified and all decisions/proof are
durable. The next task spans real legacy audio, browser/listening, races and
package/readiness; the final gate spans the whole change. The user's reported
context load makes a fresh session appropriate. [Request/history](../evidence/phase-3.md#handoff-after-task-55).

## Current implementation and proof

- **5.4:** full suite/build, real desktop/narrow browser save/revoke/PCM playback,
  nine offline first-use failures, usable runtime and complete dependency/link/
  ownership audit passed. Restored two canonical caption scenarios verbatim and
  rebased only the sibling's overlapping timeline/shell requirement blocks.
  Sibling task state/implementation claims and archived caption history stayed
  unchanged. [Audit](../task-54-public-contract-audit.md), [proof](../evidence/phase-3.md#task-54).
- **5.5:** actual normal application → official real Kokoro/verifier/Whisper/
  FFprobe adapters; observation only wraps the real process executor. Six initial
  TTS calls use exact saved speech plans, retain digit display and bind verified
  audio/provider/script/request identities. Ambiguous currency/date batches
  return typed HTTP 409 before any provider/verifier call.
- The real raw phrase contains `12.5%`, but measured pieces are `12`, `.5`, `%`.
  The approved fix derives **numeric-only** joins from exact original phrase/
  piece coverage. Caption and acoustic references retain all three original IDs
  and full **2.10–3.58 s** support. Grammar is unchanged; missing/conflicting
  source proof or symbols still block. Legacy replay remains frozen.
- `src/shared/measured-numeric-text.ts` owns projection and original lexical-
  piece token ranges. `anchored-caption-correspondence.ts` and the current
  support engine in `script-word-reconciliation-v3.ts` consume it. The acoustic
  adapter supplies optional **`AcousticReferenceInput.measuredPhrases`** original
  phraseId/text/ordered sourceWordIds, only for joined phrases. The resolver
  validates/recomputes it and binds proof into group/source hashes.
- Existing nonsplit bindings and all persisted versions stay unchanged. These
  split inputs previously had no valid successful authority to reuse. No worker
  payload, provider, model, numeric grammar or cut/PCM limit changed. Read the
  [exact approved contract](../contract-inventory.md#approved-measured-piece-contract--task-55).
- Public captured RED expanded to seven failing positives/authority cases and
  five passing negatives; all **12 now pass**, including signs/currency/date/
  ordinal/repeated values and tampered/missing phrase proof. Portable capture is
  `tests/32_resolve-numeric-acoustic-references/fixtures/split-percent-capture.json`.
- The retained real six-WAV/raw copy refreshed captions and exports with **zero
  additional TTS/ASR**. Caption display is exactly `In 1989, the rate was 12.5%
  for 12 people.` Current narration has **warning, zero blocking issues** for a
  separate case-only `the` → `The` correction; no human listening is fabricated.
- Saving a different year reading leaves state/WAV/raw bytes unchanged, returns
  **regenerate-audio**, and produces numeric-choice-stale across restart. Only
  explicit hook regeneration invokes Kokoro once, preserving old audio/plan
  history and all five unaffected segments. Total investigation: **TTS 7 / ASR 6**;
  approved follow-up adds **TTS 1 / ASR 0**. No implicit download.
- Task 5.5 real project `/tmp/numeric-55-project-SSwmc0` was **cleaned on success**.
  Do not run its resume probe expecting that root to exist. Durable initial/
  regenerated hook WAVs, raw/state/report and test capture remain available.
  These WAVs are controlled new-synthesis evidence, not historical legacy TTS
  provenance. Any 5.6 legacy fixture must be explicitly identified and frozen
  before recovery; never invent a historical speech plan or rewrite operator data.

## Still-binding safety and lifecycle contracts

- Policy `english-numeric-speech-v1`; occurrence IDs
  `numeric-expression-v1:<64 lowercase SHA-256 hex>`; plan/choice schema 1;
  narration schema 3; reconciliation schema 3/algorithm 4; acoustic schema 2/
  algorithm 3; pacing schema/algorithm 3. Legacy readers/history stay intact.
- **Historical automatic eligibility is empty.** Defaults/high CTC scores and
  saved pronunciation establish neither historical wording nor safe cuts.
  Use real existing-audio preview/listening/choice recovery where unresolved.
- Save/revoke/preview/read use exact occurrence/source/revision guards. Existing-
  audio confirmation needs current playable preview and actual listening.
  Revoke uses fresh decision-specific **revokeBinding**, not set/preview binding.
  Save/revoke never invokes TTS/recognition or grants cut authority.
- New synthesis intent requires explicit audio generation; retrospective choice
  preserves WAV/raw/script and allows explicit cache refresh when current.
  Source readers use original committed approval/registration/WAV/raw support,
  without recursive choice-dependent readiness. Registration hashes decoded
  UTF-8; original WAV identity hashes bytes.
- Keep full numeric authority in local contexts/hashes/durable evidence. Worker
  projection omits only its repeated full `referenceAuthority`; every crop/range/
  group/reference/ID/context hash and unchanged 4 MiB bound remains. Expected
  lookup reuses freshly recomputed authority synchronously without weaker checks.
- Preview bounds: native PCM16 mono/stereo, 8–96 kHz, complete group ≤30 s,
  4 MiB response, 256 MiB source and 4096 RIFF chunks. UI owns cancellation/Blob
  cleanup, stale project/action guards and explicit listening confirmation.
- Preserve original script/editorial/WAV/raw IDs/confidence/support and frozen
  package bytes. No internal group timestamps/cuts or model/PCM threshold tuning.
  Vitest default stays 30 s; explicit budgets and opt-in policies remain.

## Historical real-project/cut proof and limits

Original `/mnt/e/Video_Projects/story-of-jesus` remains unchanged; six original
WAV hashes match capture. It lacks the old complete raw cache. Task 5.2 explicitly
acquired six ASR/zero TTS on a copy, then reused it with zero models: 99 cues,
907 groups, measured `12` → `TWELVE` by approved counterpart, original support
28.10–28.36 s. Old `/tmp/numeric-52-project-*` copies are **not dependable**;
5.4 found the retained copy absent. Durable reports retain the exact prior proof.
Never silently reacquire ASR or claim zero-call reuse of an absent cache.

5.7's real default-startup cache run made TTS 0 / ASR 0 / worker 1, sending
31,865 bytes / twelve contexts and receiving verified twelve-boundary data.
TWELVE was outside those model crops; transport proof is separate from numeric
speech proof. Actual **scene-5 / script-timeline native quiet-interval failure**
remains blocked through pacing/package/render/restart. Pronunciation cannot cure
it; sibling contextual calibration owns that independent difficult boundary.

5.3 separately verified all numeric families, seven accepted controlled cuts,
515,868 source frames reconstructed exactly and user listening acceptance.
Cardinal/decimal weak-edge, silence and native-PCM negatives remain blocked.
The old historical snippet's clipped edges were a review-assembly artifact;
fuller original context was supplied. Do not reclassify it as a production defect
or treat accepted controlled cut pairs as 5.6 legacy application listening proof.

## Verification and focused resume

Current full suite after all final 5.5 source/tests:
`npm test -- --maxWorkers=2` → **408 files / 2,959 tests pass**, six existing
opt-in files/eight tests skipped, 386.42 s. `npm run build` and strict OpenSpec
pass. All twelve measured-piece and four installed-asset transport cases execute.
[Exact evidence](../evidence/phase-3.md#task-55-full-regression-and-scoped-closure).

The same handoff selection **PASSed: six files / 109 tests**, exit 0, 22.27 s.
Rerun before resume edits:

```sh
./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/split-numeric-measurements.test.ts tests/32_resolve-numeric-acoustic-references/numeric-choice-persistence.test.ts tests/32_resolve-numeric-acoustic-references/numeric-pronunciation-preview.test.ts tests/32_resolve-numeric-acoustic-references/numeric-operations.test.ts tests/32_resolve-numeric-acoustic-references/numeric-controls.test.tsx tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts --maxWorkers=2
```

Use `NODE_ENV=test` before importing backend startup and `node --import tsx` for
probes. Loopback tests need socket access; prior sandbox EPERM was resolved by
approved escalation. No implicit downloads or broad process termination.
The read-only `evidence/task-54-audit.py` now supports **`--allow-handoff-update`**
for this explicitly authorized uncommitted replacement; without it the historical
assertion that handoff equals HEAD will deliberately fail. All ledger/link/source
checks remain enforced. Verify this handoff against its task/evidence state.

## Required context

- Complete [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md), and
  all four complete specs: [numeric](../specs/numeric-speech-normalization/spec.md),
  [narration](../specs/narration-subtitle-pipeline/spec.md),
  [timeline](../specs/production-timeline/spec.md), [shell](../specs/local-frontend-backend-shell/spec.md).
- Complete [Phase 2 contract inventory](../phase-2-public-contract-audit.md), including
  its task 5.5 supplement; [transport/side effects](../contract-inventory.md#phase-2-transport-and-side-effect-contract)
  and [measured-piece contract](../contract-inventory.md#approved-measured-piece-contract--task-55).
  Preserve complete discriminants/versions, source non-recursion and stale UI guards.
- [Planning audit](../planning-audit.md), [5.4 public/dependency/ownership audit](../task-54-public-contract-audit.md),
  [numeric guide](../../../../docs/numeric-speech.md) and [runtime setup](../../../../docs/narration-runtime.md).
- [Phase 3 interface approval](../evidence/phase-3.md#interface-approval-and-scope),
  [task 5.5 approved implementation](../evidence/phase-3.md#approved-measured-piece-implementation),
  [actual cached recovery/regeneration](../evidence/phase-3.md#real-cache-recovery-and-explicit-regeneration-acceptance),
  [5.5 closure](../evidence/phase-3.md#task-55-full-regression-and-scoped-closure),
  [5.3 listening/limits](../evidence/phase-3.md#task-53),
  [5.7 transport/closure](../evidence/phase-3.md#task-57),
  [5.2 source/cache limits](../evidence/phase-3.md#task-52).
- [User continuation/handoff rule](../evidence/phase-2.md#continuation-and-handoff-clarification),
  [current handoff request/checks](../evidence/phase-3.md#handoff-after-task-55).
- [Local ledger](../integration-ledger.md), [project index/active records](../../../../planning/integration-ledger.md),
  relevant PIL-45/48/49/55 and archived [PIL-54](../../../../planning/integration-ledger-closed.md#pil-54)
  / [PIL-56](../../../../planning/integration-ledger-closed.md#pil-56).
  Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting evidence

- [5.5 actual successor report](../evidence/task-55-successor-result.json),
  [original blocked capture](../evidence/task-55-blocked-result.json),
  [original raw](../evidence/task-55-raw.json), [state](../evidence/task-55-state.json),
  [initial WAV](../evidence/task-55-initial.wav), [regenerated WAV](../evidence/task-55-regenerated.wav),
  [policy/dependency audit](../evidence/task-55-policy-audit.json).
- [5.4 browser report](../evidence/task-54-browser-result.json),
  [offline first-use checks](../evidence/task-54-runtime-results.json),
  [installed runtime](../evidence/task-54-installed-runtime.json).
- [5.3 final map](../evidence/task-53-summary.json),
  [actual user acceptance/crop proof](../evidence/phase-3.md#user-listening-acceptance-and-historical-excerpt-crop),
  [5.7 worker report](../evidence/task-57-project-result.json),
  [5.1 fixture/package proof](../evidence/task-51-runtime-result.json).
- [Complete predecessor preserved](../evidence/phase-3.md#superseded-handoff-after-task-53).

## Integration state and remaining owners

Project **2 Open / 4 In progress / 3 Deferred / 47 Closed**; local **four In
progress / three Closed**. No formal blocked-by change or new dependency.
Unrelated PIL-6/36/37 deferrals are not consumed.

- **ICL-4 Closed:** extension/setup/configuration/overlap audit verified in 5.4.
- **ICL-5/PIL-54 Closed:** actual producer/request/provenance/caption/regeneration
  acceptance and six closure checks pass in 5.5; project record archived.
- **ICL-7/PIL-56 Closed:** bounded transport/default worker reachability verified.
- **ICL-1/PIL-45 In progress:** numeric proof done; sibling contextual calibration
  and precise final integration disposition remain separately owned.
- **ICL-2/PIL-49 In progress:** current/new-audio support/exports verified; 5.6
  legacy application/package acceptance and sibling cut consumers remain.
- **ICL-3/PIL-48 In progress:** 5.6 actual legacy listening/browser/package
  recovery; sibling general cut-review presentation remains separate.
- **ICL-6/PIL-55 In progress:** 5.6 source-bound 1989/12 legacy preview/listen/
  select/custom/save/reload/revoke, semantic/race/cut/package acceptance.

Shared project records cannot globally close from numeric tests alone while
sibling work is unverified. Final gate must resolve each local scope honestly;
do not invent deferrals or waive graceful-behavior/ownership requirements.

**Resume:** Clear context, then run:
`$openspec-apply-change resolve-numeric-acoustic-references`

Resume **task 5.6**, then perform the prescribed final gate. This is one current
incomplete-phase handoff, not whole-change verification or archive readiness.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:3 -->
