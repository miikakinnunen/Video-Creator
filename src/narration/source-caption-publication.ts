/** Durable readiness barrier for source-caption publication. A failed or
 * interrupted write cannot expose prior state plus a new rich file as ready.
 * History and source-timing authority remain with the existing services.
 */
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { hashText } from "../schemas/manifest-serialization.js";
import type { NarrationStateFile, NarrationValidationIssue } from "./index.js";

export const sourceCaptionPublicationPath = "artifacts/narration/caption-publication.json";
interface SourceCaptionPublication {
  readonly schemaVersion: 1;
  readonly sourceBinding: string;
  readonly sourceTimingHash: string;
  readonly status: "pending" | "failed" | "complete";
  readonly issues: readonly NarrationValidationIssue[];
}
const binding = (state: NarrationStateFile) => hashText(JSON.stringify({ projectId: state.projectId, scriptApproval: state.scriptApproval,
  segments: state.segments.map(s => ({ segmentId: s.segmentId, text: s.text, generatedAt: s.generatedAt, media: s.media, audioArtifactRef: s.audioArtifactRef, durationSeconds: s.durationSeconds })) }));

/** Replace one publication member atomically; failed partials never replace the destination. */
export async function writeSourceCaptionMember(path: string, bytes: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(`${path}.partial`, bytes, "utf8");
  await rename(`${path}.partial`, path);
}
export async function markSourceCaptionPublication(projectPath: string, state: NarrationStateFile, status: SourceCaptionPublication["status"], sourceTimingHash: string,
  issues: readonly NarrationValidationIssue[] = []): Promise<void> {
  const value: SourceCaptionPublication = { schemaVersion: 1, sourceBinding: binding(state), sourceTimingHash, status, issues };
  await writeSourceCaptionMember(join(projectPath, sourceCaptionPublicationPath), `${JSON.stringify(value, null, 2)}\n`);
}
export async function readSourceCaptionPublicationIssues(projectPath: string, state: NarrationStateFile): Promise<readonly NarrationValidationIssue[]> {
  try {
    const value = JSON.parse(await readFile(join(projectPath, sourceCaptionPublicationPath), "utf8")) as SourceCaptionPublication;
    if (value?.schemaVersion !== 1 || !["pending", "failed", "complete"].includes(value.status) || typeof value.sourceBinding !== "string" || !Array.isArray(value.issues))
      return [publicationIssue(state)];
    if (value.sourceBinding !== binding(state) || value.status === "complete") return [];
    return value.status === "failed" && value.issues.length ? value.issues : [publicationIssue(state)];
  } catch (error) {
    return error instanceof Error && "code" in error && error.code === "ENOENT" ? [] : [publicationIssue(state)];
  }
}
export function publicationIssue(state: NarrationStateFile): NarrationValidationIssue {
  return { code: "caption-storage-failed", segmentId: state.segments[0]?.segmentId,
    message: "Source caption publication is incomplete. Restore read/write access to artifacts/narration and refresh captions from existing alignment.",
    remediation: "Restore writable narration storage, then use cached refresh. Prior successful exports remain historical until publication succeeds." };
}
