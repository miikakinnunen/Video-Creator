/** Content-addressed workspace registrations for immutable pacing chunks.
 * The registration hash uses workspace text hashing; derivedMedia.hash remains
 * the independent raw-byte media identity.
 */
import type { ScenePacingPlan } from "./scene-pacing-plan.js";

export function pacingAudioArtifacts(plan: ScenePacingPlan) {
  const artifacts = new Map<string, { artifactId: string; path: string; type: string }>();
  for (const range of plan.sourceRanges) {
    if (!range.derivedMedia) throw new Error(`Materialize paced source range ${range.rangeId} before preparing a package.`);
    const { hash, artifactRef } = range.derivedMedia;
    artifacts.set(artifactRef, { artifactId: `production-pacing-audio-${hash.slice(7)}`, path: artifactRef, type: "paced-narration-audio" });
  }
  return [...artifacts.values()];
}
