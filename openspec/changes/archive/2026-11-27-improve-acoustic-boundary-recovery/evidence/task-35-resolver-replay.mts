/** Replays measured native quiet runs through public checks without inference or score edits. */
import assert from "node:assert/strict";
import {readFile,writeFile} from "node:fs/promises";
import {resolveSceneAcousticBoundary,validateDerivedSpeechOrder} from "../../../../src/timeline/scene-acoustic-boundaries.ts";
const root="/tmp/acoustic-task35-feasibility";
const r=JSON.parse(await readFile(`${root}/primary-report.json`,"utf8"));
const m=JSON.parse(await readFile(new URL("task-35-primary-measurements.json",import.meta.url),"utf8"));
const quietRuns=m.conditionalQuietRuns.map((q:any)=>({
 start:{segmentId:r.boundary.outgoingSegmentId,frame:q.startFrame},
 end:{segmentId:r.boundary.incomingSegmentId,frame:q.endFrame},incomplete:q.incomplete}));
const result=resolveSceneAcousticBoundary({inputs:r.inputs,boundary:r.boundary,boundaries:[r.boundary],
 evidence:r.observed.evidence,quietRuns});
assert.equal(result.status,"blocked");
if(result.status!=="blocked") throw new Error("Unexpected recovery");
assert.deepEqual(result.issues.map(i=>i.boundaryDiagnostic?.code),["lexical-uncertainty","weak-endpoint-support"]);
const q=m.conditionalQuietRuns.find((q:any)=>q.allNumericModelGuardsPass);
const conditionalDerivedOrder=validateDerivedSpeechOrder(r.inputs,[{...r.boundary,
 derivedSourceSpeechEndSeconds:q.startSeconds,derivedSourceNextSpeechSeconds:q.endSeconds,
 quietEvidence:{segmentId:r.boundary.outgoingSegmentId,insertionFrame:q.diagnosticOnlyInsertionFrame,maximumAbsoluteAmplitude:.001,minimumQuietFrames:480,wordGuardFrames:240}}]);
assert.equal(conditionalDerivedOrder,true);
const report={result,conditionalDerivedOrder,quietRuns,scoreEdits:false,workerCalls:0,
 limitation:"Order and native numeric checks are conditional diagnostics, not eligible review or cut authority."};
await writeFile(new URL("task-35-resolver-replay.json",import.meta.url),JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify({status:result.status,diagnostics:result.issues.map(i=>i.boundaryDiagnostic?.code),conditionalDerivedOrder}));
