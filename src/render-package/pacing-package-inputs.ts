/** Loads the current production caption clock. Does not mutate or format source inputs. */
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { containedProjectFile } from "../filesystem/contained-project-files.js";
import { pacingCaptionIdentity } from "../timeline/pacing-successor-publication.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import type { ProductionTimelineFile } from "../timeline/index.js";
import type { RenderPackagePacingInputs } from "./index.js";

export async function readPacingPackageInputs(projectPath: string, timeline: ProductionTimelineFile): Promise<RenderPackagePacingInputs | undefined> {
  if (!timeline.pacing) return undefined;
  const refs = timeline.inputs.captions;
  const [richJson, srt, vtt] = await Promise.all([refs.richJsonArtifactRef, refs.srtArtifactRef, refs.vttArtifactRef].map(async path => readFile(await containedProjectFile(projectPath, path), "utf8")));
  if (canonicalIdentity(pacingCaptionIdentity({ richJson, srt, vtt })) !== canonicalIdentity(refs)) throw new Error("Restore current mapped caption bytes or regenerate the pacing timeline.");
  const hash = (value: string) => `sha256:${createHash("sha256").update(value).digest("hex")}`;
  return { plan: timeline.pacing, captions: JSON.parse(richJson).cues, subtitleHashes: { srt: hash(srt), vtt: hash(vtt) } };
}
