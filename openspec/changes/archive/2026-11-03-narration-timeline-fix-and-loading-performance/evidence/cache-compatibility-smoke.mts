// Task 2.3 isolated verification; NODE_ENV=test prevents importing backend startup from listening.
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createPacingFixture } from '../../../../tests/29_add-natural-scene-pauses/fixtures/pacing-fixtures.ts';
import { createSceneSpeechEdgeProvider } from '../../../../src/timeline/scene-speech-edge-provider.ts';
import { createSpeechEdgeContexts } from '../../../../src/timeline/speech-edge-contexts.ts';
import { sceneSpeechEdgeModel, sceneSpeechEdgeRuntime, sceneSpeechEdgeBindingHash, hashSceneSpeechEdgeEvidence } from '../../../../src/timeline/scene-acoustic-boundaries.ts';
import { matchSceneSpeechBoundaries } from '../../../../src/timeline/scene-speech-boundaries.ts';
import { prepareOriginalSpeechEvidence } from '../../../../src/timeline/original-speech-evidence.ts';
const f=createPacingFixture(), inputs=structuredClone(f.inputs);
inputs.narration.segments[0].sampleRate=f.sampleRate;inputs.narration.segments[0].channels=f.channels;
inputs.speechTiming.segments[0].phrases=f.phrases;
const matched=matchSceneSpeechBoundaries(inputs);assert.equal(matched.status,'matched');
const boundaries=matched.boundaries;
function evidenceFor(inputs) {
 const contexts=createSpeechEdgeContexts(inputs,boundaries);
 const base={schemaVersion:2,algorithmVersion:3,referenceAuthority:contexts[0].referenceAuthority,
  bindingHash:sceneSpeechEdgeBindingHash(inputs,boundaries),model:sceneSpeechEdgeModel,runtime:sceneSpeechEdgeRuntime,
  boundaries:boundaries.map((b,i)=>({outgoingSceneId:b.outgoingSceneId,incomingSceneId:b.incomingSceneId,
   crops:[.1,.18].map((paddingSeconds,j)=>({paddingSeconds,contextHash:contexts[i].crops[j].contextHash,
    outgoing:{wordId:b.outgoingWordId,referenceText:'FRINGES',startSeconds:1.72,endSeconds:2.06,characterProbabilities:Array(7).fill(.99)},
    incoming:{wordId:b.incomingWordId,referenceText:'PARTICLES',startSeconds:2.54,endSeconds:3.1,characterProbabilities:Array(9).fill(.99)}}))}))};
 return {...base,evidenceHash:hashSceneSpeechEdgeEvidence(base)};
}
const root=await mkdtemp(join(tmpdir(),'original-evidence-cache-'));
try {
 const path=join(root,'evidence.json');let workers=0;
 await writeFile(path,JSON.stringify(evidenceFor(inputs)));const old=await readFile(path);
 const provider=()=>createSceneSpeechEdgeProvider({projectPath:root,modelDirectory:join(root,'missing-model'),
  readCachedEvidence:async()=>JSON.parse(await readFile(path,'utf8')),executor:{execute:async()=>{workers++;throw Error('No implicit worker');}}});
 const verify=inputs=>provider().verify({inputs,boundaries,bindingHash:sceneSpeechEdgeBindingHash(inputs,boundaries)});
 assert.equal((await verify(inputs)).status,'verified');
 const raw={schemaVersion:1,projectId:'cache',createdAt:'2026-11-02T00:00:00Z',updatedAt:'2026-11-02T00:00:00Z',
  provenance:{engine:'fixture',model:'none',modelRevision:'1',language:'en'},segments:inputs.speechTiming.segments.map(s=>({...s,audioArtifactRef:inputs.narration.segments[0].audioArtifactRef}))};
 const original=prepareOriginalSpeechEvidence({projectId:'cache',timing:raw,segments:inputs.narration.segments});assert.equal(original.status,'ready');
 const changed=structuredClone(inputs);changed.speechTiming.originalEvidence=original.evidence;
 const stale=await verify(changed);assert.equal(stale.status,'blocked');assert.equal(stale.issues[0].code,'pacing-tool-unavailable');
 assert.match(stale.issues[0].message,/setup_acoustic_alignment/);assert.deepEqual(await readFile(path),old);
 await writeFile(path,JSON.stringify(evidenceFor(changed)));
 assert.equal((await verify(changed)).status,'verified');assert.equal((await verify(structuredClone(changed))).status,'verified');
 assert.equal(workers,0);
 console.log('PASS compatible acoustic cache reuse, metadata-induced stale recovery with setup guidance, explicit replacement and restarted compatible reuse; zero workers');
} finally {await rm(root,{recursive:true,force:true});}
