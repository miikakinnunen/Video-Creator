import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it, onTestFinished } from "vitest";

import { createLocalShellServerDependencies as createDependencies } from "../../src/backend/start.js";

describe("local render runtime startup", () => {
  it("constructs the production renderer by default and preserves explicit renderer absence", async () => {
    const workspaceRoot = await mkdtemp(join(tmpdir(), "video-creator-render-startup-"));
    onTestFinished(() => rm(workspaceRoot, { recursive: true, force: true }));
    const createLocalShellServerDependencies = createDependencies as unknown as (input: {
      workspaceRoot: string;
      environment: Record<string, string | undefined>;
      renderer?: null;
    }) => ReturnType<typeof createDependencies>;

    const defaults = createLocalShellServerDependencies({ workspaceRoot, environment: {} });
    expect(defaults.renderer).toMatchObject({ capability: "storyboard-renderer-output" });

    const explicitAbsence = createLocalShellServerDependencies({ workspaceRoot, environment: {}, renderer: null });
    expect(explicitAbsence.renderer).toBeUndefined();
  });
});
