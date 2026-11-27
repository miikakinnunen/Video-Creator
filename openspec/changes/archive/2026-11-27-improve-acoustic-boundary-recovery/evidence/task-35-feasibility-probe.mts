/** Disposable original-case measurement, never a cut authorizer or publisher. */
/** Provider-free read graph: same current-authority validators, no initialization. */
import { createHash, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { createWorkspaceService } from "../../../../src/workspace/workspace-service.js";
import { createEditorialArtifactReader } from "../../../../src/artifacts/research-script-storyboard-artifact-service.js";
import { createApprovalWorkflowReader } from "../../../../src/approvals/approval-workflow-service.js";
import { readProjectSourceCollection } from "../../../../src/sources/source-discovery-capture-service.js";
import { hashSourceCollectionContent } from "../../../../src/sources/source-collection.js";
import { createNumericSpeechRuntime } from "../../../../src/narration/numeric-speech-runtime.js";
import { createProductionSpeechTimingReader } from "../../../../src/narration/production-speech-timing-service.js";
import { readCommittedNarrationDocument } from "../../../../src/narration/narration-activation.js";
import { validateNarrationState } from "../../../../src/narration/narration-state.js";
import { narrationSpeechTimingPath } from "../../../../src/narration/narration-subtitle-service.js";
import type { SpeechTimingFile } from "../../../../src/narration/index.js";
import { createProductionTimelineRuntime } from "../../../../src/timeline/production-timeline-runtime.js";
import { defaultScenePacingPolicy } from "../../../../src/timeline/scene-pacing-policy.js";
import { createProductionVisualRuntime } from "../../../../src/visual-materialization/production-visual-runtime.js";
import { inspectRenderPackageReferences } from "../../../../src/render-package/production-reference-inspector.js";
import type { RenderPackageService } from "../../../../src/render-package/index.js";
import { createProductionRenderRuntime } from "./production-render-runtime.js";
import type { ProductionInspectionConfiguration } from "./production-inspection-executor.js";
import type { ProductionRenderToolAdapters } from "./production-render-tool-adapters.js";


import assert from "node:assert/strict";
import { mkdir, writeFile, readdir } from "node:fs/promises";
import { createProductionTimelineRuntimeInputReader } from "../../../../src/timeline/production-timeline-runtime.ts";
import { matchSceneSpeechBoundaries } from "../../../../src/timeline/scene-speech-boundaries.ts";
import { createSceneSpeechEdgeProvider } from "../../../../src/timeline/scene-speech-edge-provider.ts";
import { createNodeNarrationProcessExecutor } from "../../../../src/narration/narration-process.ts";
import { sceneSpeechEdgeBindingHash, resolveSceneAcousticBoundary } from "../../../../src/timeline/scene-acoustic-boundaries.ts";
import { createSpeechEdgeContexts } from "../../../../src/timeline/speech-edge-contexts.ts";
const root = resolve(process.argv[2]);
assert.equal(root, "/tmp/acoustic-task35-feasibility");
const workspaceRoot = join(root, "workspace");
const projectPath = join(workspaceRoot, "schr-dinger-s-cat-explained");
const projectId = "f93a2f73-d236-464e-ab56-6450b4687a11";
  const workspace = createWorkspaceService({ workspaceRoot: workspaceRoot });
  const now = () => new Date().toISOString();
  const artifacts = createEditorialArtifactReader({ workspace, sourceCollectionReader: { async read(input) {
    const result = await readProjectSourceCollection({ workspace }, input);
    if (result.status !== "ready") return { status: "invalid", issues: result.status === "invalid" ? result.issues : ["Restore the current source collection before readiness inspection."] };
    return { status: "read", sourceIds: Object.keys(result.collection.sources), sourceRecords: Object.values(result.collection.sources),
      sourceCollectionHash: hashSourceCollectionContent(result.collection),
      ...(result.collection.approval?.status === "approved" ? { approvedSourceCollectionHash: result.collection.approval.collectionHash } : {}) };
  } } });

  const approvals = createApprovalWorkflowReader({ workspace, now, artifactMetadataReader: artifacts,
  });
  const locate = async (projectId: string) => {
    const result = await workspace.loadProject({ projectId });
    return result.status === "loaded" ? result.snapshot.projectPath : undefined;
  };
  const readJson = async (projectId: string, path: string) => {
    const root = await locate(projectId);
    if (!root) return undefined;
    try { return JSON.parse(await readFile(join(root, path), "utf8")); }
    catch (error) { if (error instanceof Error && "code" in error && error.code === "ENOENT") return undefined; throw error; }
  };
  const numericSpeech = createNumericSpeechRuntime({ workspace, artifacts, approvals, now, createId: randomUUID });
  const productionTiming = createProductionSpeechTimingReader({ numericSpeechReader: numericSpeech,
    narrationReader: { async readCurrent(input) {
      const projectPath = await locate(input.projectId);
      if (!projectPath) return undefined;
      const bytes = await readCommittedNarrationDocument({ ...input, projectPath });
      const value = bytes && validateNarrationState(JSON.parse(bytes.toString("utf8")));
      return value?.valid ? value.state : undefined;
    } },
    audioHasher: { async hash(input) {
      const root = await locate(input.projectId);
      if (!root) throw new Error("Narration project was not found");
      return `sha256:${createHash("sha256").update(await readFile(resolve(root, input.audioArtifactRef))).digest("hex")}`;
    } },
    timingStore: { readCurrent: input => readJson(input.projectId, narrationSpeechTimingPath) as Promise<SpeechTimingFile | undefined> },
    rawStore: {
      readRaw: input => readJson(input.projectId, "artifacts/narration/speech-alignment-raw.json") as Promise<SpeechTimingFile | undefined>,
      readFailure: input => readJson(input.projectId, "artifacts/narration/speech-caption-failure.json")
    }
  });

const reader = createProductionTimelineRuntimeInputReader({ workspace, artifacts, approvals, productionTiming,
 numericSpeechReader: numericSpeech, now, createId: randomUUID, pacingPolicy: defaultScenePacingPolicy });
const approvalChecks = {artifacts:await artifacts.loadActiveArtifactSet({projectId}),
 script:await approvals.readApproval({projectId,stage:"script"}),storyboard:await approvals.readApproval({projectId,stage:"storyboard"})};
await writeFile(join(root,"approval-checks.json"),JSON.stringify(approvalChecks,null,2));
const current = await reader.read({projectId});
await writeFile(join(root,"input-read-result.json"),JSON.stringify(current,null,2));
assert.equal(current.status,"ready",JSON.stringify(current));
if(current.status!=="ready") throw new Error("Missing current inputs");
const inputs=current.value;
const matched=matchSceneSpeechBoundaries(inputs);
assert.equal(matched.status,"matched",JSON.stringify(matched));
if(matched.status!=="matched") throw new Error("Missing boundaries");
const boundary=matched.boundaries.find(b=>b.outgoingSceneId==="scene-1" && b.incomingSceneId==="scene-2");
assert.ok(boundary,"Original boundary must exist");
// Retain complete source/editorial/group identities, but request only the primary transition.
const boundaries=[boundary];
const contexts=createSpeechEdgeContexts(inputs,boundaries);
const temporaryRoot=join(root,"worker"); await mkdir(temporaryRoot,{recursive:true});
const real=createNodeNarrationProcessExecutor(); let workerCalls=0; let workerRequest:any;
const executor={async execute(request:any){workerCalls++; workerRequest=JSON.parse(request.stdin);return real.execute(request);}};
const observed=await createSceneSpeechEdgeProvider({projectPath,temporaryRoot,executor}).verify({inputs,boundaries,bindingHash:sceneSpeechEdgeBindingHash(inputs,boundaries)});
await writeFile(join(root,"observed.json"),JSON.stringify(observed,null,2));
assert.equal(observed.status,"verified",JSON.stringify(observed));
if(observed.status!=="verified") throw new Error("Worker did not measure primary case");
const rejected=resolveSceneAcousticBoundary({inputs,boundary,boundaries,evidence:observed.evidence,quietRuns:[]});
assert.equal(rejected.status,"blocked");
const report={projectId,boundary,contexts,workerCalls,workerRequest,observed,rejected,
 workerCleanup:await readdir(temporaryRoot),inputs};
await writeFile(join(root,"primary-report.json"),JSON.stringify(report,null,2));
console.log(JSON.stringify({inputStatus:current.status,boundary,workerCalls,rejected,workerCleanup:report.workerCleanup}));
