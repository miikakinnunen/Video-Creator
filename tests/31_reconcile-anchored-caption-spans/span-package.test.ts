import { expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { spanPackageFixture } from "./span-package-fixture.js";

it.each([false, true])("freezes the corrected paced successor and preserves history across restart; article=%s", async missingArticle => {
  const { p, task, built, corrected, approvedBytes, priorTask, priorRequestBytes } = await spanPackageFixture({ missingArticle });
  try {
    expect(task.request.expectedInputs).toContainEqual(expect.objectContaining({ path: built.timeline.inputs.captions.richJsonArtifactRef }));
    const execution = await p.runtime().renderPackages!.resolveExecutionInput({ projectId: p.projectId });
    expect(execution.status, JSON.stringify(execution)).toBe("ready");
    await p.restart();
    expect((await p.runtime().renderPackages!.resolveExecutionInput({ projectId: p.projectId })).status).toBe("ready");
    expect(await readFile(join(p.projectPath, priorTask.requestPath))).toEqual(priorRequestBytes);
    expect((await p.client.readProductionWorkflow(p.projectId, task.request.taskId)).packageReadiness.state).toBe("available");
    expect(await readFile(join(p.projectPath, built.draft.renderSettings.entrypoint), "utf8")).toContain(corrected.text);
    for (const [path, bytes] of approvedBytes) expect(await readFile(join(p.projectPath, path))).toEqual(bytes);
  } finally { await p.cleanup(); }
}, 120_000);
