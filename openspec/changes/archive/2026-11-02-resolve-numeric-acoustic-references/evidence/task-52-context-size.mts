/** Read-only diagnosis of the captured request-size rejection. No worker call,
 * source edit, transport substitution or raised request limit. */
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { createLocalShellServerDependencies } from '../../../../src/backend/start.ts';
import { createProductionTimelineRuntimeInputReader } from '../../../../src/timeline/production-timeline-runtime.ts';
import { resolveReconciledSpeechTiming } from '../../../../src/narration/script-word-reconciliation.ts';
import { validateSpeechTiming } from '../../../../src/narration/speech-timing.ts';
import { matchSceneSpeechBoundaries } from '../../../../src/timeline/scene-speech-boundaries.ts';
import { createSpeechEdgeContexts } from '../../../../src/timeline/speech-edge-contexts.ts';

if (process.env.NODE_ENV !== 'test') throw new Error('NODE_ENV=test required');
const projectPath = resolve(process.argv[2]);
const state = JSON.parse(await readFile(join(projectPath, 'artifacts/narration/active.json'), 'utf8'));
const timing = JSON.parse(await readFile(join(projectPath, 'artifacts/narration/speech-timing.json'), 'utf8'));
assert.ok(validateSpeechTiming(timing).valid);
const current = resolveReconciledSpeechTiming({ timing, approvedSegments: state.segments, numericSpeech: {} });
assert.equal(current.status, 'resolved');
const runtime = createLocalShellServerDependencies({ workspaceRoot: dirname(projectPath) });
// Only the timing-reader boundary is supplied from the validated persisted
// snapshot; all editorial/narration/media/approval/caption readers remain real.
const inputs = await createProductionTimelineRuntimeInputReader({ ...runtime, createId: () => 'size-diagnostic',
  numericSpeechReader: runtime.numericSpeech, productionTiming: { readiness: async () => ({ status: 'ready',
    timing: current.timing, effectiveSegments: current.segments, effectiveCaptionSegments: current.effectiveSegments }) } } as any)
  .read({ projectId: state.projectId });
assert.equal(inputs.status, 'ready', JSON.stringify(inputs));
if (inputs.status !== 'ready') throw new Error('Current snapshot required');
const boundaries = matchSceneSpeechBoundaries(inputs.value);
assert.equal(boundaries.status, 'matched');
if (boundaries.status !== 'matched') throw new Error('Matched boundaries required');
const contexts = createSpeechEdgeContexts(inputs.value, boundaries.boundaries);
const bytes = (value: unknown) => Buffer.byteLength(JSON.stringify(value));
const authorityHashes = [...new Set(contexts.map(c => c.referenceAuthority.authorityHash))];
const result = { status: 'DIAGNOSED', projectPath, rawInputMode: 'validated-persisted-snapshot',
  contextCount: contexts.length, contextBytes: bytes(contexts), requestLimitBytes: 4 * 1024 * 1024,
  overLimitWithoutSourceEnvelope: bytes(contexts) > 4 * 1024 * 1024,
  uniqueAuthorityHashes: authorityHashes,
  authorityBytesPerContext: contexts.map(c => bytes(c.referenceAuthority)),
  authorityGroupCountPerContext: contexts.map(c => c.referenceAuthority.groups.length),
  contextsHash: createHash('sha256').update(JSON.stringify(contexts)).digest('hex'),
  diagnosticBytesWithoutRepeatedAuthority: bytes(contexts.map(({ referenceAuthority, ...rest }) => rest)),
  boundaryCount: boundaries.boundaries.length,
  limitations: 'Counterfactual byte measurement only. No deduplicated request was sent and no cut/model acceptance is implied.' };
await writeFile('/tmp/numeric-52-context-size.json', JSON.stringify(result, null, 2));
console.log(JSON.stringify(result));
