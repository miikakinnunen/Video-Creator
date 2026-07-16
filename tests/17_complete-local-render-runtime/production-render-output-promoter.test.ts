import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it, onTestFinished } from "vitest";

import { createProductionRenderOutputPromoter } from "../../src/index.js";
import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import {
  createStoryboardRendererDependenciesFixture,
  drainRenderer,
  renderFixtureNow,
  renderFixtureProjectId
} from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";

describe("production render output promotion", () => {
  it("atomically publishes an attempt-specific video and keeps subtitle association", async () => {
    const projectPath = await mkdtemp(join(tmpdir(), "video-creator-output-promotion-"));
    onTestFinished(() => rm(projectPath, { recursive: true, force: true }));
    const temporaryVideoPath = join(projectPath, "artifacts/render/attempts/attempt-1/temporary/render.mp4");
    await mkdir(join(temporaryVideoPath, ".."), { recursive: true });
    await writeFile(temporaryVideoPath, "successful render bytes");
    const promoter = createProductionRenderOutputPromoter({
      resolveProjectPath: async () => projectPath,
      createId: () => "promotion-1"
    });

    const output = await promoter.promote({
      projectId: "project",
      attemptId: "attempt-1",
      workspace: {
        attemptDirectory: join(projectPath, "artifacts/render/attempts/attempt-1"),
        compositionDirectory: join(projectPath, "artifacts/render/attempts/attempt-1/workspace"),
        temporaryVideoPath
      },
      completedAt: renderFixtureNow,
      subtitleArtifactRefs: ["render-package/captions/en.srt", "render-package/captions/en.vtt"],
      sourceStoryboardVersion: 3,
      sourceStoryboardHash: "sha256:storyboard-v3"
    });

    expect(output).toEqual({
      artifactId: "render-video-current",
      artifactRef: "artifacts/render/outputs/attempt-1.mp4",
      outputHash: "sha256:54977f149448103909d6d68ce3b03707593e0a8133218517ec161c80f7557740",
      sizeBytes: 23,
      renderedAt: renderFixtureNow,
      sourceStoryboardVersion: 3,
      sourceStoryboardHash: "sha256:storyboard-v3",
      subtitleArtifactRefs: ["render-package/captions/en.srt", "render-package/captions/en.vtt"]
    });
    await expect(readFile(join(projectPath, output.artifactRef), "utf8")).resolves.toBe("successful render bytes");
    await expect(readFile(temporaryVideoPath, "utf8")).resolves.toBe("successful render bytes");
  });

  it("registers supporting subtitles before changing the active video pointer", async () => {
    const registrations: string[] = [];
    const service = createStoryboardRendererService(createStoryboardRendererDependenciesFixture({
      workspace: {
        capability: "project-workspace-manifest",
        registerArtifact: async (input) => {
          registrations.push(input.artifactId);
          return { status: "registered", artifact: {}, manifest: {} } as never;
        },
        updateStageStatus: async () => ({ status: "updated", manifest: {} }) as never
      }
    }));

    await service.startRender({ projectId: renderFixtureProjectId });
    await drainRenderer(service.dependencies);

    expect(registrations).toEqual(["render-subtitles-vtt", "render-video-current"]);
  });

  it.each(["promotion", "registration"])(
    "preserves the previous successful output when a retry fails during %s",
    async (failureStage) => {
      let attempt = 0;
      const dependencies = createStoryboardRendererDependenciesFixture({
        createId: () => `render-attempt-${++attempt}`
      });
      const basePromoter = dependencies.outputPromoter;
      const service = createStoryboardRendererService({
        ...dependencies,
        outputPromoter: {
          async promote(input) {
            if (failureStage === "promotion" && input.attemptId === "render-attempt-2") {
              throw new Error("injected promotion failure");
            }
            const output = await basePromoter.promote(input);
            return { ...output, artifactRef: `artifacts/render/outputs/${input.attemptId}.mp4` };
          }
        },
        workspace: {
          capability: "project-workspace-manifest",
          registerArtifact: async (input) => failureStage === "registration" &&
            input.artifactId === "render-video-current" && input.path.includes("render-attempt-2")
            ? ({ status: "invalid", reason: "artifact-not-readable" })
            : ({ status: "registered", artifact: {}, manifest: {} }) as never,
          updateStageStatus: async () => ({ status: "updated", manifest: {} }) as never
        }
      });

      await service.startRender({ projectId: renderFixtureProjectId });
      await drainRenderer(service.dependencies);
      await service.startRender({ projectId: renderFixtureProjectId });
      await drainRenderer(service.dependencies);
      const status = await service.readStatus({ projectId: renderFixtureProjectId });

      expect(status).toMatchObject({
        status: "failed",
        outputs: [{ artifactRef: "artifacts/render/outputs/render-attempt-1.mp4" }]
      });
    }
  );
});
