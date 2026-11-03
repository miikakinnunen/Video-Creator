// Diagnostic-only source/workspace copies. Injects a JSON observation, never changes production code, inputs or thresholds.
import {cp,mkdtemp,readFile,writeFile,symlink,rm,mkdir} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {spawn} from 'node:child_process';
const repo=process.cwd();
const output=resolve(process.argv[2] ?? '/tmp/scene5-investigation');
await mkdir(output,{recursive:true});
const root=await mkdtemp('/tmp/scene5-source-');
try {
 await cp(join(repo,'src'),join(root,'src'),{recursive:true});
 await cp(join(repo,'package.json'),join(root,'package.json'));
 await symlink(join(repo,'node_modules'),join(root,'node_modules'));
 await cp('/mnt/e/Video_Projects/story-of-jesus',join(root,'workspace/story-of-jesus'),{recursive:true});
 const path=join(root,'src/timeline/scene-acoustic-boundaries.ts');
 let code=await readFile(path,'utf8');
 const needle='const { inputs, boundary: b, evidence } = input;';
 if(!code.includes(needle))throw Error('Missing diagnostic injection location');
 code='import { writeFileSync as diagnosticWrite } from "node:fs";\n'+code.replace(needle,needle+'\n  if (b.outgoingSceneId === "scene-5") diagnosticWrite('+JSON.stringify(join(output,'resolver-input.json'))+', JSON.stringify(input));');
 await writeFile(path,code);
 await writeFile(join(root,'diagnose.mts'),`import {createLocalShellServerDependencies} from './src/backend/start.ts';
import {writeFile} from 'node:fs/promises';
const dependencies=createLocalShellServerDependencies({workspaceRoot:${JSON.stringify(join(root,'workspace'))},repositoryRoot:${JSON.stringify(repo)}});
console.log('Running unchanged timeline generation on disposable copy; capturing scene-5 resolver inputs.');
const result=await dependencies.timeline.generate({projectId:'5d7f64e1-bea1-4a01-8c25-4e99a5111e9a',nonSpeech:[]});
await writeFile(${JSON.stringify(join(output,'generation-result.json'))},JSON.stringify(result,null,2));
console.log(JSON.stringify({status:result.status,issues:result.issues}));`);
 const child=spawn(process.execPath,['--import','tsx',join(root,'diagnose.mts')],{cwd:repo,env:{...process.env,NODE_ENV:'test'},stdio:'inherit'});
 process.exitCode=await new Promise((resolve,reject)=>{child.on('error',reject);child.on('exit',code=>resolve(code??1));});
} finally {await rm(root,{recursive:true,force:true});}
