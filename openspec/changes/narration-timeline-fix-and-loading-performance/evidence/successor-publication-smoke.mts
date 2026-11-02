// Task 2.4: real default publication in a disposable project; no live data.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { evidenceRuntimeFixture } from '../../../../tests/33_narration-timeline-fix-and-loading-performance/evidence-runtime-fixture.ts';
import { writePacingBlocker } from '../../../../src/timeline/pacing-blockers.ts';
import { resolveScenePacingPolicy } from '../../../../src/timeline/scene-pacing-policy.ts';
import { createPacedTimelineGeneration } from '../../../../src/timeline/paced-timeline-generation.ts';
import { createPacingSuccessorPublication } from '../../../../src/timeline/pacing-successor-publication.ts';
import { resolveTimelineAcousticReferenceGroups } from '../../../../src/timeline/timeline-acoustic-reference-groups.ts';
import { hashNumericProductionAuthority } from '../../../../src/timeline/numeric-reference-authority.ts';
import { planScenePacing } from '../../../../src/timeline/scene-pacing-planner.ts';
const f=await evidenceRuntimeFixture();
try {
 const before=await f.sourceBytes(), calls=f.calls();
 const input=await f.reader.read(f.input);assert.equal(input.status,'ready');
 const policy=resolveScenePacingPolicy();assert.equal(policy.status,'resolved');
 const old=structuredClone(input.value);delete old.speechTiming.originalEvidence;
 const blocker=join(f.projectPath,'artifacts/production-timeline/pacing-blocker.json');
 // Model a formerly source-bound failure; only normal generation removes it.
 await writePacingBlocker(f.projectPath,old,policy.hash,[{code:'numeric-choice-stale',message:'Old pronunciation binding failure'}]);
 assert.ok(await stat(blocker));
 const generated=await f.client.generateProductionTimeline(f.projectId);assert.equal(generated.status,'succeeded');
 const ready=await f.dependencies.timeline.readiness(f.input);assert.equal(ready.status,'ready',JSON.stringify(ready));
 const timeline=ready.timeline, plan=timeline.pacing;
 assert.equal(plan.schemaVersion,3);assert.equal(plan.policy.algorithmVersion,3);
 assert.equal(plan.numericAuthorityHash,hashNumericProductionAuthority(input.value));
 assert.equal(timeline.coverage.narrationSegmentCount,6);assert.equal(timeline.coverage.sceneCount,12);
 assert.equal((await f.dependencies.timeline.validate(f.input)).valid,true);
 const rich=JSON.parse(await readFile(join(f.projectPath,plan.productionCaptions.richJsonArtifactRef),'utf8'));
 const text=rich.cues.map(c=>c.text).join(' ');assert.match(text,/Light creates the bright and dark fringes/);assert.match(text,/12/);assert.doesNotMatch(text,/creates a bright/);
 for(const source of input.value.narration.segments) {
  const ranges=plan.sourceRanges.filter(r=>r.segmentId===source.segmentId).sort((a,b)=>a.sourceStartFrame-b.sourceStartFrame);
  let cursor=0;
  for(const r of ranges) {assert.equal(r.sourceStartFrame,cursor);assert.ok(r.sourceEndFrame>cursor);cursor=r.sourceEndFrame;assert.ok(r.derivedMedia);await stat(join(f.projectPath,r.derivedMedia.artifactRef));}
  assert.equal(cursor,Math.round(source.durationSeconds*source.sampleRate));
 }
 await assert.rejects(readFile(blocker),{code:'ENOENT'});
 assert.deepEqual(await f.sourceBytes(),before);assert.deepEqual(f.calls(),calls);
 console.log('PASS default action publishes schema-3 coordinated successor: six sources, twelve scenes, corrected numeric captions, exact native source coverage, current identities and obsolete blocker removal');
 const members=['artifacts/production-timeline/active.json',plan.productionCaptions.richJsonArtifactRef,
  plan.productionCaptions.srtArtifactRef,plan.productionCaptions.vttArtifactRef,'project.json'];
 const published=await Promise.all(members.map(p=>readFile(join(f.projectPath,p))));
 let acousticChecks=0;
 const uncertain=await planScenePacing({inputs:input.value,
  pcmReader:{readFrames:async r=>({status:'read',samples:new Float32Array((r.endFrame-r.startFrame)*r.channels).fill(.2)})},
  speechEdgeProvider:{verify:async()=>{acousticChecks++;return {status:'blocked',issues:[{code:'unsafe-scene-boundary',message:'Independent acoustic confidence is insufficient.'}]};}}});
 assert.equal(uncertain.status,'blocked');assert.ok(uncertain.issues.some(i=>i.code==='unsafe-scene-boundary'));assert.equal(acousticChecks,1);
 assert.deepEqual(await Promise.all(members.map(p=>readFile(join(f.projectPath,p)))),published);
 console.log('PASS resolved pronunciation cannot bypass independent acoustic failure (controlled PCM/provider boundary); published successor untouched');
 const bad=structuredClone(input.value);bad.editorial.storyboardScenes[0].scriptSectionIds=[];
 assert.equal(resolveTimelineAcousticReferenceGroups(bad).status,'resolved');
 const generation=createPacedTimelineGeneration({inputReader:{read:async()=>({status:'ready',value:bad})},
  locateProject:async()=>f.projectPath,now:f.dependencies.now,policy:policy.policy,
  publication:createPacingSuccessorPublication({workspace:f.dependencies.workspace,now:f.dependencies.now,createId:randomUUID})});
 const unsafe=await generation.generate({...f.input,nonSpeech:[]});
 assert.equal(unsafe.status,'blocked');assert.ok(unsafe.issues.some(i=>i.code==='unsafe-scene-boundary'),JSON.stringify(unsafe));
 assert.deepEqual(await Promise.all(members.map(p=>readFile(join(f.projectPath,p)))),published);
 assert.deepEqual(await f.sourceBytes(),before);assert.deepEqual(f.calls(),calls);
 assert.equal((await f.dependencies.timeline.readiness(f.input)).status,'ready');
 await f.restart();assert.equal((await f.dependencies.timeline.readiness(f.input)).status,'ready');
 console.log('PASS independent unsafe scene-link cut rejected despite resolved pronunciation; prior timeline/captions/manifest/source bytes preserved and ready across restart');
 console.log(JSON.stringify({coverage:timeline.coverage,sourceRanges:plan.sourceRanges.length,insertedSilences:plan.insertedSilences.length,numericAuthorityHash:plan.numericAuthorityHash}));
} finally {await f.cleanup();}
