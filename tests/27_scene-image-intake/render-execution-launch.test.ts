import { expect, it } from "vitest";
import { createStoryboardRendererService } from "../../src/index.js";
import { createStoryboardRendererDependenciesFixture, drainRenderer, renderFixtureProjectId } from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";

it.each(["success", "command-failure", "stale-authority", "changed-identity"] as const)("cleans the execution view and preserves source authority on %s", async scenario => {
  const base = createStoryboardRendererDependenciesFixture();
  const ready = await base.executionInputReader!.resolveExecutionInput({ projectId: renderFixtureProjectId });
  if (ready.status !== "ready") throw new Error("Expected current package fixture");
  let prepared = false, cleaned = false;
  const commands: { cwd: string; args: readonly string[] }[] = [];
  const service = createStoryboardRendererService({ ...base,
    executionInputReader: { async resolveExecutionInput() {
      if (prepared && scenario === "stale-authority") return { status: "blocked", issues: [{ code: "stale-upstream-input", message: "Authority changed during copy", recovery: "regenerate-render-package" }] };
      if (prepared && scenario === "changed-identity") return { status: "ready", input: { ...ready.input, approvalId: "new-approval" } };
      return ready;
    } },
    packageExecution: { async prepare(input) {
      expect(input.package.packageHash).toBe(ready.input.packageHash);
      prepared = true;
      return { cwd: "/attempt/execution", entrypoint: "entry.html", diagnosticsPath: "/attempt/source-evidence.json", async cleanup() { cleaned = true; } };
    } },
    commandExecutor: { async run(command) { commands.push(command); return { exitCode: scenario === "command-failure" ? 1 : 0, stdout: "", stderr: scenario === "command-failure" ? "fixture failure" : "" }; } }
  });
  expect(await service.startRender({ projectId: renderFixtureProjectId })).toMatchObject({ status: "started" });
  await drainRenderer(service.dependencies);
  expect(cleaned).toBe(true);
  const status = await service.readStatus({ projectId: renderFixtureProjectId });
  expect(status.status).toBe(scenario === "success" ? "succeeded" : "failed");
  if (scenario === "stale-authority" || scenario === "changed-identity") expect(commands).toEqual([]);
  else expect(commands).toEqual([expect.objectContaining({ cwd: "/attempt/execution", args: expect.arrayContaining(["entry.html"]) })]);
  expect(status.attempt?.renderPackage?.packageHash).toBe(ready.input.packageHash);
});
