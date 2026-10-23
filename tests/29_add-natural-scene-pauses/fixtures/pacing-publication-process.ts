import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { createPacingSuccessorPublication } from "../../../src/index.js";
import { createWorkspaceService } from "../../../src/workspace/workspace-service.js";
const payload = JSON.parse(await readFile(process.argv[2], "utf8"));
const now = () => "2026-10-22T19:00:00.000Z";
const workspace = createWorkspaceService({
  workspaceRoot: payload.workspaceRoot,
  now,
  idGenerator: randomUUID,
});
await createPacingSuccessorPublication({
  workspace,
  now,
  createId: randomUUID,
  fault: async (point) => {
    if (point === "after-registration") process.exit(86);
  },
}).publish({ ...payload, verifyCurrent: async () => true });
process.exit(1);
