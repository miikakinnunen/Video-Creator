// Task 2.3 isolated verification; NODE_ENV=test prevents importing backend startup from listening.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { evidenceRuntimeFixture } from '../../../../tests/33_narration-timeline-fix-and-loading-performance/evidence-runtime-fixture.ts';
import { spanTimelineFixture } from '../../../../tests/31_reconcile-anchored-caption-spans/span-timeline-fixtures.ts';
import { prepareOriginalSpeechEvidence } from '../../../../src/timeline/original-speech-evidence.ts';
import { resolveTimelineAcousticReferenceGroups } from '../../../../src/timeline/timeline-acoustic-reference-groups.ts';
import { hashNumericProductionAuthority } from '../../../../src/timeline/numeric-reference-authority.ts';
import { sceneSpeechEdgeBindingHash } from '../../../../src/timeline/scene-acoustic-boundaries.ts';
import { matchSceneSpeechBoundaries } from '../../../../src/timeline/scene-speech-boundaries.ts';
const f = await evidenceRuntimeFixture();
try {
 const before = await f.sourceBytes(), calls = f.calls();
 const state = await f.numeric.readNumericSpeech(f.input); assert.equal(state.status,'ready');
 const read = await f.reader.read(f.input); assert.equal(read.status,'ready');
 const inputs = read.value;
 const resolved = resolveTimelineAcousticReferenceGroups(inputs); assert.equal(resolved.status,'resolved');
 for (const {decision} of state.decisions) {
  const group = resolved.groups.find(g=>g.segmentId===decision.segmentId && g.selections.some(s=>s.expressionId===decision.expression.expressionId));
  assert.equal(group.bindingHash,decision.referenceBinding);
 }
 console.log('PASS all six saved reference bindings independently reproduced');
 for (const change of ['missing-original','raw-word','raw-time','original-audio','group-support','missing-listening','stale-binding']) {
  const changed = structuredClone(inputs), id=changed.narration.segments[0].segmentId;
  if (change==='missing-original') delete changed.speechTiming.originalEvidence;
  if (change==='raw-word') changed.speechTiming.originalEvidence.segments[0].phrases[0].words[0].text='Other';
  if (change==='raw-time') changed.speechTiming.originalEvidence.segments[0].phrases[0].words[0].endSeconds-=.01;
  if (change==='original-audio') changed.speechTiming.originalEvidence.segments[0].inputAudioHash='sha256:changed';
  if (change==='group-support') {
   const unit=changed.speechTiming.effectiveCaptionSegments[0].units.at(-1);unit.sourceWordIds=['missing'];
   changed.speechTiming.reconciliation.effectiveSegments[0]=structuredClone(changed.speechTiming.effectiveCaptionSegments[0]);
  }
  if (change==='missing-listening') changed.numericSpeechAuthorities[id][0].listeningConfirmed=false;
  if (change==='stale-binding') changed.numericSpeechAuthorities[id][0].bindingHash='sha256:stale';
  assert.equal(resolveTimelineAcousticReferenceGroups(changed).status,'blocked',change);
  console.log('PASS input negative',change);
 }
 for (const change of ['audio-bytes','raw-measurements','script-approval']) {
  const path=change==='audio-bytes'?join(f.projectPath,f.raw.segments[0].audioArtifactRef):f.path(change==='raw-measurements'?'speech-alignment-raw.json':'active.json');
  const bytes=await readFile(path);
  try {
   if(change==='audio-bytes') {const next=Buffer.from(bytes);next[100]^=1;await writeFile(path,next);}
   else {const next=JSON.parse(bytes.toString());if(change==='raw-measurements')next.segments[0].phrases[0].words[0].endSeconds-=.01;else next.scriptApproval.approvalId='other-approval';await writeFile(path,JSON.stringify(next));}
   assert.equal((await f.reader.read(f.input)).status,'blocked',change);
   console.log('PASS real file negative',change);
  } finally {await writeFile(path,bytes);}
 }
 assert.deepEqual(await f.sourceBytes(),before);assert.deepEqual(f.calls(),calls);
 assert.equal((await f.reader.read(f.input)).status,'ready');
 console.log('PASS restored runtime and unchanged source/history/model calls');
} finally {await f.cleanup();}
const span=spanTimelineFixture(), original=prepareOriginalSpeechEvidence({projectId:span.raw.projectId,timing:span.resolved.timing,segments:span.inputs.narration.segments});
assert.equal(original.status,'ready');
const updated=structuredClone(span.inputs); updated.speechTiming.originalEvidence=original.evidence;
assert.deepEqual(resolveTimelineAcousticReferenceGroups(updated),resolveTimelineAcousticReferenceGroups(span.inputs));
const boundaries=matchSceneSpeechBoundaries(updated);assert.equal(boundaries.status,'matched');
assert.notEqual(hashNumericProductionAuthority(updated),hashNumericProductionAuthority(span.inputs));
assert.notEqual(sceneSpeechEdgeBindingHash(updated,boundaries.boundaries),sceneSpeechEdgeBindingHash(span.inputs,boundaries.boundaries));
assert.equal(hashNumericProductionAuthority(updated),hashNumericProductionAuthority(structuredClone(updated)));
console.log('PASS unchanged references but changed production/acoustic full-input identities; identical-input stability');
