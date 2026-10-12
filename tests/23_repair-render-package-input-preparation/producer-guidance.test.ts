import { afterEach, expect, it } from "vitest";
import { defaultProject } from "./helpers/default-project.js";

const cleanups: (() => Promise<void>)[] = [];
afterEach(async () => { await Promise.all(cleanups.splice(0).map((cleanup) => cleanup())); });

it("provides a runnable inspection command and refresh rules for a prepared graphics task", async () => {
  const p = await defaultProject(); cleanups.push(p.cleanup);
  const initial = await p.client.readProductionWorkflow(p.projectId);
  if (initial.packageRequest.state !== "available") throw new Error(JSON.stringify(initial));
  const created = await p.client.createProductionPackageRequest(p.projectId, { request: initial.packageRequest.value });
  if (created.status !== "created") throw new Error(JSON.stringify(created));
  expect(created.request.instructions).toContain("npm run render-package:visuals");
  const guide = await p.runtime().handoffs!.generateRerunInstruction({ projectId: p.projectId, taskId: created.request.taskId });
  if (guide.status !== "generated") throw new Error(JSON.stringify(guide));
  expect(guide.instruction.instructionText).toContain("npm run render-package:visuals");
  expect(guide.instruction.instructionText).toContain(p.projectPath);
  expect(guide.instruction.instructionText).toContain(guide.instruction.requestRef);
  expect(guide.instruction.instructionText).toContain("reread all six current identities");
});

it("directs legacy tasks to explicit preparation and a new request while leaving their history unchanged", async () => {
  const p = await defaultProject(); cleanups.push(p.cleanup);
  const initial = await p.client.readProductionWorkflow(p.projectId);
  if (initial.packageRequest.state !== "available") throw new Error(JSON.stringify(initial));
  const legacy = await p.runtime().handoffs!.createTaskRequest({ projectId: p.projectId, request: { ...initial.packageRequest.value,
    instructions: "Legacy timeline-only task", expectedInputs: initial.packageRequest.value.expectedInputs.filter((entry) => entry.artifactId === "production-timeline"), projectArtifacts: ["production-timeline"]
  } });
  if (legacy.status !== "created") throw new Error(JSON.stringify(legacy));
  const before = await p.runtime().handoffs!.readTaskStatus({ projectId: p.projectId, taskId: legacy.request.taskId });
  const guide = await p.runtime().handoffs!.generateRerunInstruction({ projectId: p.projectId, taskId: legacy.request.taskId });
  if (guide.status !== "generated") throw new Error(JSON.stringify(guide));
  expect(guide.instruction.instructionText).toContain("explicitly prepare inputs");
  expect(guide.instruction.instructionText).toContain("create a new render-package request");
  expect(guide.instruction.instructionText).toContain("existing task history remains unchanged");
  expect(await p.runtime().handoffs!.readTaskStatus({ projectId: p.projectId, taskId: legacy.request.taskId })).toEqual(before);
});
