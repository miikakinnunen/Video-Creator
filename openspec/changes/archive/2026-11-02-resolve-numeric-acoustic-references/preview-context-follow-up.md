# Pronunciation preview context follow-up

User requested more listening context after the completed apply run because
exact measured expression crops were too short to judge pronunciation.

Preview playback now includes **up to one second before and after** the full
source-bound target, clamped to the registered recording's edges. The existing
30-second/native-frame and 4 MiB response limits reduce only added context;
an oversized complete target still blocks. Source WAVs, raw timing, original
group IDs/support, pronunciation bindings and saved choices are unchanged.
There is no TTS/recognition or new client-supplied path/time/setting. The UI
explains the context and the operator guide documents the behavior.

Metadata contract: `startSeconds`/`endSeconds` continue to describe the target's
original measured support; `startFrame`/`endFrame` describe the actual contextual
playback crop. Existing source/revision/containment/cancellation/replacement
checks and explicit listening confirmation remain.

Public RED: the preview test selection first returned **five failed / 29 passed**
against exact-support cropping. Updated existing expectations verify native
context at both recording edges and outward rounding; added duration/byte-limit
cases prove that the complete target survives reduced padding with unchanged
source samples and original support metadata.

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-pronunciation-preview.test.ts tests/32_resolve-numeric-acoustic-references/numeric-controls.test.tsx tests/32_resolve-numeric-acoustic-references/numeric-operations.test.ts --maxWorkers=2`
with required loopback/process access — **PASS, three files / 59 tests**, exit 0,
32.33 s. `npm run build` PASS; `git diff --check` PASS. The large native buffer
checks were subsequently made faster with `Buffer.equals`, retaining exact
byte comparison; the 34-case preview selection was rerun after that test-only
refinement. No product code changed after the 59-case run/build.

This is a directly requested follow-up, not an additional OpenSpec phase. The
earlier 2,977-test whole-change gate predates this follow-up; it is not described
as a new full-suite run. A future all-done audit must include current code.
Existing saved decisions need no migration; reload an already loaded preview
to hear the new surrounding context.
