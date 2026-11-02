/** Verify the user-requested 500ms limit through default production services.
 * All mutations target a disposable project copy; live files are hash-compared. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {cp,mkdir,mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {createLocalShellServerDependencies} from '../../../../../src/backend/start.ts';
import {sceneAcousticLimits} from '../../../../../src/timeline/scene-acoustic-boundaries.ts';
import {defaultScenePacingPolicy} from '../../../../../src/timeline/scene-pacing-policy.ts';
const live='/mnt/e/Video_Projects/story-of-jesus';
const output=resolve(process.argv[2]??'/tmp/scene5-500ms-result.json');
async function hashes(root:string) {
 const result:Record<string,string>={};
 async function walk(path:string) {
  for(const entry of await readdir(join(root,path),{withFileTypes:true})) {
   const child=join(path,entry.name);
   if(entry.isDirectory())await walk(child);
   else if(entry.isFile())result[child]=createHash('sha256').update(await readFile(join(root,child))).digest('hex');
   else throw new Error(`Unsupported source entry: ${child}`);
  }
 }
 await walk('');return result;
}
assert.equal(sceneAcousticLimits.maximumOutgoingTailSeconds,.5);
assert.equal(defaultScenePacingPolicy.scenePauseSeconds,1);
const beforeLive=await hashes(live);
const root=await mkdtemp('/tmp/scene5-500ms-');
try {
 const projectPath=join(root,'story-of-jesus');await cp(live,projectPath,{recursive:true});
 const beforeCopy=await hashes(projectPath);
 const manifest=JSON.parse(await readFile(join(projectPath,'project.json'),'utf8'));
 const dependencies=createLocalShellServerDependencies({workspaceRoot:root});
 const input={projectId:manifest.projectId};
 console.log('Generating timeline on disposable real-project copy with 500ms outgoing-tail limit and 1s pause target.');
 const result=await dependencies.timeline.generate({...input,nonSpeech:[]});
 let readiness,validation,scene5;
 if(result.status==='generated') {
  readiness=await dependencies.timeline.readiness(input);
  validation=await dependencies.timeline.validate(input);
  assert.equal(readiness.status,'ready',JSON.stringify(readiness));
  assert.equal(validation.valid,true,JSON.stringify(validation));
  scene5=readiness.timeline.pacing?.boundaries.find(b=>b.outgoingSceneId==='scene-5');
  assert.ok(scene5,'Successful production timeline must include scene 5 boundary');
  assert.ok(Math.abs(scene5.productionNextSpeechSeconds-scene5.productionSpeechEndSeconds-1)<1/24000+1e-7);
 }
 const afterCopy=await hashes(projectPath);
 const preserved=Object.keys(beforeCopy).filter(path=>/^(sources\/|artifacts\/research-script-storyboard\/|artifacts\/narration\/(audio\/|numeric-speech\.json|speech-alignment-raw\.json|speech-timing\.json|subtitles\.(json|srt|vtt)))/.test(path));
 for(const path of preserved)assert.equal(afterCopy[path],beforeCopy[path],path);
 assert.deepEqual(await hashes(live),beforeLive,'Live project must remain byte-identical');
 const summary={outgoingTailLimitSeconds:sceneAcousticLimits.maximumOutgoingTailSeconds,pauseTargetSeconds:1,
  generationStatus:result.status,issues:result.status==='blocked'?result.issues:[],
  scene5BlockerResolved:result.status==='generated'||!result.issues.some(i=>i.sceneId==='scene-5'),
  readinessStatus:readiness?.status,validationValid:validation?.valid,
  coverage:readiness?.status==='ready'?readiness.timeline.coverage:undefined,scene5,
  preservedCopyFiles:preserved.length,preservedLiveFiles:Object.keys(beforeLive).length,
  limitations:'No human listening acceptance; no rendering/package generation. Original audio/raw choices preserved. Timeline action invokes independent acoustic verification as needed; no TTS/Whisper requested.'};
 await mkdir(resolve(output,'..'),{recursive:true});await writeFile(output,JSON.stringify(summary,null,2)+'\n');
 console.log(JSON.stringify(summary,null,2));
} finally {await rm(root,{recursive:true,force:true});}
