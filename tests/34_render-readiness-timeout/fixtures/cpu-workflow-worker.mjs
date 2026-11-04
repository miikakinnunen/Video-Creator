import { writeFileSync } from "node:fs";
import { join } from "node:path";
export async function runWorkflowRead(_input, configuration) {
  writeFileSync(join(configuration.workspaceRoot, "entered"), "entered");
  for (;;) JSON.stringify(Array(100).fill("workflow-inspection"));
}
