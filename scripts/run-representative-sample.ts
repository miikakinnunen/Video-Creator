#!/usr/bin/env node
/** Root CLI wrapper for the production-bound representative sample command. */
import { join } from "node:path";

import { createLocalShellServerDependencies } from "../src/backend/start.js";
import { runRepresentativeSampleCommand } from "../src/entrypoint/representative-sample-command.js";

const representativeSampleProjectId = "8e3a31e8-3a7d-4ffc-b736-84b1e51b2957";
const projectId = argumentValue("--project-id") ?? representativeSampleProjectId;
const maximumPolls = numberArgument("--maximum-polls") ?? 120;
const workspaceRoot = process.env.VIDEO_CREATOR_WORKSPACE_ROOT ?? join(process.cwd(), "Projects");
const dependencies = createLocalShellServerDependencies({ workspaceRoot });

if (dependencies.productionWorkflow === undefined) {
  process.stdout.write(`${JSON.stringify({
    ok: false,
    code: "representative-sample-runtime-unavailable",
    data: { stage: "startup", issues: [{ code: "production-workflow-unavailable", message: "Production workflow startup is not configured." }] }
  }, null, 2)}\n`);
  process.exitCode = 2;
} else {
  const result = await runRepresentativeSampleCommand({
    workflow: dependencies.productionWorkflow,
    projectId,
    maximumPolls
  });
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  if (!result.ok) process.exitCode = 2;
}

function argumentValue(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  const value = index < 0 ? undefined : process.argv[index + 1];
  return value === undefined || value.length === 0 ? undefined : value;
}

function numberArgument(name: string): number | undefined {
  const value = argumentValue(name);
  if (value === undefined) return undefined;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
}
