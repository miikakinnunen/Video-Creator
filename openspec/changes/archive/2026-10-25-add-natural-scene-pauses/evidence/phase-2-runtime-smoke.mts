// Disposable production operation proof; run with NODE_ENV=test to suppress automatic application startup.
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { runTimelineCommand, createProductionSpeechTimingService } from '../../../../src/index.ts';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { defaultProject } from '../../../../tests/23_repair-render-package-input-preparation/helpers/default-project.ts';
import { prepareRequest, recordAllGraphics, structuralPackage, seal } from '../../../../tests/23_repair-render-package-input-preparation/helpers/persisted-package.ts';
import { defaultScenePacingPolicy } from '../../../../src/timeline/scene-pacing-policy.ts';
const p = await defaultProject();
const project = {projectId:p.projectId};
try {
  const task = await prepareRequest(p);
  const {current} = await recordAllGraphics(p.projectPath, task.requestPath);
  await structuralPackage(p,current);
  const sealed = await seal(p.projectPath);
  assert.equal((await p.client.importProductionPackage(p.projectId,{taskId:task.request.taskId,outputRefs:['render-package/manifest.json','render-package/report.md']})).status,'imported');
  assert.equal((await p.client.approveStage(p.projectId,{stage:'render_package',artifactVersion:sealed.packageVersion,artifactHash:sealed.packageHash,approver:'smoke-operator'})).status,'approved');
  const active = await p.runtime().renderPackages!.readState(project);
  assert.equal(active.status,'active');
  if(active.status!=='active')throw new Error('Missing approved package');
  assert.equal((await p.runtime().renderPackages!.resolveExecutionInput(project)).status,'ready');
  const refs = ['approvals/approval-workflow/state.json','artifacts/narration/active.json','artifacts/narration/speech-timing.json','artifacts/narration/subtitles.json','artifacts/narration/subtitles.srt','artifacts/narration/subtitles.vtt','render-package/manifest.json',...active.manifest.members.map(m=>m.path)];
  const before = await Promise.all(refs.map(async path=>[path,await readFile(join(p.projectPath,path))] as const));
  Object.assign(p.options,{pacingPolicy:{...defaultScenePacingPolicy,scenePauseSeconds:1.2}});
  await p.restart();
  const stale = await p.client.readNarrationPreview(p.projectId);
  assert.equal(stale.stage!.pacing!.status,'stale');
  assert.equal(stale.stage!.recommendedNextAction,'generate-timeline');
  assert.equal((await p.client.generateProductionTimeline(p.projectId)).status,'succeeded');
  for(const [path,bytes] of before)assert.deepEqual(await readFile(join(p.projectPath,path)),bytes,`Pause retune changed ${path}`);
  assert.equal((await p.runtime().timeline!.readiness(project)).status,'ready');
  assert.notEqual((await p.runtime().renderPackages!.resolveExecutionInput(project)).status,'ready');
  assert.deepEqual(await p.runtime().renderPackages!.readState(project),active);
  console.log('PASS restart/policy edit -> stale -> HTTP regenerate; original narration/alignment/exports/approval/approved-package members unchanged; prior package is stale for new production');
  Object.assign(p.options,{pacingPolicy:{...defaultScenePacingPolicy,scenePauseSeconds:1.3}});
  await p.restart();
  const beforeRollback = await readFile(join(p.projectPath,'artifacts/production-timeline/active.json'));
  const workspace = p.runtime().workspace;
  const register = workspace.registerArtifact.bind(workspace);
  let fail = true;
  workspace.registerArtifact = async input => {
    if (fail && input.artifactId === 'production-timeline') { fail = false; return {status:'failed',operation:'registerArtifact',message:'Injected storage failure'} as any; }
    return register(input);
  };
  try { await p.client.generateProductionTimeline(p.projectId); assert.fail('Expected publication failure'); }
  catch(error) { assert.equal((error as any).statusCode,409); assert.ok((error as any).payload.issues.some((i:any)=>i.code==='pacing-publication-failed')); }
  assert.deepEqual(await readFile(join(p.projectPath,'artifacts/production-timeline/active.json')),beforeRollback);
  workspace.registerArtifact = register;
  assert.equal((await p.client.generateProductionTimeline(p.projectId)).status,'succeeded');
  console.log('PASS real workspace registration failure -> HTTP 409, previous active bytes restored; explicit retry publishes complete successor');
  await p.client.exportSubtitles(p.projectId);
  assert.notEqual((await p.runtime().timeline!.readiness(project)).status,'ready');
  assert.equal((await p.client.generateProductionTimeline(p.projectId)).status,'succeeded');
  console.log('PASS explicit source export -> paced stale -> HTTP regeneration');
  const previousTimeline = await readFile(join(p.projectPath,'artifacts/production-timeline/active.json'));
  const regeneration = await p.client.regenerateNarrationSegment(p.projectId,'script-hook');
  assert.equal(regeneration.status,'succeeded');
  assert.notEqual((await p.runtime().timeline!.readiness(project)).status,'ready');
  let rejected = false;
  try {await p.client.generateProductionTimeline(p.projectId);}catch(error){rejected=true;assert.equal((error as any).statusCode,409);}
  assert.equal(rejected,true);
  assert.deepEqual(await readFile(join(p.projectPath,'artifacts/production-timeline/active.json')),previousTimeline);
  await p.client.generateSubtitleTiming(p.projectId); await p.client.exportSubtitles(p.projectId);
  assert.equal((await p.client.generateProductionTimeline(p.projectId)).status,'succeeded');
  for(const [path,bytes] of before.filter(([path])=>path.startsWith('render-package/')||path.startsWith('approvals/')))assert.deepEqual(await readFile(join(p.projectPath,path)),bytes,`Source regeneration changed ${path}`);
  let modelCalls = 0;
  const productionTiming = createProductionSpeechTimingService({
    now: p.runtime().now!,
    narrationReader: {readCurrent: async()=>JSON.parse(await readFile(join(p.projectPath,'artifacts/narration/active.json'),'utf8'))},
    audioHasher: {hash: async input=>'sha256:'+createHash('sha256').update(await readFile(join(p.projectPath,input.audioArtifactRef))).digest('hex')},
    alignment: {align:async()=>{modelCalls++;throw new Error('No model call allowed');}},
    timingStore: {readCurrent:async()=>JSON.parse(await readFile(join(p.projectPath,'artifacts/narration/speech-timing.json'),'utf8')),writeCurrent:async()=>{throw new Error('No timing rewrite allowed');}},
    provenance: {engine:'cached-smoke',model:'not-loaded',modelRevision:'1',language:'en'}
  });
  const command = await runTimelineCommand({command:'generate',projectId:p.projectId,nonSpeech:[],pacingPolicyOverride:{scenePauseSeconds:1.4},runtimeDependencies:{workspace:p.runtime().workspace,artifacts:p.runtime().artifacts!,approvals:p.runtime().approvals!,productionTiming,now:p.runtime().now!,createId:randomUUID,pacingPolicy:{...defaultScenePacingPolicy,scenePauseSeconds:1.3}}});
  assert.equal(command.ok,true);
  assert.equal((command as any).data.status,'generated');
  assert.equal(modelCalls,0);
  assert.equal((await p.runtime().timeline!.readiness(project)).status,'stale');
  console.log('PASS typed runtime command on actually approved project publishes 1.4 override without alignment, while selected 1.3 readiness is stale');
  console.log('PASS normal source regeneration blocks timeline until current timing/export; previous successor, approvals and approved package bytes preserved');
}finally{await p.cleanup();}
