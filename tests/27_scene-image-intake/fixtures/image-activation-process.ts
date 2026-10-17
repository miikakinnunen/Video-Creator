/** Disposable subprocess fixture: actual production reads/decoding/activation,
 * with supplied source evidence and an explicit process-exit fault point. */
import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { createWorkspaceService } from "../../../src/workspace/workspace-service.js";
import { createEditorialArtifactReader } from "../../../src/artifacts/research-script-storyboard-artifact-service.js";
import { createApprovalWorkflowReader } from "../../../src/approvals/approval-workflow-service.js";
import { createCoordinatedVisualIntakeActivation, createLocalSceneImageCandidateStore, createProductionVisualIntakeRepository, createProductionVisualRuntime, createVisualMaterializationCandidateIntakeService, type ResolveSceneImageCandidateInput } from "../../../src/index.js";
import { imageFixtureNow, imageFixturePath } from "./image-contract-fixtures.js";

const [projectPath, inputPath, fault, outputPath] = process.argv.slice(2);
const input = JSON.parse(await readFile(inputPath, "utf8")) as ResolveSceneImageCandidateInput;
const now = () => imageFixtureNow;
const workspace = createWorkspaceService({ workspaceRoot: dirname(projectPath), now });
const artifacts = createEditorialArtifactReader({ workspace, sourceCollectionReader: { async read() { return { status: "read", sourceIds: ["source-1", "source-2", "source-3"], sourceRecords: [], sourceCollectionHash: "sha256:source-collection", approvedSourceCollectionHash: "sha256:source-collection" }; } } });
const approvals = createApprovalWorkflowReader({ workspace, now, artifactMetadataReader: artifacts });
const projectLocator = { async resolve(value: { projectId: string }) { return value.projectId === input.projectId ? { status: "ready" as const, projectPath } : { status: "not-found" as const }; } };
const visual = createProductionVisualRuntime({ workspace, artifacts, approvals, projectLocator, now, createId: randomUUID });
const activation = createCoordinatedVisualIntakeActivation({ workspace, persistence: visual.persistence, now, createId: randomUUID, fault: async point => { if (point === fault) process.exit(86); } });
const repository = createProductionVisualIntakeRepository({ workspace, projectLocator, storyboard: visual.storyboard, assets: visual.assets, persistence: visual.persistence, activation });
const intake = createVisualMaterializationCandidateIntakeService({ now, createAssetId: randomUUID, repository, mediaStore: createLocalSceneImageCandidateStore({ allowedTemporaryRoots: [imageFixturePath(".")] }) });
await writeFile(outputPath, JSON.stringify(await intake.resolveImageCandidate(input)));
