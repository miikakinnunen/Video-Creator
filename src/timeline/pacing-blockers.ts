/** Durable scene failures bind current source evidence and policy. Never owns
 * active successor publication or source narration; obsolete failures are ignored. */
import { randomUUID } from "node:crypto";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { containedProjectFile } from "../filesystem/contained-project-files.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import type { ProductionTimelineIssue } from "./index.js";
import type { ProductionTimelineCurrentInputs } from "./timeline-input-reader.js";

const path = "artifacts/production-timeline/pacing-blocker.json";
interface Blocker {
  readonly schemaVersion: 1;
  readonly sourceIdentity: string;
  readonly policyHash: string;
  readonly issues: readonly ProductionTimelineIssue[];
}
export async function readPacingBlocker(
  projectPath: string,
  source: ProductionTimelineCurrentInputs,
  policyHash: string,
): Promise<readonly ProductionTimelineIssue[]> {
  let raw: string;
  try {
    raw = await readFile(await containedProjectFile(projectPath, path), "utf8");
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT")
      return [];
    throw error;
  }
  const value = JSON.parse(raw) as Blocker;
  if (
    value.schemaVersion !== 1 ||
    typeof value.sourceIdentity !== "string" ||
    typeof value.policyHash !== "string" ||
    !Array.isArray(value.issues) ||
    !value.issues.every(
      (issue) =>
        issue &&
        typeof issue.code === "string" &&
        typeof issue.message === "string",
    )
  )
    throw new Error("Invalid pacing blocker record");
  return value.sourceIdentity === canonicalIdentity(source) &&
    value.policyHash === policyHash
    ? value.issues
    : [];
}
export async function writePacingBlocker(
  projectPath: string,
  source: ProductionTimelineCurrentInputs,
  policyHash: string,
  issues: readonly ProductionTimelineIssue[],
): Promise<void> {
  const destination = await containedProjectFile(projectPath, path, true);
  const partial = await containedProjectFile(
    projectPath,
    `${path}.${randomUUID()}.partial`,
  );
  try {
    const value: Blocker = {
      schemaVersion: 1,
      sourceIdentity: canonicalIdentity(source),
      policyHash,
      issues,
    };
    await writeFile(partial, JSON.stringify(value), { flag: "wx" });
    await rename(partial, destination);
  } finally {
    await rm(partial, { force: true });
  }
}
export async function clearPacingBlocker(projectPath: string): Promise<void> {
  await rm(await containedProjectFile(projectPath, path), { force: true });
}
