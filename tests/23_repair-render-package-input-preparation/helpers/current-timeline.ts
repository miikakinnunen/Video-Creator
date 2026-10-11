import { createProductionTimelinePersistence, createProductionTimelineService, type ProductionTimelineCurrentInputs } from "../../../src/index.js";
import { createArtifactSetFixture } from "../../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createProductionTimelineFixture } from "../../13_production-narration-timeline/fixtures/timeline-fixtures.js";
import { now, type materializationProject } from "./materialization-project.js";

/** Real timeline validation and persistence over supplied authoritative current-input boundaries. */
export async function currentTimeline(p: Awaited<ReturnType<typeof materializationProject>>) {
  const fixture = createArtifactSetFixture();
  const identities = createProductionTimelineFixture().inputs;
  const spoken = fixture.script.sections.filter((section) => section.text.trim().length > 0);
  let available = true;
  const current: ProductionTimelineCurrentInputs = {
    editorial: {
      scriptApproval: identities.scriptApproval,
      storyboardApproval: { ...p.storyboard().identity, stage: "storyboard" },
      scriptSections: fixture.script.sections,
      storyboardScenes: p.storyboard().requirements.map((requirement, index) => ({
        ...fixture.storyboard.scenes[0], sceneId: requirement.sceneId,
        scriptSectionIds: spoken.filter((_, i) => i % 3 === index).map((section) => section.kind),
        visualRequirement: { requirementId: requirement.requirementId, kind: "generated-graphic" as const, brief: "Approved original graphic" }
      }))
    },
    narration: {
      identity: identities.narration,
      segments: spoken.map((section) => ({ segmentId: section.kind, scriptSectionId: section.kind, text: section.text, audioArtifactRef: `audio/${section.kind}.wav`, inputAudioHash: `sha256:${"c".repeat(64)}`, durationSeconds: 2 }))
    },
    speechTiming: { identity: identities.speechTiming, segments: spoken.map((section) => ({ segmentId: section.kind, durationSeconds: 2 })) },
    captions: { identity: identities.captions, cues: spoken.map((section) => ({ cueId: `${section.kind}-cue`, segmentId: section.kind, startSeconds: 0, endSeconds: 2 })) }
  };
  const persistence = createProductionTimelinePersistence({
    now: () => now, createAttemptId: () => "timeline-attempt",
    projectLocator: { resolve: async () => ({ status: "ready", projectPath: p.projectPath }) },
    registry: {
      async registerActive(input) {
        const result = await p.workspace.registerArtifact({ ...input, stageId: "narration_subtitles" });
        if (result.status !== "registered") throw new Error("Timeline registration failed");
      },
      async unregisterActive(input) { await p.workspace.unregisterArtifacts(input); }
    }
  });
  const service = createProductionTimelineService({
    now: () => now, precision: 3, toleranceSeconds: 0.01, persistence,
    inputReader: { read: async () => available ? { status: "ready", value: current } : { status: "blocked", issues: [{ code: "missing-narration", message: "Regenerate current narration." }] } }
  });
  const generated = await service.generate({ projectId: p.projectId, nonSpeech: [] });
  if (generated.status !== "generated") throw new Error(JSON.stringify(generated));
  return { service, setAvailable: (value: boolean) => { available = value; } };
}
