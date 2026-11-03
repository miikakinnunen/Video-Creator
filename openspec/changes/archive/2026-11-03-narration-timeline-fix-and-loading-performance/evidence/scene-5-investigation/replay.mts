/** Pure replay over real captured inputs; no media/model/publication or policy mutation. */
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {resolveSceneAcousticBoundary,validateSceneSpeechEdgeEvidence,sceneAcousticLimits} from '../../../../../src/timeline/scene-acoustic-boundaries.ts';
const input=JSON.parse(await readFile(new URL('./resolver-input.json',import.meta.url),'utf8'));
assert.equal(validateSceneSpeechEdgeEvidence(input.evidence,input.inputs,input.boundaries),true);
const row=input.evidence.boundaries.find(b=>b.outgoingSceneId==='scene-5');
const words=row.crops.flatMap(c=>[c.outgoing,c.incoming]);
const minCharacter=Math.min(...words.flatMap(w=>w.characterProbabilities));
const minMean=Math.min(...words.map(w=>w.characterProbabilities.reduce((a,b)=>a+b,0)/w.characterProbabilities.length));
assert.ok(minCharacter>=sceneAcousticLimits.minimumCharacterProbability);
assert.ok(minMean>=sceneAcousticLimits.minimumWordMeanProbability);
const result=resolveSceneAcousticBoundary(input);
assert.equal(result.status,'blocked');
assert.match(result.issues[0].message,/No complete native quiet interval/);
await writeFile(new URL('./replay-result.json',import.meta.url),JSON.stringify({evidenceValid:true,minCharacterProbability:minCharacter,minWordMeanProbability:minMean,result},null,2));
console.log('PASS current unmodified public resolver reproduces exact rejection; source-bound evidence and confidence valid; no policy mutation');
