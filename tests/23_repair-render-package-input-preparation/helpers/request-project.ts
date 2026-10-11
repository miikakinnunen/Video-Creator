import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { createHash } from "node:crypto";
import { createProductionPackagePreparationInspector, createProductionPackageRequestBuilder, type AssetFileReferenceChecker } from "../../../src/index.js";
import { materializationProject } from "./materialization-project.js";
import { currentTimeline } from "./current-timeline.js";

/** Real registration and preparation; upstream timing/editorial are supplied current boundaries. */
export async function requestProject() {
  const p = await materializationProject();
  const timeline = await currentTimeline(p);
  const registered = [
    ["research-script-storyboard-artifacts", "artifacts/research-script-storyboard/active.json", "research-script-storyboard-artifact-set"],
    ["narration-state", "artifacts/narration/active.json", "narration-state"],
    ["narration-speech-timing", "artifacts/narration/speech-timing.json", "speech-timing"],
    ["narration-subtitles-rich", "artifacts/narration/subtitles.rich.json", "subtitle-rich-json"],
    ["narration-subtitles-srt", "artifacts/narration/subtitles.srt", "subtitle-srt"],
    ["narration-subtitles-vtt", "artifacts/narration/subtitles.vtt", "subtitle-vtt"]
  ];
  const ready = await timeline.service.readiness({ projectId: p.projectId });
  if (ready.status !== "ready") throw new Error(JSON.stringify(ready));
  // Use canonical paths supplied by the current timeline boundary.
  registered[1][1] = ready.timeline.inputs.narration.artifactRef;
  registered[2][1] = ready.timeline.inputs.speechTiming.artifactRef;
  registered[3][1] = ready.timeline.inputs.captions.richJsonArtifactRef;
  registered[4][1] = ready.timeline.inputs.captions.srtArtifactRef;
  registered[5][1] = ready.timeline.inputs.captions.vttArtifactRef;
  for (const span of ready.timeline.spans) if (span.kind === "spoken" && !registered.some((entry) => entry[1] === span.audioArtifactRef)) {
    registered.push([`narration-audio-${span.segmentId}`, span.audioArtifactRef, "narration-audio"]);
  }
  for (const [artifactId, path, type] of registered) {
    await mkdir(dirname(join(p.projectPath, path)), { recursive: true });
    await writeFile(join(p.projectPath, path), `current ${artifactId}`);
    const result = await p.workspace.registerArtifact({ projectId: p.projectId, stageId: "narration_subtitles", artifactId, path, type });
    if (result.status !== "registered") throw new Error(JSON.stringify(result));
  }
  const fileReferences: AssetFileReferenceChecker = {
    exists: async () => true,
    async inspectIdentity(input) {
      try {
        const bytes = await readFile(join(input.projectPath, input.path));
        return { status: "verified", byteSize: bytes.length, contentHash: `sha256:${createHash("sha256").update(bytes).digest("hex")}` };
      } catch { return { status: "missing", message: "Restore the registered input file." }; }
    }
  };
  const inspector = createProductionPackagePreparationInspector({
    workspace: p.workspace, timeline: timeline.service, assets: p.assets, materialization: p.persistence, fileReferences,
    storyboard: { readCurrent: async () => ({ status: "current", value: p.storyboard() }) }
  });
  const builder = createProductionPackageRequestBuilder({ workspace: p.workspace, inspector, fileReferences } as Parameters<typeof createProductionPackageRequestBuilder>[0]);
  return { ...p, timeline, inspector, builder, fileReferences };
}
